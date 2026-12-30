import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import type { UploadForm } from '../domain/upload';
import { useLibrary } from '../state/LibraryProvider';
import { useAdmin } from '../state/useAdmin';
import { AppText } from '../ui/components/AppText';
import { Button } from '../ui/components/Button';
import { ProgressBar } from '../ui/components/ProgressBar';
import { useTheme } from '../ui/theme';

const emptyForm: UploadForm = { titleMm: '', titleEn: '', categoryId: '', year: '', lawNumber: '' };

function Field(props: { label: string; value: string; onChange: (text: string) => void; secret?: boolean }) {
  const theme = useTheme();
  return (
    <View>
      <AppText size="small" muted>
        {props.label}
      </AppText>
      <TextInput
        accessibilityLabel={props.label}
        value={props.value}
        onChangeText={props.onChange}
        secureTextEntry={props.secret}
        autoCapitalize="none"
        autoCorrect={false}
        style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
      />
    </View>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, { backgroundColor: on ? theme.accentSoft : theme.card, borderColor: on ? theme.accent : theme.border }]}>
      <AppText size="small" bold={on}>
        {label}
      </AppText>
    </Pressable>
  );
}

export default function Admin() {
  const { catalog } = useLibrary();
  const { keys, picked, busy, ratio, status, connect, disconnect, pick, publish } = useAdmin();
  const [login, setLogin] = useState({ b2KeyId: '', b2Key: '', githubToken: '' });
  const [form, setForm] = useState<UploadForm>(emptyForm);
  const [existingId, setExistingId] = useState<string | null>(null);
  const set = (field: keyof UploadForm) => (text: string) => setForm((f) => ({ ...f, [field]: text }));

  if (keys === undefined) return null;

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      {keys === null ? (
        <>
          <AppText muted>စာရင်းသွင်းသူ (Admin) အတွက်သာ။ တစ်ကြိမ်ထည့်ရုံဖြင့် ဖုန်းထဲတွင် လုံခြုံစွာ သိမ်းပါမည်။</AppText>
          <Field label="B2 keyID" value={login.b2KeyId} onChange={(b2KeyId) => setLogin((l) => ({ ...l, b2KeyId }))} />
          <Field label="B2 applicationKey" secret value={login.b2Key} onChange={(b2Key) => setLogin((l) => ({ ...l, b2Key }))} />
          <Field label="GitHub token" secret value={login.githubToken} onChange={(githubToken) => setLogin((l) => ({ ...l, githubToken }))} />
          {busy ? <AppText muted>စစ်ဆေးနေသည်…</AppText> : <Button label="ချိတ်ဆက်မည်" icon="key" onPress={() => void connect(login)} />}
        </>
      ) : (
        <>
          <Button label={picked ? picked.name : 'PDF ဖိုင် ရွေးမည်'} icon="document-attach" variant="outline" onPress={() => !busy && void pick()} />
          <Field label="ခေါင်းစဉ် (မြန်မာ)" value={form.titleMm} onChange={set('titleMm')} />
          <Field label="Title (English) - မထည့်လည်းရ" value={form.titleEn} onChange={set('titleEn')} />
          <Field label="ခုနှစ်" value={form.year} onChange={set('year')} />
          <Field label="ဥပဒေအမှတ် - မထည့်လည်းရ" value={form.lawNumber} onChange={set('lawNumber')} />
          <AppText size="small" muted>
            အမျိုးအစား
          </AppText>
          <View style={styles.chips}>
            {catalog.categories.map((c) => (
              <Chip key={c.id} label={c.nameMm} on={form.categoryId === c.id} onPress={() => set('categoryId')(c.id)} />
            ))}
          </View>
          {busy ? (
            <>
              <ProgressBar ratio={ratio} />
              <AppText muted>တင်နေသည်… ဤစာမျက်နှာကို မပိတ်ပါနှင့်။</AppText>
            </>
          ) : (
            <Button
              label={existingId ? 'အစားထိုး တင်မည်' : 'တင်မည်'}
              icon="cloud-upload"
              onPress={() =>
                void publish(form, existingId, () => {
                  setForm(emptyForm);
                  setExistingId(null);
                })
              }
            />
          )}
        </>
      )}

      {status ? <AppText>{status}</AppText> : null}

      {keys ? (
        <>
          <AppText size="heading" bold>
            တင်ပြီးသားကို ဖိုင်အသစ်ဖြင့် ပြင်ရန်
          </AppText>
          <View style={styles.chips}>
            {catalog.laws.map((law) => (
              <Chip
                key={law.id}
                label={law.titleMm}
                on={existingId === law.id}
                onPress={() => {
                  if (existingId === law.id) {
                    setExistingId(null);
                    setForm(emptyForm);
                    return;
                  }
                  setExistingId(law.id);
                  setForm({
                    titleMm: law.titleMm,
                    titleEn: law.titleEn,
                    categoryId: law.categoryId,
                    year: String(law.year),
                    lawNumber: law.lawNumber,
                  });
                }}
              />
            ))}
          </View>
          <Button label="Key များ ဖျက်ပြီး ထွက်မည်" icon="log-out" variant="danger" onPress={() => !busy && void disconnect()} />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 10 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4 },
});
