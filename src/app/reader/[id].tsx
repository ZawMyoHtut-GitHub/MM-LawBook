import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Pdf from 'react-native-pdf';

import { toMyanmarDigits } from '../../domain/format';
import { useLibrary } from '../../state/LibraryProvider';
import { AppText } from '../../ui/components/AppText';
import { Button } from '../../ui/components/Button';
import { EmptyState } from '../../ui/components/EmptyState';
import { useTheme } from '../../ui/theme';

export default function Reader() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ id: string; page?: string }>();
  const { catalog, user, pdfUri, setProgress, addBookmark } = useLibrary();
  const law = catalog.laws.find((item) => item.id === params.id);
  const uri = pdfUri(params.id);
  // Read once: following saved progress afterwards would fight the user's scrolling.
  const [startPage] = useState(() => Number(params.page) || user.progress[params.id]?.page || 1);
  const [page, setPage] = useState(startPage);
  /** Page the viewer opens on; moved only when the viewer is remounted. */
  const [openAt, setOpenAt] = useState(startPage);
  const [total, setTotal] = useState(0);
  const [paging, setPaging] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState(false);

  if (!uri) return <EmptyState icon="cloud-download-outline" message="ဖတ်ရန် အရင် ဒေါင်းပါ။" />;
  if (error) return <EmptyState icon="alert-circle-outline" message="PDF ဖွင့်၍ မရပါ။ ဖျက်ပြီး ပြန်ဒေါင်းပါ။" />;

  const marked = user.bookmarks.find((b) => b.lawId === params.id && b.page === page);

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: law?.titleMm ?? '',
          headerRight: () => (
            <View style={styles.actions}>
              <Pressable accessibilityLabel="ဖတ်ပုံစံ ပြောင်းမည်" hitSlop={10} onPress={() => {
                  setOpenAt(page);
                  setPaging((p) => !p);
                }}>
                <Ionicons name={paging ? 'swap-vertical' : 'swap-horizontal'} size={22} color={theme.text} />
              </Pressable>
              <Pressable accessibilityLabel="စာမျက်နှာ မှတ်မည်" hitSlop={10} onPress={() => setNote(marked?.note ?? '')}>
                <Ionicons name={marked ? 'bookmark' : 'bookmark-outline'} size={22} color={theme.accent} />
              </Pressable>
            </View>
          ),
        }}
      />
      <Pdf
        // Paging mode is applied when the viewer mounts.
        key={paging ? 'paged' : 'scroll'}
        source={{ uri }}
        page={openAt}
        horizontal={paging}
        enablePaging={paging}
        onLoadComplete={(count) => setTotal(count)}
        onPageChanged={(current, count) => {
          setPage(current);
          setTotal(count);
          setProgress(params.id, current, count);
        }}
        onError={() => setError(true)}
        style={[styles.pdf, { backgroundColor: theme.background }]}
      />
      <View style={[styles.footer, { backgroundColor: theme.card }]}>
        <AppText size="small" muted>
          စာမျက်နှာ {toMyanmarDigits(page)} / {toMyanmarDigits(total)}
        </AppText>
      </View>

      <Modal
        visible={note !== null}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="fade" onRequestClose={() => setNote(null)}>
        <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.card }]}>
            <AppText bold>စာမျက်နှာ {toMyanmarDigits(page)} မှတ်ရန်</AppText>
            <TextInput
              value={note ?? ''}
              onChangeText={setNote}
              placeholder="မှတ်စု (မထည့်လည်း ရ)"
              placeholderTextColor={theme.muted}
              multiline
              maxLength={300}
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
            />
            <Button
              label="သိမ်းမည်"
              icon="bookmark"
              onPress={() => {
                addBookmark(params.id, page, note ?? '');
                setNote(null);
              }}
            />
            <Button label="ပိတ်မည်" icon="close" variant="outline" onPress={() => setNote(null)} />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 18 },
  pdf: { flex: 1, width: '100%' },
  footer: { alignItems: 'center', paddingVertical: 6 },
  backdrop: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 },
  sheet: { borderRadius: 20, padding: 18, gap: 12 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 80, textAlignVertical: 'top' },
});
