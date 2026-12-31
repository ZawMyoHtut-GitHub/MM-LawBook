import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';

import { useTheme } from '../../ui/theme';

const tabs = [
  { name: 'index', title: 'ပင်မ', icon: 'home' },
  { name: 'library', title: 'ဥပဒေများ', icon: 'library' },
  { name: 'offline', title: 'ဖုန်းထဲ', icon: 'download' },
  { name: 'saved', title: 'မှတ်ထား', icon: 'bookmark' },
  { name: 'settings', title: 'ဆက်တင်', icon: 'settings' },
] as const;

export default function TabLayout() {
  const theme = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: theme.background },
        tabBarStyle: { backgroundColor: theme.card, borderTopColor: theme.border },
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.muted,
      }}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            headerShown: tab.name !== 'index',
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name={tab.icon} color={focused ? theme.accent : theme.muted} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
