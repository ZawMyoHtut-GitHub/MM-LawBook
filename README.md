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
ဆက်တင် → **ဥပဒေ တင်ရန် (Admin)**။ တစ်ကြိမ်သာ **GitHub token** ထည့်ရန် -
GitHub → Settings → Developer settings → Fine-grained tokens → repo `MM-LawBook` တစ်ခုတည်း, **Contents: Read and write**

ထို့နောက် PDF ရွေး (25 MB အထိ) → အချက်အလက်ဖြည့် → **တင်မည်**။
PDF များကို `laws` Release တွင် သိမ်းပါသည်။ ဖုန်းပျောက်လျှင် token ကို ချက်ချင်း ဖျက်ပါ။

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
