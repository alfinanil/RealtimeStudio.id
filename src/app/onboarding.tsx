import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  useWindowDimensions,
  StyleSheet,
  TouchableOpacity,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { ROLE_HOME } from '@/config/roles';
import { Button } from '@/components/common/Button';
import { GradientBox } from '@/components/common/GradientBox';
import { BorderRadius, Spacing, Typography, TouchTarget } from '@/constants/theme';

interface Slide {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

const SLIDES: Slide[] = [
  {
    icon: 'search-circle-outline',
    title: 'Temukan Vendor Impian',
    description: 'Jelajahi katering lezat, dekorasi memukau, MUA profesional, dan fotografer terbaik untuk momen spesial Anda.',
  },
  {
    icon: 'chatbubbles-outline',
    title: 'Chat Realtime Langsung',
    description: 'Tanyakan ketersediaan jadwal, diskusikan custom paket, dan negosiasikan kebutuhan acara secara instan tanpa perantara.',
  },
  {
    icon: 'shield-checkmark-outline',
    title: 'Profil Terverifikasi & Aman',
    description: 'Seluruh vendor melalui kurasi dan verifikasi ketat oleh tim admin dengan ulasan asli dari para pelanggan.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { role, markOnboardingSeen } = useAuth();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const isLast = currentIndex === SLIDES.length - 1;

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const index = Math.round(x / width);
    setCurrentIndex(index);
  };

  const handleFinish = async () => {
    await markOnboardingSeen();
    router.replace(ROLE_HOME[role] as any);
  };

  const handleNext = () => {
    if (isLast) {
      handleFinish();
      return;
    }
    const next = currentIndex + 1;
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
    setCurrentIndex(next);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Skip Button */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={handleFinish}
          style={styles.skipBtn}
          accessibilityRole="button"
          accessibilityLabel="Lewati panduan onboarding"
        >
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>Lewati</Text>
        </TouchableOpacity>
      </View>

      {/* Carousel */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.carousel}
      >
        {SLIDES.map((slide, idx) => (
          <View key={idx} style={[styles.slide, { width }]}>
            <GradientBox
              colors={[colors.aiCardStart, colors.aiCardMid, colors.aiCardEnd]}
              direction="diagonal"
              style={[styles.iconCircle, { borderColor: colors.border }]}
            >
              <GradientBox
                colors={[colors.gradientStart, colors.gradientEnd]}
                direction="diagonal"
                style={styles.iconInner}
              >
                <Ionicons name={slide.icon} size={56} color="#FFFFFF" />
              </GradientBox>
            </GradientBox>
            <Text style={[styles.slideTitle, { color: colors.text }]}>{slide.title}</Text>
            <Text style={[styles.slideDesc, { color: colors.textSecondary }]}>{slide.description}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Dots Indicator */}
      <View style={styles.indicatorRow}>
        {SLIDES.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.dot,
              {
                backgroundColor: currentIndex === idx ? colors.primary : colors.border,
                width: currentIndex === idx ? 24 : 8,
              },
            ]}
          />
        ))}
      </View>

      {/* Bottom Action */}
      <View style={styles.bottomSection}>
        <Button
          title={isLast ? 'Mulai Sekarang' : 'Lanjut'}
          variant="primary"
          onPress={handleNext}
          style={styles.actionBtn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
  skipBtn: {
    minHeight: TouchTarget.minSize,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  skipText: {
    fontSize: Typography.base,
    fontWeight: '600',
  },
  carousel: {
    flex: 1,
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconCircle: {
    width: 156,
    height: 156,
    borderRadius: 48,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  iconInner: {
    width: 108,
    height: 108,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slideTitle: {
    fontSize: Typography.xxl,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  slideDesc: {
    fontSize: Typography.base,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  indicatorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  bottomSection: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  actionBtn: {
    width: '100%',
  },
});