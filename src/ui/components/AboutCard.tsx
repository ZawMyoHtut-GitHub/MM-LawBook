import Constants from 'expo-constants';
import { Linking, View } from 'react-native';

import { showToast } from '../../state/feedback';
import { useTheme } from '../theme';
import { AppText } from './AppText';

const EMAIL = 'dev.zawmyohtut@gmail.com';

export function AboutCard() {
  const theme = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <AppText size="heading" bold>
        App အကြောင်း
      </AppText>
      <View
        style={{ gap: 6, padding: 16, borderRadius: 16, borderWidth: 1, backgroundColor: theme.card, borderColor: theme.border }}>
        <AppText bold>MM LawBook</AppText>
        <AppText size="small" muted>
          မြန်မာ ဥပဒေများကို အင်တာနက် မရှိလည်း ဖတ်နိုင်သော app
        </AppText>
        <AppText size="small">Developer: Zaw Myo Htut</AppText>
        <AppText
          size="small"
          color={theme.primary}
          accessibilityRole="link"
          onPress={() => void Linking.openURL(`mailto:${EMAIL}`).catch(() => showToast(EMAIL))}>
          {EMAIL}
        </AppText>
        <AppText size="small" muted>
          Version {Constants.expoConfig?.version}
        </AppText>
        <AppText size="small" muted>
          ဤ app သည် အစိုးရ၏ တရားဝင် app မဟုတ်ပါ။ တရားဝင် အသုံးပြုရန် မူရင်း ထုတ်ပြန်ချက်နှင့် တိုက်ဆိုင် စစ်ဆေးပါ။
        </AppText>
      </View>
    </View>
  );
}
