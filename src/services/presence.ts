import { AppState, AppStateStatus } from "react-native";
import { ApiService } from "./api";
import { isSupabaseConfigured, supabase } from "./supabase";

/**
 * Status online pengguna (Supabase Realtime Presence) + "terakhir dilihat".
 *
 * - Online  : aplikasi terbuka di layar depan -> ikut channel presence (key = id pengguna).
 * - Offline : aplikasi ke latar belakang / ditutup -> keluar dari presence.
 * - last_seen_at (kolom profiles) ditulis saat ke latar belakang dan tiap 60 detik selama
 *   aplikasi aktif, supaya tetap terisi walau aplikasi mati mendadak.
 */

const CHANNEL_NAME = "presence:app";
const HEARTBEAT_MS = 60_000;

type Listener = () => void;
const listeners = new Set<Listener>();
const notify = () => listeners.forEach((fn) => fn());

let online = new Set<string>();
let synced = false;
let channel: any = null;
let heartbeat: ReturnType<typeof setInterval> | null = null;
let appStateSub: { remove: () => void } | null = null;
let currentUserId: string | null = null;

async function touchLastSeen() {
  if (!currentUserId) return;
  try {
    await ApiService.updateProfile(currentUserId, {
      last_seen_at: new Date().toISOString(),
    });
  } catch {
    // gagal menyimpan last_seen tidak boleh mengganggu aplikasi
  }
}

async function goOnline() {
  if (channel) {
    try {
      await channel.track({ at: Date.now() });
    } catch {}
  } else if (currentUserId) {
    // mode demo (mock): hanya perangkat ini
    online = new Set([currentUserId]);
    notify();
  }
  touchLastSeen();
  if (!heartbeat) heartbeat = setInterval(touchLastSeen, HEARTBEAT_MS);
}

async function goOffline() {
  if (heartbeat) {
    clearInterval(heartbeat);
    heartbeat = null;
  }
  if (channel) {
    try {
      await channel.untrack();
    } catch {}
  } else {
    online = new Set();
    notify();
  }
  await touchLastSeen();
}

function onAppState(state: AppStateStatus) {
  if (state === "active") goOnline();
  else if (state === "background") goOffline();
  // "inactive" (iOS, sesaat) diabaikan agar status tidak berkedip
}

export function startPresence(userId: string) {
  if (currentUserId === userId) return;
  stopPresence();
  currentUserId = userId;

  if (isSupabaseConfigured && supabase) {
    synced = false;
    channel = supabase.channel(CHANNEL_NAME, {
      config: { presence: { key: userId } },
    });
    channel
      .on("presence", { event: "sync" }, () => {
        online = new Set(Object.keys(channel.presenceState()));
        synced = true;
        notify();
      })
      .subscribe((status: string) => {
        if (status === "SUBSCRIBED" && AppState.currentState === "active") {
          goOnline();
        }
      });
  } else {
    synced = true;
    if (AppState.currentState === "active") goOnline();
  }

  appStateSub = AppState.addEventListener("change", onAppState);
}

export function stopPresence() {
  if (appStateSub) {
    appStateSub.remove();
    appStateSub = null;
  }
  if (heartbeat) {
    clearInterval(heartbeat);
    heartbeat = null;
  }
  if (channel && supabase) {
    supabase.removeChannel(channel);
  }
  channel = null;
  currentUserId = null;
  online = new Set();
  synced = false;
  notify();
}

export const isUserOnline = (userId: string) => online.has(userId);
export const isPresenceSynced = () => synced || !isSupabaseConfigured;

export function subscribePresence(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
