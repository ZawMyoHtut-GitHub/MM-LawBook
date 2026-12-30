import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatBytes, toMyanmarDigits } from '../../domain/format';
import { downloadStatus } from '../../domain/library';
import type { Law } from '../../domain/types';
import { useLibrary } from '../../state/LibraryProvider';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { ProgressBar } from './ProgressBar';

export function LawCard({ law }: { law: Law }) {
  const theme = useTheme();
  const { user, active, download, cancel } = useLibrary();
  const status = downloadStatus(law, user.downloads[law.id]);
  const ratio = active[law.id];
  const busy = ratio !== undefined;
  const icon = busy ? 'close-circle' : status === 'none' ? 'cloud-download-outline' : status === 'update' ? 'refresh-circle' : 'checkmark-circle';
  const label = busy ? 'ရပ်မည်' : status === 'update' ? 'အသစ်ရယူမည်' : status === 'none' ? 'ဒေါင်းမည်' : 'ဖတ်မည်';

  const onAction = () => {
    if (busy) cancel(law.id);
    else if (status === 'downloaded') router.push({ pathname: '/reader/[id]', params: { id: law.id } });
    else void download(law);
  };

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/law/[id]', params: { id: law.id } })}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.8 : 1 },
      ]}>
      <View style={[styles.spine, { backgroundColor: theme.accentSoft }]}>
        <Ionicons name="document-text" size={24} color={theme.accent} />
      </View>
      <View style={styles.body}>
        <AppText bold numberOfLines={2}>
          {law.titleMm}
        </AppText>
        <AppText size="small" muted numberOfLines={1}>
          {toMyanmarDigits(law.year)} ခုနှစ် · {formatBytes(law.sizeBytes)}
          {law.isSample ? ' · နမူနာ' : ''}
        </AppText>
        {busy ? <ProgressBar ratio={ratio} /> : null}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={12} onPress={onAction}>
        <Ionicons name={icon} size={28} color={status === 'downloaded' && !busy ? theme.success : theme.primary} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, borderWidth: 1, marginBottom: 10 },
  spine: { width: 46, height: 58, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 2 },
});
