import React, { useEffect, useRef } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity
} from "react-native";

interface AnimatedSplashProps {
  onFinish?: () => void;
  canSkip?: boolean;
  /** false = tahan splash (mis. sesi masih dipulihkan). */
  ready?: boolean;
}

const BRAND_BG = "#0B1120";
const CREAM = "#F8F8F4";
const MIN_DURATION = 2200;

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});

/**
 * Splash Realtime.Studio: logo muncul halus, wordmark menyusul, lalu transisi
 * pendek ke layar berikutnya. Total ±2,2 dtk; mengikuti pengaturan "kurangi gerakan".
 */
export const AnimatedSplash: React.FC<AnimatedSplashProps> = ({
  onFinish,
  canSkip = true,
  ready = true,
}) => {
  const glow = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const wordOpacity = useRef(new Animated.Value(0)).current;
  const wordShift = useRef(new Animated.Value(10)).current;
  const tagOpacity = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  const minElapsed = useRef(false);
  const readyRef = useRef(ready);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    Animated.timing(screenOpacity, {
      toValue: 0,
      duration: 260,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => onFinish?.());
  };

  const tryFinish = () => {
    if (minElapsed.current && readyRef.current) finish();
  };

  useEffect(() => {
    readyRef.current = ready;
    tryFinish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    const ease = Easing.out(Easing.cubic);

    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      const d = reduce ? 0 : 1;
      Animated.parallel([
        Animated.timing(glow, {
          toValue: 1,
          duration: 900 * d,
          easing: ease,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 700 * d,
          easing: ease,
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 900 * d,
          easing: ease,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(500 * d),
          Animated.parallel([
            Animated.timing(wordOpacity, {
              toValue: 1,
              duration: 600 * d,
              easing: ease,
              useNativeDriver: true,
            }),
            Animated.timing(wordShift, {
              toValue: 0,
              duration: 600 * d,
              easing: ease,
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(tagOpacity, {
            toValue: 1,
            duration: 450 * d,
            easing: ease,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
      timer = setTimeout(
        () => {
          minElapsed.current = true;
          tryFinish();
        },
        reduce ? 800 : MIN_DURATION,
      );
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <StatusBar barStyle="light-content" />
      <Animated.Image
        source={require("../../assets/images/logo-glow.png")}
        style={[
          styles.glow,
          {
            opacity: glow.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.35],
            }),
          },
        ]}
        resizeMode="contain"
        accessibilityElementsHidden
      />
      <Animated.View
        style={{ opacity: logoOpacity, transform: [{ scale: logoScale }] }}
      >
        <Image
          source={require("../../assets/images/logo-mark.png")}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Logo Realtime.Studio"
        />
      </Animated.View>
      <Animated.View
        style={{ opacity: wordOpacity, transform: [{ translateY: wordShift }] }}
      >
        <Text style={styles.wordmark} accessibilityRole="header">
          Realtime.<Text style={styles.wordmarkItalic}>Studio</Text>
        </Text>
      </Animated.View>
      <Animated.Text style={[styles.tagline, { opacity: tagOpacity }]}>
        Web-App Vendor Digital
      </Animated.Text>

      {canSkip && (
        <TouchableOpacity
          style={styles.skip}
          onPress={() => {
            minElapsed.current = true;
            tryFinish();
          }}
          accessibilityRole="button"
          accessibilityLabel="Lewati intro"
        >
          <Text style={styles.skipText}></Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: BRAND_BG,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: { position: "absolute", width: 420, height: 420 },
  logo: { width: 190, height: 113, marginBottom: 22 },
  wordmark: {
    fontFamily: SERIF,
    fontSize: 34,
    color: CREAM,
    letterSpacing: 0.5,
  },
  wordmarkItalic: { fontStyle: "italic" },
  tagline: {
    marginTop: 8,
    fontFamily: SERIF,
    fontSize: 14,
    color: CREAM,
    opacity: 0.85,
    letterSpacing: 0.4,
  },
  skip: {
    position: "absolute",
    bottom: 48,
    right: 24,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  skipText: { color: CREAM, fontSize: 13, opacity: 0.7 },
});
