import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { filterLaws } from '../../domain/search';
import { useLibrary } from '../../state/LibraryProvider';
import { AppText } from '../../ui/components/AppText';
import { EmptyState } from '../../ui/components/EmptyState';
import { LawCard } from '../../ui/components/LawCard';
import { useTheme } from '../../ui/theme';

export default function LibraryScreen() {
  const theme = useTheme();
  const { catalog, refreshing, refresh } = useLibrary();
  const params = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState('');
  const selected = params.category || null;
  const results = filterLaws(catalog.laws, query, selected);
  const chips = [{ id: '', nameMm: 'အားလုံး' }, ...catalog.categories];

  return (
    <View style={styles.screen}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="ခေါင်းစဉ် / ခုနှစ် ဖြင့် ရှာရန်"
        placeholderTextColor={theme.muted}
        style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
      />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {chips.map((chip) => {
            const on = (selected ?? '') === chip.id;
            return (
              <Pressable
                key={chip.id}
                onPress={() => router.setParams({ category: chip.id })}
                style={[styles.chip, { backgroundColor: on ? theme.accentSoft : theme.card, borderColor: on ? theme.accent : theme.border }]}>
                <AppText size="small" bold={on}>
                  {chip.nameMm}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <FlatList
        data={results}
        keyExtractor={(law) => law.id}
        renderItem={({ item }) => <LawCard law={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<EmptyState icon="search" message="ကိုက်ညီသော ဥပဒေ မတွေ့ပါ။" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  input: { marginHorizontal: 16, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  chips: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
});
