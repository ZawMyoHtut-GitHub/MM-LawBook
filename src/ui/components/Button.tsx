import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '../theme';
import { AppText } from './AppText';

type Props = {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  variant?: 'filled' | 'outline' | 'danger';
};

export function Button({ label, icon, onPress, variant = 'filled' }: Props) {
  const theme = useTheme();
  const filled = variant === 'filled';
  const tint = variant === 'danger' ? theme.danger : theme.primary;
  const content = filled ? (theme.dark ? theme.background : '#FFFFFF') : tint;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: filled ? tint : 'transparent', borderColor: tint, opacity: pressed ? 0.7 : 1 },
      ]}>
      {icon ? <Ionicons name={icon} size={18} color={content} /> : null}
      <AppText bold color={content}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1.5,
  },
});
