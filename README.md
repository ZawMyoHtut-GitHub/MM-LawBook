# MM LawBook – မြန်မာ ဥပဒေစာအုပ်

ဥပဒေ PDF များကို ဒေါင်းထားပြီး offline ဖတ်နိုင်သော Expo (React Native) app။

## Features
- ခေါင်းစဉ် / ခုနှစ်ဖြင့် ရှာဖွေခြင်း (မြန်မာဂဏန်း ရသည်)၊ အမျိုးအစားခွဲခြင်း
- ဒေါင်းလုဒ် (progress၊ ရပ်ခြင်း၊ size + MD5 စစ်ဆေးခြင်း)၊ offline ဖတ်ခြင်း
- ဆက်ဖတ်ရန်၊ စာမျက်နှာမှတ် + မှတ်စု၊ အကြိုက်ဆုံး
- ဒေါင်လိုက် / အလျားလိုက် ဖတ်ပုံစံ၊ dark mode
- App ဖွင့်တိုင်း ဥပဒေအသစ် စစ်ပြီး သိမ်းမလား မေးခြင်း၊ နေရာစီမံခြင်း၊ PDF မျှဝေခြင်း

## APK ရယူရန်
GitHub → **Actions** → **Android APK** → နောက်ဆုံး run → **Artifacts** → `mm-lawbook-apk`။
(Debug key ဖြင့် sign ထားသဖြင့် စမ်းသပ်ရန်သာ။ Play Store တင်ရန် ကိုယ်ပိုင် key လိုသည်။)

## App ထဲမှ ဥပဒေတင်ရန် (Admin)
PDF နှင့် စာရင်းကို repo `dlugyi/lawpdf` (public/private) တွင် သိမ်းပါသည် (`src/data/config.ts`)။
1. ထို account ၌ Fine-grained token လုပ်ပါ - repo `lawpdf` တစ်ခုတည်း, **Contents: Read and write**
2. App → **ဆက်တင်** → token ထည့်ပြီး **သိမ်းမည်**
3. **ဥပဒေ တင်ရန်** → PDF ရွေး (25 MB အထိ) → အချက်အလက်ဖြည့် → **တင်မည်**

Private repo ဖြစ်လျှင် ဒေါင်းမည့်ဖုန်းတိုင်း token ထည့်ရပါမည်။ စာဖတ်သူအတွက် **Contents: Read-only** token သာ ပေးပါ။

ဖုန်းပျောက်လျှင် token ကို ချက်ချင်း ဖျက်ပါ။

## Development
Node 22။ PDF viewer သည် native module ဖြစ်သဖြင့် Expo Go ဖြင့် မရပါ။
```bash
npm install
npm run android      # Android SDK လိုသည်
npm run typecheck && npm run lint && npm test
```
