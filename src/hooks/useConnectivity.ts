import { isSupabaseConfigured } from "@/services/supabase";
import { fetchWithTimeout, onNetworkFailure } from "@/utils/network";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

const ONLINE_RECHECK_MS = 10_000; // saat online: cek berkala supaya mode pesawat yang baru dinyalakan terdeteksi
const OFFLINE_RECHECK_MS = 15_000; // saat offline: cek ulang tiap 15 detik sampai tersambung
const CONFIRM_DELAY_MS = 3_000; // jeda konfirmasi setelah gagal pertama
const PROBE_TIMEOUT_MS = 5_000;
const FAILS_BEFORE_OFFLINE = 2; // butuh 2 kali gagal berturut-turut agar banner tidak berkedip

// Server yang benar-benar dipakai aplikasi dicek lebih dulu, lalu dua cadangan umum.
const PROBE_URLS: string[] = [
  ...(isSupabaseConfigured && process.env.EXPO_PUBLIC_SUPABASE_URL
    ? [`${process.env.EXPO_PUBLIC_SUPABASE_URL}/auth/v1/health`]
    : []),
  "https://www.gstatic.com/generate_204",
  "https://1.1.1.1/cdn-cgi/trace",
];

/**
 * Online bila SALAH SATU alamat membalas (status HTTP apa pun, termasuk 401/404:
 * yang penting ada jawaban dari server). Dicoba berurutan: saat online hanya 1 request.
 */
async function probeAny(): Promise<boolean> {
  for (const url of PROBE_URLS) {
    try {
      await fetchWithTimeout(url, { method: "GET" }, PROBE_TIMEOUT_MS);
      return true;
    } catch {
      // coba alamat berikutnya
    }
  }
  return false;
}

/**
 * Deteksi koneksi internet tanpa paket tambahan. Pengecekan dipicu oleh:
 *  1) aplikasi dibuka,
 *  2) aplikasi kembali ke foreground (AppState),
 *  3) request jaringan yang gagal (onNetworkFailure) -> banner muncul segera,
 *  4) berkala: tiap 10 detik saat online, tiap 15 detik saat offline.
 */
export function useConnectivity() {
  const [isOnline, setIsOnline] = useState(true);
  const mounted = useRef(true);
  const failCount = useRef(0);
  const inFlight = useRef(false);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const check = useCallback(async (): Promise<void> => {
    if (inFlight.current) return; // cegah pengecekan menumpuk
    inFlight.current = true;
    try {
      const ok = await probeAny();
      if (!mounted.current) return;
      if (ok) {
        failCount.current = 0;
        setIsOnline(true);
      } else {
        failCount.current += 1;
        if (failCount.current >= FAILS_BEFORE_OFFLINE) {
          setIsOnline(false);
        } else {
          // gagal pertama: konfirmasi cepat sebelum menampilkan banner
          confirmTimer.current = setTimeout(check, CONFIRM_DELAY_MS);
        }
      }
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    check();
    const appStateSub = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    const unsubscribeFailure = onNetworkFailure(() => {
      check();
    });
    return () => {
      mounted.current = false;
      if (confirmTimer.current) clearTimeout(confirmTimer.current);
      appStateSub.remove();
      unsubscribeFailure();
    };
  }, [check]);

  // Pengecekan berkala (interval berbeda untuk online dan offline).
  useEffect(() => {
    const timer = setInterval(
      check,
      isOnline ? ONLINE_RECHECK_MS : OFFLINE_RECHECK_MS,
    );
    return () => clearInterval(timer);
  }, [isOnline, check]);

  return { isOnline, recheck: check };
}
