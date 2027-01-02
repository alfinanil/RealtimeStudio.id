import { BorderRadius, TouchTarget, Typography } from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  TouchableOpacityProps,
  ViewStyle,
} from "react-native";
import { GradientBox } from "./GradientBox";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  style,
  textStyle,
  disabled,
  ...props
}) => {
  const { colors, isDark } = useAppTheme();

  const showGradient = variant === "primary" && !disabled;

  const getBackgroundColor = () => {
    if (disabled) return colors.border;
    switch (variant) {
      case "primary":
        return colors.primary;
      case "secondary":
        return colors.primaryLight;
      case "outline":
        return colors.card;
      case "danger":
        return colors.danger;
      default:
        return colors.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.textMuted;
    switch (variant) {
      case "primary":
        return "#FFFFFF";
      case "secondary":
        return colors.primary;
      case "outline":
        return colors.primary;
      case "danger":
        return "#FFFFFF";
      default:
        return "#FFFFFF";
    }
  };

  const getBorderColor = () => {
    if (variant === "outline") {
      return disabled ? colors.border : colors.primary + (isDark ? "88" : "55");
    }
    return "transparent";
  };

  const getPadding = () => {
    switch (size) {
      case "sm":
        return { paddingVertical: 8, paddingHorizontal: 14, minHeight: 40 };
      case "lg":
        return { paddingVertical: 15, paddingHorizontal: 26, minHeight: 54 };
      case "md":
      default:
        return {
          paddingVertical: 13,
          paddingHorizontal: 20,
          minHeight: TouchTarget.minSize,
        };
    }
  };

  const radius = size === "sm" ? BorderRadius.full : BorderRadius.lg;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderRadius: radius,
          ...getPadding(),
        },
        showGradient && {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: isDark ? 0.45 : 0.28,
          shadowRadius: 12,
          elevation: 5,
        },
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      {...props}
    >
      {showGradient && (
        <GradientBox
          colors={[colors.gradientStart, colors.gradientEnd]}
          direction="diagonal"
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        />
      )}
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <>
          {icon && <>{icon}</>}
          <Text
            style={[
              styles.text,
              {
                color: getTextColor(),
                fontSize: size === "sm" ? Typography.sm : Typography.base,
                marginLeft: icon ? 8 : 0,
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  text: {
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 0.15,
  },
});
