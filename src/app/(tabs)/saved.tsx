import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { toMyanmarDigits } from '../../domain/format';
import { useLibrary } from '../../state/LibraryProvider';
import { AppText } from '../../ui/components/AppText';
import { EmptyState } from '../../ui/components/EmptyState';
import { LawCard } from '../../ui/components/LawCard';
import { useTheme } from '../../ui/theme';

export default function Saved() {
  const theme = useTheme();
  const { catalog, user, deleteBookmark } = useLibrary();
  const favorites = catalog.laws.filter((law) => user.favorites.includes(law.id));

  if (favorites.length === 0 && user.bookmarks.length === 0) {
    return <EmptyState icon="bookmark-outline" message="အကြိုက်ဆုံးနှင့် စာမျက်နှာမှတ်များ ဤနေရာတွင် ပေါ်ပါမည်။" />;
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      {favorites.length > 0 ? (
        <AppText size="heading" bold style={styles.section}>
          အကြိုက်ဆုံး
        </AppText>
      ) : null}
      {favorites.map((law) => (
        <LawCard key={law.id} law={law} />
      ))}
      {user.bookmarks.length > 0 ? (
        <AppText size="heading" bold style={styles.section}>
          စာမျက်နှာမှတ်များ
        </AppText>
      ) : null}
      {user.bookmarks.map((mark) => (
        <Pressable
          key={mark.id}
          onPress={() => router.push({ pathname: '/reader/[id]', params: { id: mark.lawId, page: String(mark.page) } })}
          style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={{ flex: 1 }}>
            <AppText bold numberOfLines={1}>
              {catalog.laws.find((law) => law.id === mark.lawId)?.titleMm ?? mark.lawId}
            </AppText>
            <AppText size="small" muted>
              စာမျက်နှာ {toMyanmarDigits(mark.page)}
              {mark.note ? ` · ${mark.note}` : ''}
            </AppText>
          </View>
          <Pressable accessibilityLabel="ဖျက်မည်" hitSlop={12} onPress={() => deleteBookmark(mark.id)}>
            <Ionicons name="trash-outline" size={20} color={theme.danger} />
          </Pressable>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: { marginVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
});
