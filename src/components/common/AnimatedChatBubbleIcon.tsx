import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

interface AnimatedChatBubbleIconProps {
  /** Ukuran diameter lingkaran bubble */
  size?: number;
  /** Warna garis luar bubble */
  color?: string;
  /** Warna isi bubble (default transparan/outline) */
  fillColor?: string;
  /** Warna 3 titik bergerak di dalam bubble */
  dotColor?: string;
  /** Warna latar belakang di luar bubble agar sambungan ekor terlihat menyatu */
  maskColor?: string;
}

/**
 * Ikon gelembung chat bulat dengan 3 titik (...) yang memantul bergelombang
 * (efek mengetik) di dalam bubble.
 */
export const AnimatedChatBubbleIcon: React.FC<AnimatedChatBubbleIconProps> = ({
  size = 24,
  color = "#FFFFFF",
  fillColor = "transparent",
  dotColor = "#FFFFFF",
  maskColor = "transparent",
}) => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const makeWave = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, {
            toValue: 1,
            duration: 300,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 300,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay(Math.max(0, 560 - delay)),
        ]),
      );

    const a1 = makeWave(dot1, 0);
    const a2 = makeWave(dot2, 160);
    const a3 = makeWave(dot3, 320);
    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [dot1, dot2, dot3]);

  const diameter = size + 2;
  const stroke = Math.max(1.6, Math.round(size * 0.08 * 10) / 10);
  const dotSize = Math.max(2.6, Math.round(size * 0.13 * 10) / 10);
  const dotGap = Math.max(2.2, Math.round(size * 0.1 * 10) / 10);
  const bounceY = Math.max(2, size * 0.12);
  const tailSize = Math.max(5.5, Math.round(size * 0.25 * 10) / 10);
  const isFilled = fillColor !== "transparent";

  return (
    <View
      style={[
        styles.wrap,
        { width: diameter + 2, height: diameter + 2 },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <View
        style={[
          styles.bubble,
          {
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            backgroundColor: fillColor,
            borderWidth: isFilled ? 0 : stroke,
            borderColor: color,
          },
        ]}
      >
        <View style={[styles.dotsRow, { gap: dotGap }]}>
          {[dot1, dot2, dot3].map((anim, idx) => {
            const translateY = anim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.8, -bounceY],
            });
            const scale = anim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.78, 1.18],
            });
            const opacity = anim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.35, 1],
            });
            return (
              <Animated.View
                key={idx}
                style={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  backgroundColor: dotColor,
                  opacity,
                  transform: [{ translateY }, { scale }],
                }}
              />
            );
          })}
        </View>
      </View>

      {/* Ekor kecil di pojok kiri bawah agar berbentuk speech bubble bulat */}
      <View
        style={[
          styles.tail,
          {
            width: tailSize,
            height: tailSize,
            left: Math.max(1.5, diameter * 0.08),
            bottom: Math.max(1.5, diameter * 0.08),
            backgroundColor: isFilled ? fillColor : maskColor,
            borderLeftWidth: isFilled ? 0 : stroke,
            borderBottomWidth: isFilled ? 0 : stroke,
            borderColor: color,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bubble: {
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  tail: {
    position: "absolute",
    transform: [{ rotate: "-10deg" }],
    borderBottomLeftRadius: 1,
    zIndex: 2,
  },
});
