import { APP_CONFIG } from "@/config/appConfig";
import { Permission, Role, hasPermission } from "@/config/roles";
import { ApiService } from "@/services/api";
import {
  cancelAllFavoriteReminders,
  clearSavedToken,
} from "@/services/notificationService";
import { Session } from "@/services/session";
import { Storage } from "@/services/storage";
import { isSupabaseConfigured, supabase } from "@/services/supabase";
import { Profile, Vendor } from "@/types/database";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface RegisterParams {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  role: "customer" | "vendor";
  businessName?: string;
  categoryId?: string;
  city?: string;
}

interface AuthContextType {
  user: Profile | null;
  role: Role;
  /** true selama sesi dipulihkan dari penyimpanan aman saat aplikasi dibuka. */
  isLoading: boolean;
  /** null = belum dibaca dari penyimpanan. */
  onboardingSeen: boolean | null;
  ownedVendor: Vendor | null;
  /** true bila sesi sebelumnya sudah kedaluwarsa (untuk pesan "Sesi berakhir"). */
  sessionExpired: boolean;
  can: (permission: Permission) => boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (params: RegisterParams) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
  refreshVendorProfile: () => Promise<void>;
  markOnboardingSeen: () => Promise<void>;
  dismissSessionExpired: () => void;
}

// Sesi disimpan di penyimpanan aman (Keychain/Keystore): hanya id pengguna & waktu kedaluwarsa.
// Profil selalu dimuat ulang dari backend sehingga role tidak bisa diubah lewat penyimpanan lokal.
const SESSION_KEY = "rs_session_v2";
const ONBOARDING_KEY = "@rs_onboarding_seen";

