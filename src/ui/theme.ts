import { useColorScheme } from 'react-native';

import { useLibrary } from '../state/LibraryProvider';

const light = {
  dark: false,
  background: '#F5F3EE',
  card: '#FFFFFF',
  text: '#171C2B',
  muted: '#6B7185',
  border: '#E7E3DA',
  primary: '#1F3A68',
  accent: '#B98A2E',
  accentSoft: '#F6ECD6',
  danger: '#B3372F',
  success: '#2E7D55',
  hero: ['#14264A', '#2A4B85'] as const,
};

export type Theme = Omit<typeof light, 'dark' | 'hero'> & { dark: boolean; hero: readonly [string, string] };

const dark: Theme = {
  dark: true,
  background: '#0E1220',
  card: '#181D2E',
  text: '#EEF0F7',
  muted: '#9AA1B8',
  border: '#272E44',
  primary: '#8FB0EC',
  accent: '#E2B65A',
  accentSoft: '#33301F',
  danger: '#F07F76',
  success: '#6CC795',
  hero: ['#111A33', '#213A6B'],
};

export function useTheme(): Theme {
  const system = useColorScheme();
  const { user } = useLibrary();
  const mode = user.theme === 'system' ? system : user.theme;
  return mode === 'dark' ? dark : light;
}
