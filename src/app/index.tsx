import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { AnimatedSplash } from '@/components/AnimatedSplash';
import { useAuth } from '@/context/AuthContext';
import { ROLE_HOME } from '@/config/roles';
import { APP_CONFIG } from '@/config/appConfig';

export default function IndexScreen() {
  const router = useRouter();
  const { role, isLoading, onboardingSeen } = useAuth();

  const handleFinish = useCallback(() => {
    // Splash -> Onboarding (pertama kali dibuka, atau selalu bila FORCE_ONBOARDING aktif) -> beranda role.
    if (APP_CONFIG.forceOnboarding || onboardingSeen === false) {
      router.replace('/onboarding');
    } else {
      router.replace(ROLE_HOME[role] as any);
    }
  }, [onboardingSeen, role, router]);

  // Splash selesai hanya setelah sesi selesai dipulihkan (mencegah kedipan layar login/beranda).
  return <AnimatedSplash onFinish={handleFinish} canSkip ready={!isLoading && onboardingSeen !== null} />;
}