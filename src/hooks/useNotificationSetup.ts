import { useAuth } from "@/context/AuthContext";
import {
    registerAndSaveToken,
    resolveScreen,
} from "@/services/notificationService";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";

/**
 * Dipasang SATU kali di root layout (di dalam AuthProvider).
 * 1) Daftarkan token push setiap user login.
 * 2) Dengarkan ketukan notifikasi: foreground/background (listener) dan cold start (getLastNotificationResponse).
 */
export function useNotificationSetup() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const handledColdStart = useRef(false);

  // Token: daftar ulang saat user berganti.
  useEffect(() => {
    if (!user) return;
    registerAndSaveToken(user.id, user.expo_push_token);
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ketukan notifikasi.
  useEffect(() => {
    if (isLoading) return;

    const go = (response: Notifications.NotificationResponse) => {
      // Abaikan aksi bawaan selain ketukan biasa.
      if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER)
        return;
      const target = resolveScreen(response.notification.request.content.data);
      if (target) router.push(target as any);
    };

    // Cold start: aplikasi dibuka dari kondisi mati oleh ketukan notifikasi (cukup sekali).
    if (!handledColdStart.current && user) {
      handledColdStart.current = true;
      const last = Notifications.getLastNotificationResponse();
      if (last) go(last);
    }

    const sub = Notifications.addNotificationResponseReceivedListener(go);
    return () => sub.remove();
  }, [isLoading, user, router]);
}
