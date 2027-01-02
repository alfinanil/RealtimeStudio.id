import { BorderRadius, Spacing, TouchTarget, Typography } from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

interface InputProps extends TextInputProps {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  isPassword?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  label,
  required,
  error,
  helperText,
  isPassword,
  leftIcon,
  containerStyle,
  style,
  ...props
}) => {
  const { colors } = useAppTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        {required && (
          <Text style={[styles.requiredText, { color: colors.accent }]}>
            {" "}
            * Wajib
          </Text>
        )}
      </View>

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: isFocused ? colors.card : colors.inputBg,
            borderColor: error
              ? colors.danger
              : isFocused
                ? colors.primary
                : colors.border,
            borderWidth: isFocused ? 1.5 : 1,
            minHeight: TouchTarget.minSize + 2,
          },
        ]}
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={20}
            color={
              error
                ? colors.danger
                : isFocused
                  ? colors.primary
                  : colors.textMuted
            }
            style={styles.leftIcon}
          />
        )}

        <TextInput
          style={[
            styles.input,
            {
              color: colors.text,
              fontSize: Typography.base,
            },
            style,
          ]}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          accessibilityLabel={label}
          {...props}
        />

        {isPassword && (
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setShowPassword(!showPassword)}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <View style={styles.errorRow}>
          <Ionicons
            name="alert-circle-outline"
            size={14}
            color={colors.danger}
          />
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {" "}
            {error}
          </Text>
        </View>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: colors.textSecondary }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  label: {
    fontSize: Typography.sm,
    fontWeight: "700",
  },
  requiredText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.sm,
  },
  eyeButton: {
    padding: Spacing.xs,
    minWidth: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  errorText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  helperText: {
    fontSize: Typography.xs,
    marginTop: 5,
  },
});
