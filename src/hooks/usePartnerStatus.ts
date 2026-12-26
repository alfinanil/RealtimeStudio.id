import { ApiService } from "@/services/api";
import {
  isPresenceSynced,
  isUserOnline,
  subscribePresence,
} from "@/services/presence";
import { isSupabaseConfigured } from "@/services/supabase";
import { useEffect, useState } from "react";

const REFRESH_MS = 60_000;
const MOCK_ONLINE_WINDOW_MS = 2 * 60_000;

/** Status lawan bicara di chat: online, atau kapan terakhir dilihat. */
export function usePartnerStatus(partnerId?: string | null) {
  const [, setTick] = useState(0);
  const [lastSeenAt, setLastSeenAt] = useState<string | null>(null);

  useEffect(() => subscribePresence(() => setTick((n) => n + 1)), []);

  let online = !!partnerId && isUserOnline(partnerId);
  // Mode demo tidak punya presence lintas perangkat: anggap online bila baru terlihat.
  if (
    !online &&
    !isSupabaseConfigured &&
    lastSeenAt &&
    Date.now() - new Date(lastSeenAt).getTime() < MOCK_ONLINE_WINDOW_MS
  ) {
    online = true;
  }

  useEffect(() => {
    if (!partnerId) return;
    let cancelled = false;
    const load = async () => {
      try {
        const v = await ApiService.getPartnerLastSeen(partnerId);
        if (!cancelled) setLastSeenAt(v);
      } catch {
        // abaikan: tampil "Offline"
      }
    };
    load();
    if (online) return () => { cancelled = true; };
    const t = setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [partnerId, online]);

  return { online, lastSeenAt, ready: isPresenceSynced() };
}
