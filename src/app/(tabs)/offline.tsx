import { FlatList } from 'react-native';

import { formatBytes } from '../../domain/format';
import { totalDownloadedBytes } from '../../domain/library';
import { useLibrary } from '../../state/LibraryProvider';
import { AppText } from '../../ui/components/AppText';
import { EmptyState } from '../../ui/components/EmptyState';
import { LawCard } from '../../ui/components/LawCard';

export default function Offline() {
  const { catalog, user } = useLibrary();
  const laws = catalog.laws.filter((law) => user.downloads[law.id]);
  return (
    <FlatList
      data={laws}
      keyExtractor={(law) => law.id}
      renderItem={({ item }) => <LawCard law={item} />}
      contentContainerStyle={{ padding: 16 }}
      ListHeaderComponent={
        laws.length > 0 ? (
          <AppText muted size="small" style={{ marginBottom: 8 }}>
            အသုံးပြုထားသော နေရာ - {formatBytes(totalDownloadedBytes(user))}
          </AppText>
        ) : undefined
      }
      ListEmptyComponent={
        <EmptyState icon="cloud-download-outline" message="ဒေါင်းထားသော ဥပဒေ မရှိသေးပါ။ အင်တာနက်ရှိစဉ် ဒေါင်းထားပါ။" />
      }
    />
  );
}
