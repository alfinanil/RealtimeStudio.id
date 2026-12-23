import { useAuth } from "@/context/AuthContext";
import {
  registerAndSaveToken,
  resolveScreen,
} from "@/services/notificationService";
import * as Notifications from "expo-notifications";
import { useRouter, useSegments } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

/**
 * Dipasang SATU kali di root layout (di dalam AuthProvider).
 * 1) Daftarkan token push setiap user login.
 * 2) Foreground : addNotificationReceivedListener (notifikasi tiba).
 * 3) Background : addNotificationResponseReceivedListener (diketuk).
 * 4) Cold start : getLastNotificationResponse (aplikasi dibuka dari mati).
 */
export function useNotificationSetup() {
  const router = useRouter();
  const segments = useSegments() as string[];
  const { user, isLoading } = useAuth();
  const [pending, setPending] = useState<string | null>(null);
  const lastHandled = useRef("");

  // Token: daftar ulang saat user berganti.
  useEffect(() => {
    if (!user) return;
    registerAndSaveToken(user.id, user.expo_push_token);
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleResponse = useCallback(
    (response: Notifications.NotificationResponse) => {
      if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER)
        return;
      // Cold start bisa terbaca dua kali (listener + last response), jadi disaring.
      const key = `${response.notification.request.identifier}:${response.notification.date}`;
      if (lastHandled.current === key) return;
      lastHandled.current = key;
      setPending(resolveScreen(response.notification.request.content.data));
      Notifications.clearLastNotificationResponse();
    },
    [],
  );

  useEffect(() => {
    if (Platform.OS === "web") return;

    const last = Notifications.getLastNotificationResponse();
    if (last) handleResponse(last);

    const received = Notifications.addNotificationReceivedListener((n) => {
      console.log("[push] Diterima di foreground:", n.request.content.data);
    });
    const tapped =
      Notifications.addNotificationResponseReceivedListener(handleResponse);

    return () => {
      received.remove();
      tapped.remove();
    };
  }, [handleResponse]);

  // Pindah layar hanya setelah sesi pulih dan splash/onboarding selesai,
  // supaya tujuan tidak tertimpa redirect dari splash.
  const ready =
    !isLoading && segments.length > 0 && segments[0] !== "onboarding";
  useEffect(() => {
    if (!pending || !ready) return;
    router.push(pending as any);
    setPending(null);
  }, [pending, ready, router]);
}
