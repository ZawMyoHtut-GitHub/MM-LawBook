import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toMyanmarDigits } from '../../domain/format';
import { recentLawIds } from '../../domain/library';
import { useLibrary } from '../../state/LibraryProvider';
import { AppText } from '../../ui/components/AppText';
import { EmptyState } from '../../ui/components/EmptyState';
import { LawCard } from '../../ui/components/LawCard';
import { useTheme } from '../../ui/theme';

export default function Home() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { catalog, user, offline, refreshing, refresh } = useLibrary();
  const recent = recentLawIds(user, 3).flatMap((id) => catalog.laws.find((law) => law.id === id) ?? []);
  const newest = [...catalog.laws].sort((a, b) => b.year - a.year).slice(0, 5);

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh(true)} />}>
      <LinearGradient colors={theme.hero} style={[styles.hero, { paddingTop: insets.top + 20 }]}>
        <AppText size="title" bold color="#FFFFFF">
          မြန်မာ ဥပဒေစာအုပ်
        </AppText>
        <AppText color="#C9D4EC">
          ဥပဒေ {toMyanmarDigits(catalog.laws.length)} ခု · ဖုန်းထဲ {toMyanmarDigits(Object.keys(user.downloads).length)} ခု
        </AppText>
        <Pressable style={styles.search} onPress={() => router.push('/library')}>
          <Ionicons name="search" size={18} color="#6B7185" />
          <AppText color="#6B7185">ဥပဒေ ရှာရန်…</AppText>
        </Pressable>
      </LinearGradient>

      <View style={styles.content}>
        {offline ? (
          <View style={[styles.notice, { backgroundColor: theme.accentSoft }]}>
            <Ionicons name="cloud-offline" size={18} color={theme.accent} />
            <AppText size="small" style={styles.noticeText}>
              စာရင်းအသစ် မရယူနိုင်ပါ။ သိမ်းထားသည်များကို ဖတ်နိုင်ပါသည်။
            </AppText>
          </View>
        ) : null}

        <AppText size="heading" bold style={styles.section}>
          အမျိုးအစားများ
        </AppText>
        <View style={styles.grid}>
          {catalog.categories.map((category) => (
            <Pressable
              key={category.id}
              onPress={() => router.push({ pathname: '/library', params: { category: category.id } })}
              style={[styles.tile, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Ionicons name={category.icon as keyof typeof Ionicons.glyphMap} size={24} color={theme.accent} />
              <AppText size="small" numberOfLines={1}>
                {category.nameMm}
              </AppText>
            </Pressable>
          ))}
        </View>

        {recent.length > 0 ? (
          <>
            <AppText size="heading" bold style={styles.section}>
              ဆက်ဖတ်ရန်
            </AppText>
            {recent.map((law) => (
              <LawCard key={law.id} law={law} />
            ))}
          </>
        ) : null}

        <AppText size="heading" bold style={styles.section}>
          ဥပဒေများ
        </AppText>
        {newest.length === 0 ? <EmptyState icon="library-outline" message="ဥပဒေ မရှိသေးပါ။ ဆက်တင်တွင် token ထည့်ထားပြီး အောက်သို့ဆွဲ၍ စစ်ပါ။" /> : null}
        {newest.map((law) => (
          <LawCard key={law.id} law={law} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 20, paddingBottom: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, gap: 4 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 12,
  },
  content: { padding: 16 },
  notice: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: 14 },
  noticeText: { flex: 1 },
  section: { marginTop: 14, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '22.8%', alignItems: 'center', gap: 4, paddingVertical: 12, borderRadius: 16, borderWidth: 1 },
});
