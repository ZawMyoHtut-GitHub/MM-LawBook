import { View } from 'react-native';

import { useTheme } from '../theme';

export function ProgressBar({ ratio }: { ratio: number }) {
  const theme = useTheme();
  return (
    <View style={{ height: 5, borderRadius: 3, backgroundColor: theme.border, overflow: 'hidden' }}>
      <View style={{ height: 5, width: `${Math.round(ratio * 100)}%`, backgroundColor: theme.accent }} />
    </View>
  );
}
