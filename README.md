# MM LawBook – မြန်မာ ဥပဒေစာအုပ်

ဥပဒေ PDF များကို ဒေါင်းထားပြီး offline ဖတ်နိုင်သော Expo (React Native) app။

## Features
- ခေါင်းစဉ် / ခုနှစ်ဖြင့် ရှာဖွေခြင်း (မြန်မာဂဏန်း ရသည်)၊ အမျိုးအစားခွဲခြင်း
- ဒေါင်းလုဒ် (progress၊ ရပ်ခြင်း၊ size + MD5 စစ်ဆေးခြင်း)၊ offline ဖတ်ခြင်း
- ဆက်ဖတ်ရန်၊ စာမျက်နှာမှတ် + မှတ်စု၊ အကြိုက်ဆုံး
- ဒေါင်လိုက် / အလျားလိုက် ဖတ်ပုံစံ၊ dark mode
- ဥပဒေ update စစ်ခြင်း၊ နေရာစီမံခြင်း၊ PDF မျှဝေခြင်း

## APK ရယူရန်
GitHub → **Actions** → **Android APK** → နောက်ဆုံး run → **Artifacts** → `mm-lawbook-apk`။
(Debug key ဖြင့် sign ထားသဖြင့် စမ်းသပ်ရန်သာ။ Play Store တင်ရန် ကိုယ်ပိုင် key လိုသည်။)

## App ထဲမှ ဥပဒေတင်ရန် (Admin)
ဆက်တင် → **ဥပဒေ တင်ရန် (Admin)**။ တစ်ကြိမ်သာ ထည့်ရန် -
- **B2 keyID / applicationKey** – Backblaze → Application Keys → Add a New Application Key → public bucket **တစ်ခုတည်း**, Read and Write
- **GitHub token** – Settings → Developer settings → Fine-grained tokens → repo `MM-LawBook` တစ်ခုတည်း, **Contents: Read and write**

ထို့နောက် PDF ရွေး (25 MB အထိ) → အချက်အလက်ဖြည့် → **တင်မည်**။
ဖုန်းပျောက်လျှင် key နှစ်ခုလုံးကို ချက်ချင်း ဖျက်ပါ။

## Backblaze B2 မှ ဥပဒေထည့်ရန် (ဖုန်းဖြင့် ရသည်)
1. B2 **public** bucket ထဲ PDF upload လုပ်ပြီး ဖိုင်၏ **Friendly URL** ကို copy ကူးပါ။
2. GitHub → **Actions** → **Add law** → **Run workflow** → link နှင့် အချက်အလက် ဖြည့်ပါ။
3. အောင်မြင်ပြီးလျှင် app ကို refresh လုပ်ပါ။

ဖိုင်အသစ်ဖြင့် ပြင်လိုလျှင် B2 တွင် တင်ပြီး `id` တူတူဖြင့် ပြန် run ပါ။

## ဥပဒေ PDF ထည့်ရန် (ကွန်ပျူတာဖြင့်၊ GitHub repo ထဲသိမ်းရန်)
```bash
npm run add-law -- ~/penal-code.pdf --id penal-code --title-mm "ရာဇသတ်ကြီး" \
  --category criminal --year 1861
git add content && git commit -m "Add penal code" && git push
```
- အမျိုးအစား: `constitution criminal civil business labour land other`
- ဖိုင်ပြင်ပြီး `--id` တူတူဖြင့် ပြန် run လျှင် version တက်ပြီး app တွင် "အသစ်ရယူမည်" ပေါ်မည်။
- 100 MB ကျော်လျှင် GitHub Release တွင်တင်ပြီး `--url https://...` ထည့်ပါ။
- `နမူနာ` ဖိုင် ၂ ခုသည် စမ်းသပ်ရန်သာဖြစ်၍ ဥပဒေအစစ် မဟုတ်ပါ။ `content/catalog.json` မှ ဖျက်နိုင်သည်။
- ဥပဒေစာသား ရှာရန်: Myanmar Law Information System (mlis.gov.mm)။

## Development
Node 22။ PDF viewer သည် native module ဖြစ်သဖြင့် Expo Go ဖြင့် မရပါ။
```bash
npm install
npm run android      # Android SDK လိုသည်
npm run typecheck && npm run lint && npm test
```
