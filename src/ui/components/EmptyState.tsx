import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { useTheme } from '../theme';
import { AppText } from './AppText';

export function EmptyState({ icon, message }: { icon: keyof typeof Ionicons.glyphMap; message: string }) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 12, paddingVertical: 48, paddingHorizontal: 32 }}>
      <Ionicons name={icon} size={48} color={theme.muted} />
      <AppText muted style={{ textAlign: 'center' }}>
        {message}
      </AppText>
    </View>
  );
}
