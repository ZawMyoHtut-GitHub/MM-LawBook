import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { useAdmin } from '../../state/useAdmin';
import { useLibrary } from '../../state/LibraryProvider';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';

/** The saved token is never shown again; it can only be removed and replaced. */
export function TokenSettings() {
  const theme = useTheme();
  const { token, busy, status, connect, disconnect } = useAdmin();
  const { refresh } = useLibrary();
  const [input, setInput] = useState('');

  if (token === undefined) return null;

  return (
    <View style={{ gap: 8 }}>
      <AppText size="heading" bold>
        GitHub token
      </AppText>
      {token === null ? (
        <>
          <TextInput
            accessibilityLabel="GitHub token"
            value={input}
            onChangeText={setInput}
            placeholder="Token ကို paste လုပ်ပါ"
            placeholderTextColor={theme.muted}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            style={{
              borderWidth: 1,
              borderRadius: 12,
              padding: 12,
              backgroundColor: theme.card,
              borderColor: theme.border,
              color: theme.text,
            }}
          />
          <Button
            label={busy ? 'စစ်ဆေးနေသည်…' : 'သိမ်းမည်'}
            icon="key"
            onPress={() => {
              if (!busy) void connect(input).then(() => refresh());
            }}
          />
        </>
      ) : (
        <>
          <AppText color={theme.success}>ချိတ်ဆက်ထားပြီး ✓</AppText>
          <Button label="Token ဖျက်မည်" icon="trash" variant="danger" onPress={() => {
            setInput('');
            void disconnect();
          }} />
        </>
      )}
      {status ? <AppText color={theme.danger}>{status}</AppText> : null}
    </View>
  );
}
