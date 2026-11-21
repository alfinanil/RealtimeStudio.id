import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/context/ThemeContext';
import { VerificationStatus } from '@/types/database';
import { BorderRadius, Typography } from '@/constants/theme';

interface VerificationBadgeProps {
  status: VerificationStatus;
  size?: 'sm' | 'md';
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ status, size = 'sm' }) => {
  const { colors } = useAppTheme();

  const config = {
    verified: {
      label: 'Terverifikasi',
      icon: 'checkmark-circle' as const,
      bg: colors.successLight,
      color: colors.success,
    },
    pending: {
      label: 'Menunggu Verifikasi',
      icon: 'time' as const,
      bg: colors.warningLight,
      color: colors.warning,
    },
    rejected: {
      label: 'Ditolak',
      icon: 'close-circle' as const,
      bg: colors.dangerLight,
      color: colors.danger,
    },
  }[status] || {
    label: status,
    icon: 'help-circle' as const,
    bg: colors.borderLight,
    color: colors.textSecondary,
  };

  const isSmall = size === 'sm';

  return (
    <View style={[styles.badge, { backgroundColor: config.bg, paddingVertical: isSmall ? 2 : 4, paddingHorizontal: isSmall ? 8 : 10 }]}>
      <Ionicons name={config.icon} size={isSmall ? 13 : 15} color={config.color} style={styles.icon} />
      <Text style={[styles.badgeText, { color: config.color, fontSize: isSmall ? Typography.xs : Typography.sm }]}>
        {config.label}
      </Text>
    </View>
  );
};

export const CategoryBadge: React.FC<{ name: string; active?: boolean; onPress?: () => void }> = ({
  name,
  active,
}) => {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: active ? colors.primary : colors.border,
          borderWidth: 1,
        },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          {
            color: active ? '#FFFFFF' : colors.text,
            fontWeight: active ? '700' : '500',
          },
        ]}
      >
        {name}
      </Text>
    </View>
  );
};

export const FeaturedBadge: React.FC = () => {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.accent }]}>
      <Ionicons name="star" size={12} color="#FFFFFF" style={styles.icon} />
      <Text style={[styles.badgeText, { color: '#FFFFFF', fontWeight: '700' }]}>PILIHAN</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: 4,
  },
  badgeText: {
    fontWeight: '600',
    fontSize: Typography.xs,
  },
});
