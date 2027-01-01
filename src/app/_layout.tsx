import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { LibraryProvider } from '../state/LibraryProvider';
import { FeedbackHost } from '../ui/components/FeedbackHost';
import { useTheme } from '../ui/theme';

function Navigator() {
  const theme = useTheme();
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="law/[id]" options={{ title: '' }} />
        <Stack.Screen name="reader/[id]" options={{ title: '' }} />
        <Stack.Screen name="admin" options={{ title: 'ဥပဒေ တင်ရန်' }} />
      </Stack>
      <FeedbackHost />
    </>
  );
}

export default function RootLayout() {
  return (
    <KeyboardProvider>
      <LibraryProvider>
        <Navigator />
      </LibraryProvider>
    </KeyboardProvider>
  );
}
