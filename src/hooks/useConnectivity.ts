import { isSupabaseConfigured } from "@/services/supabase";
import { fetchWithTimeout } from "@/utils/network";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

const OFFLINE_RECHECK_MS = 15_000;
const PROBE_TIMEOUT_MS = 6000;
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
 * yang penting ada jawaban dari server). Hanya error jaringan/timeout yang dianggap gagal.
 */
function probeAny(): Promise<boolean> {
  return new Promise((resolve) => {
    let failed = 0;
    PROBE_URLS.forEach((url) => {
      fetchWithTimeout(url, { method: "GET" }, PROBE_TIMEOUT_MS)
        .then(() => resolve(true))
        .catch(() => {
          failed += 1;
          if (failed === PROBE_URLS.length) resolve(false);
        });
    });
  });
}

/**
 * Deteksi koneksi internet tanpa paket tambahan:
 * - dicek saat aplikasi dibuka dan setiap kembali ke foreground (AppState),
 * - saat offline dicek ulang tiap 15 detik sampai tersambung lagi.
 */
export function useConnectivity() {
  const [isOnline, setIsOnline] = useState(true);
  const mounted = useRef(true);
  const failCount = useRef(0);

  const check = useCallback(async (): Promise<void> => {
    const ok = await probeAny();
    if (!mounted.current) return;
    if (ok) {
      failCount.current = 0;
      setIsOnline(true);
    } else {
      failCount.current += 1;
      if (failCount.current >= FAILS_BEFORE_OFFLINE) setIsOnline(false);
      else setTimeout(check, 3000); // gagal pertama: konfirmasi cepat sebelum menampilkan banner
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    check();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      mounted.current = false;
      sub.remove();
    };
  }, [check]);

  // Saat offline: cek ulang berkala sampai tersambung lagi.
  useEffect(() => {
    if (isOnline) return;
    const timer = setInterval(check, OFFLINE_RECHECK_MS);
    return () => clearInterval(timer);
  }, [isOnline, check]);

  return { isOnline, recheck: check };
}
