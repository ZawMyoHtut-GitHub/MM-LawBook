import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { formatBytes, toMyanmarDigits } from '../../domain/format';
import { downloadStatus } from '../../domain/library';
import { useLibrary } from '../../state/LibraryProvider';
import { AppText } from '../../ui/components/AppText';
import { Button } from '../../ui/components/Button';
import { EmptyState } from '../../ui/components/EmptyState';
import { ProgressBar } from '../../ui/components/ProgressBar';
import { useTheme } from '../../ui/theme';

export default function LawDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { catalog, user, active, download, cancel, remove, share, toggleFavorite } = useLibrary();
  const law = catalog.laws.find((item) => item.id === id);
  if (!law) return <EmptyState icon="alert-circle-outline" message="ဤဥပဒေ စာရင်းထဲတွင် မရှိတော့ပါ။" />;

  const status = downloadStatus(law, user.downloads[law.id]);
  const ratio = active[law.id];
  const favorite = user.favorites.includes(law.id);

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
      <View style={{ alignSelf: 'center', padding: 32, borderRadius: 24, backgroundColor: theme.accentSoft }}>
        <Ionicons name="document-text" size={72} color={theme.accent} />
      </View>
      <AppText size="title" bold style={{ textAlign: 'center' }}>
        {law.titleMm}
      </AppText>
      <AppText muted style={{ textAlign: 'center' }}>
        {[law.titleEn, `${toMyanmarDigits(law.year)} ခုနှစ်`, law.lawNumber, formatBytes(law.sizeBytes)]
          .filter(Boolean)
          .join(' · ')}
      </AppText>

      {ratio !== undefined ? (
        <>
          <ProgressBar ratio={ratio} />
          <AppText muted style={{ textAlign: 'center' }}>
            {toMyanmarDigits(Math.round(ratio * 100))}%
          </AppText>
          <Button label="ရပ်မည်" icon="close" variant="outline" onPress={() => cancel(law.id)} />
        </>
      ) : (
        <>
          {status !== 'none' ? (
            <Button label="ဖတ်မည်" icon="book" onPress={() => router.push({ pathname: '/reader/[id]', params: { id: law.id } })} />
          ) : null}
          {status !== 'downloaded' ? (
            <Button
              label={status === 'update' ? 'အသစ်ရယူမည်' : 'ဒေါင်းမည်'}
              icon="cloud-download"
              onPress={() => void download(law)}
            />
          ) : null}
        </>
      )}

      <Button
        label={favorite ? 'အကြိုက်ဆုံးမှ ဖယ်မည်' : 'အကြိုက်ဆုံးထဲ ထည့်မည်'}
        icon={favorite ? 'heart' : 'heart-outline'}
        variant="outline"
        onPress={() => toggleFavorite(law.id)}
      />
      {status !== 'none' && ratio === undefined ? (
        <>
          <Button label="PDF မျှဝေမည်" icon="share-social" variant="outline" onPress={() => share(law.id)} />
          <Button label="ဖုန်းထဲမှ ဖျက်မည်" icon="trash" variant="danger" onPress={() => remove(law.id)} />
        </>
      ) : null}
    </ScrollView>
  );
}
