import { useAuth } from "@/context/AuthContext";
import { startPresence, stopPresence } from "@/services/presence";
import { useEffect } from "react";

/** Dipasang SATU kali di root layout: pengguna yang login dianggap online selama aplikasinya terbuka. */
export function usePresenceTracker() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    startPresence(user.id);
    return () => stopPresence();
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
}
