import { OfflineBanner } from "@/components/OfflineBanner";
import { ROLE_HOME, canAccessSegments } from "@/config/roles";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ChatProvider } from "@/context/ChatContext";
import { ThemeProvider, useAppTheme } from "@/context/ThemeContext";
import { useEngagementNotifications } from "@/hooks/useEngagementNotifications";
import { useNotificationSetup } from "@/hooks/useNotificationSetup";
import { usePresenceTracker } from "@/hooks/usePresenceTracker";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

SplashScreen.preventAutoHideAsync();

/**
 * Penjaga rute: menolak akses ke layar yang bukan hak role aktif dan
 * mengarahkan pengguna yang sudah login keluar dari layar login/daftar.
 */
function useRouteGuard() {
  const { role, isLoading, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; // jangan redirect sebelum sesi selesai dipulihkan
    const segs = segments as string[];
    if (segs.length === 0) return; // splash (index) mengatur arah awal

    if (user && segs[0] === "(auth)") {
      router.replace(ROLE_HOME[role] as any);
      return;
    }
    if (!canAccessSegments(role, segs)) {
      // Pengunjung yang membuka fitur khusus akun diarahkan login; role lain ke beranda role-nya.
      router.replace(
        (role === "guest" ? "/(auth)/login" : ROLE_HOME[role]) as any,
      );
    }
  }, [role, user, isLoading, segments, router]);
}

function RootNavigator() {
  const { isDark, colors } = useAppTheme();
  useRouteGuard();
  useNotificationSetup();
  usePresenceTracker();
  useEngagementNotifications();

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="vendor/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="chat/[id]" options={{ headerShown: false }} />
        <Stack.Screen
          name="(auth)/login"
          options={{ headerShown: false, presentation: "modal" }}
        />
        <Stack.Screen name="(auth)/register" options={{ headerShown: false }} />
        <Stack.Screen
          name="review/[vendorId]"
          options={{ headerShown: false, presentation: "modal" }}
        />
        <Stack.Screen
          name="(vendor)/edit-profile"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(vendor)/packages"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(vendor)/portfolio"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(admin)/verify-vendors"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(admin)/categories"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(admin)/moderation"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="about" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack>
      <OfflineBanner />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <ChatProvider>
            <RootNavigator />
          </ChatProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
