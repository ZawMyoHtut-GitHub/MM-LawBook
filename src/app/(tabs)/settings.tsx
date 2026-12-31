import { router } from 'expo-router';
import { Alert, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import { formatBytes } from '../../domain/format';
import { totalDownloadedBytes } from '../../domain/library';
import type { ThemePreference } from '../../domain/types';
import { useLibrary } from '../../state/LibraryProvider';
import { AppText } from '../../ui/components/AppText';
import { Button } from '../../ui/components/Button';
import { TokenSettings } from '../../ui/components/TokenSettings';

const themes: { value: ThemePreference; label: string; icon: 'phone-portrait' | 'sunny' | 'moon' }[] = [
  { value: 'system', label: 'ဖုန်းအတိုင်း', icon: 'phone-portrait' },
  { value: 'light', label: 'အလင်း', icon: 'sunny' },
  { value: 'dark', label: 'အမှောင်', icon: 'moon' },
];

export default function Settings() {
  const { user, setTheme, refresh, offline, remove } = useLibrary();
  const ids = Object.keys(user.downloads);

  const confirmClear = () =>
    Alert.alert('ဒေါင်းထားသမျှ ဖျက်မလား', 'စာမျက်နှာမှတ်များ မပျက်ပါ။', [
      { text: 'မဖျက်တော့ပါ', style: 'cancel' },
      { text: 'ဖျက်မည်', style: 'destructive', onPress: () => ids.forEach(remove) },
    ]);

  return (
    <KeyboardAwareScrollView
      bottomOffset={90}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 16, gap: 12 }}>
      <AppText size="heading" bold>
        အရောင်
      </AppText>
      <View style={{ gap: 8 }}>
        {themes.map((theme) => (
          <Button
            key={theme.value}
            label={theme.label}
            icon={theme.icon}
            variant={user.theme === theme.value ? 'filled' : 'outline'}
            onPress={() => setTheme(theme.value)}
          />
        ))}
      </View>
      <AppText size="heading" bold>
        ဒေတာ
      </AppText>
      <Button label="စာရင်းအသစ် စစ်မည်" icon="refresh" variant="outline" onPress={() => void refresh()} />
      {offline ? <AppText muted>ချိတ်ဆက်၍ မရသေးပါ။</AppText> : null}
      <AppText muted>ဒေါင်းထားသည် - {formatBytes(totalDownloadedBytes(user))}</AppText>
      {ids.length > 0 ? <Button label="အားလုံး ဖျက်မည်" icon="trash" variant="danger" onPress={confirmClear} /> : null}
      <TokenSettings />
      <Button label="ဥပဒေ တင်ရန် (Admin)" icon="cloud-upload" variant="outline" onPress={() => router.push('/admin')} />
    </KeyboardAwareScrollView>
  );
}