const noop = async () => {};

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: "guest",
  isLoading: true,
  onboardingSeen: null,
  ownedVendor: null,
  sessionExpired: false,
  can: () => false,
  login: noop,
  register: noop,
  logout: noop,
  updateProfile: noop,
  refreshVendorProfile: noop,
  markOnboardingSeen: noop,
  dismissSessionExpired: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [ownedVendor, setOwnedVendor] = useState<Vendor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingSeen, setOnboardingSeen] = useState<boolean | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const role: Role = user ? user.role : "guest";

  // Ref dipakai agar listener sesi selalu membaca nilai terbaru tanpa mendaftar ulang.
  const userRef = useRef<Profile | null>(null);
  const manualLogoutRef = useRef(false);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const loadOwnedVendor = useCallback(async (profile: Profile) => {
    if (profile.role !== "vendor") {
      setOwnedVendor(null);
      return;
    }
    try {
      setOwnedVendor(await ApiService.getVendorByOwnerId(profile.id));
    } catch {
      setOwnedVendor(null);
    }
  }, []);

  const establishSession = useCallback(
    async (profile: Profile, persist = true) => {
      Session.set(profile.id, profile.role);
      setUser(profile);
      await loadOwnedVendor(profile);
      if (persist) {
        const expiresAt =
          Date.now() + APP_CONFIG.sessionTtlDays * 24 * 60 * 60 * 1000;
        await Storage.setSecureItem(
          SESSION_KEY,
          JSON.stringify({ userId: profile.id, expiresAt }),
        );
      }
    },
    [loadOwnedVendor],
  );

  // Rehidrasi sesi saat aplikasi dibuka.
  // Mode Supabase: sumber kebenaran = supabase.auth.getSession() (token dibaca dari SecureStore
  // lewat adapter di services/supabase.ts). Profil/role tetap dimuat ulang dari backend.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setOnboardingSeen((await Storage.getItem(ONBOARDING_KEY)) === "1");

        // ---- Mode Supabase (produksi) ----
        if (isSupabaseConfigured && supabase) {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (!session?.user) {
            await Storage.removeSecureItem(SESSION_KEY);
            return;
          }

          // Masa berlaku sesi lokal (TTL) tetap dihormati bila ada catatannya.
          const raw = await Storage.getSecureItem(SESSION_KEY);
          const saved = raw
            ? (JSON.parse(raw) as { userId: string; expiresAt: number })
            : null;
          const ttlExpired = saved ? saved.expiresAt <= Date.now() : false;

          const profile = ttlExpired
            ? null
            : await ApiService.getProfile(session.user.id);

          if (profile && profile.is_active) {
            // Bila belum ada catatan TTL, buat sekarang (persist = true).
            if (!cancelled) await establishSession(profile, !saved);
            return;
          }

          // Sesi kedaluwarsa (TTL) atau akun dinonaktifkan -> cabut sesi.
          // profile === null tanpa TTL habis biasanya gangguan jaringan: jangan logout paksa.
          if (ttlExpired || (profile && !profile.is_active)) {
            await supabase.auth.signOut().catch(() => {});
            await Storage.removeSecureItem(SESSION_KEY);
            if (!cancelled) setSessionExpired(true);
          }
          return;
        }

        // ---- Mode demo (mock backend, tanpa Supabase) ----
        const raw = await Storage.getSecureItem(SESSION_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as {
            userId: string;
            expiresAt: number;
          };
          if (saved.expiresAt > Date.now()) {
            const profile = await ApiService.getProfile(saved.userId);
            if (profile && profile.is_active) {
              if (!cancelled) await establishSession(profile, false);
              return;
            }
          }
          await Storage.removeSecureItem(SESSION_KEY);
          if (!cancelled) setSessionExpired(true);
          return;
        }

        // Override demo di kode (bukan UI) — hanya mode demo, hanya bila belum ada sesi.
        if (APP_CONFIG.demoRole) {
          const demo = await ApiService.getDemoAccount(APP_CONFIG.demoRole);
          if (demo && !cancelled) await establishSession(demo, false);
        }
      } catch (err) {
        console.warn("Pemulihan sesi gagal:", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [establishSession]);

  // Real-time session subscription (Modul 4): Supabase memanggil listener ini setiap kali
  // status sesi berubah (SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, ...), termasuk perubahan
  // yang terjadi di luar tombol logout, misalnya refresh token gagal.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("[auth] event:", event);

      switch (event) {
        case "SIGNED_IN":
          console.log("[auth] signed in:", session?.user?.id);
          break;

        case "TOKEN_REFRESHED":
          // Access token diperbarui otomatis memakai refresh token (disimpan di SecureStore).
          console.log("[auth] token refreshed");
          break;

        case "SIGNED_OUT": {
          const wasLoggedIn = userRef.current !== null;
          Session.clear();
          setUser(null);
          setOwnedVendor(null);
          Storage.removeSecureItem(SESSION_KEY);
          // Logout lewat tombol bukan "sesi berakhir"; selain itu berarti sesi dicabut.
          if (wasLoggedIn && !manualLogoutRef.current) setSessionExpired(true);
          break;
        }
      }
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const profile = await ApiService.login(email.trim(), password);
      await establishSession(profile);
      setSessionExpired(false);
    },
    [establishSession],
  );

  const register = useCallback(
    async (params: RegisterParams) => {
      const profile = await ApiService.register({
        ...params,
        phone: params.phone?.trim() ?? "",
        email: params.email.trim(),
        fullName: params.fullName.trim(),
      });
      await establishSession(profile);
    },
    [establishSession],
  );

  const logout = useCallback(async () => {
    manualLogoutRef.current = true;
    await cancelAllFavoriteReminders();
    // Lepas token push perangkat ini dari akun (harus sebelum signOut, saat sesi masih valid).
    if (userRef.current) await clearSavedToken(userRef.current.id);
    try {
      await ApiService.signOut();
    } finally {
      manualLogoutRef.current = false;
    }
    Session.clear();
    setUser(null);
    setOwnedVendor(null);
    await Storage.removeSecureItem(SESSION_KEY);
  }, []);

  const updateProfile = useCallback(
    async (data: Partial<Profile>) => {
      if (!user) return;
      const updated = await ApiService.updateProfile(user.id, data);
      setUser(updated);
    },
    [user],
  );

  const refreshVendorProfile = useCallback(async () => {
    if (user) await loadOwnedVendor(user);
  }, [user, loadOwnedVendor]);

  const markOnboardingSeen = useCallback(async () => {
    setOnboardingSeen(true);
    await Storage.setItem(ONBOARDING_KEY, "1");
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      role,
      isLoading,
      onboardingSeen,
      ownedVendor,
      sessionExpired,
      can: (permission: Permission) => hasPermission(role, permission),
      login,
      register,
      logout,
      updateProfile,
      refreshVendorProfile,
      markOnboardingSeen,
      dismissSessionExpired: () => setSessionExpired(false),
    }),
    [
      user,
      role,
      isLoading,
      onboardingSeen,
      ownedVendor,
      sessionExpired,
      login,
      register,
      logout,
      updateProfile,
      refreshVendorProfile,
      markOnboardingSeen,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
