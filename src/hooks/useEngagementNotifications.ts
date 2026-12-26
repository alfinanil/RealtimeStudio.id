import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { ApiService } from "@/services/api";
import {
  cancelEngagementNotifications,
  computeProfileGaps,
  syncDailyDigest,
  syncProfileReminder,
} from "@/services/engagementNotifications";
import { useCallback, useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";

/**
 * Dipasang SATU kali di root layout (di dalam AuthProvider dan ChatProvider).
 * - Ringkasan Harian: dijadwalkan ulang tiap daftar percakapan berubah dan saat aplikasi ke latar belakang.
 * - Pengingat Profil: dievaluasi saat login, saat data vendor berubah, dan saat aplikasi kembali aktif.
 * Admin tidak mendapat kedua notifikasi ini.
 */
export function useEngagementNotifications() {
  const { user, role, ownedVendor } = useAuth();
  const { conversations } = useChat();

  const conversationsRef = useRef(conversations);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  const eligible = !!user && (role === "customer" || role === "vendor");
  const roleKey = role === "vendor" ? "vendor" : "customer";

  // --- Ringkasan harian ---
  useEffect(() => {
    if (Platform.OS === "web") return;
    if (!eligible) {
      cancelEngagementNotifications().catch(() => {});
      return;
    }
    syncDailyDigest({ role: roleKey, conversations }).catch(() => {});
  }, [eligible, roleKey, conversations]);

  useEffect(() => {
    if (Platform.OS === "web" || !eligible) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background") {
        syncDailyDigest({
          role: roleKey,
          conversations: conversationsRef.current,
        }).catch(() => {});
      }
    });
    return () => sub.remove();
  }, [eligible, roleKey]);

  // --- Pengingat profil ---
  const evaluateProfile = useCallback(async () => {
    if (!user || !eligible) return;
    try {
      let photoCount = 0;
      let itemCount = 0;
      if (role === "vendor") {
        if (!ownedVendor) return; // data usaha belum dimuat
        const [photos, items] = await Promise.all([
          ApiService.getVendorPhotos(ownedVendor.id),
          ApiService.getVendorItems(ownedVendor.id),
        ]);
        photoCount = photos.length;
        itemCount = items.length;
      }
      const gaps = computeProfileGaps({
        user,
        vendor: role === "vendor" ? ownedVendor : null,
        photoCount,
        itemCount,
      });
      await syncProfileReminder(gaps, roleKey);
    } catch (e) {
      console.warn("[notif] Gagal mengevaluasi kelengkapan profil:", e);
    }
  }, [user, eligible, role, ownedVendor, roleKey]);

  useEffect(() => {
    if (Platform.OS === "web") return;
    evaluateProfile();
  }, [evaluateProfile]);

  useEffect(() => {
    if (Platform.OS === "web" || !eligible) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") evaluateProfile();
    });
    return () => sub.remove();
  }, [eligible, evaluateProfile]);
}
