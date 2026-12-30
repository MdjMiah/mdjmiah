# DevHub — Content, Growth ও Roadmap (Firebase)

> Updated 2026-12-31 — Firebase `mdjmiahdev` design অনুযায়ী।

## Content system

- Tutorial মূলত Bengali, site UI/app page English default।
- লেখা admin panel-এ draft → preview → মালিকের approval → publish;
  publish-এ snapshot static HTML + sitemap regenerate হয়ে deploy হয়
  (SEO static-ই থাকে)। Video YouTube embed, ছবি static asset/URL।
- প্রতিটা app-এর Updates timeline বাধ্যতামূলক; app update হলেই নতুন entry উপরে।
- Privacy/terms page hub-এই (`/apps/<slug>/privacy.html`), প্রতি app-এর আলাদা
  site নয়।

## Phased build order + gate

| Phase | কাজ | Gate |
|---|---|---|
| 1 | Firebase project + Auth + Firestore + Rules | Anonymous draft/vault পড়তে পারে না, non-admin write পারে না — প্রমাণসহ |
| 2 | Admin shell + login + Apps/Updates CRUD | Local preview মালিকের OK |
| 3 | Tutorial editor (draft/preview/publish) | একটা test tutorial পুরো flow |
| 4 | Vault + reminder | Vault public API দিয়ে আসে না — প্রমাণসহ |
| 5 | Public hybrid integration | সব route regression, mobile+desktop, dead end নয় |
| 6 | Snapshot script + sitemap regen | Snapshot বনাম live diff শূন্য |
| 7 | Polish + professional studio design | মালিকের explicit OK → deploy → ✅ report |

Design: পুরোপুরি professional, studio colour/look; বিদ্যমান approved design-এর
ভালো অংশ থাকবে, বাকিটা studio standard-এ upgrade; publish-এর আগে প্রতিটা
page/device check।

## Roadmap / সিদ্ধান্ত pending

- Repo visibility: Public বর্তমানে — Private / sanitize / leave, মালিকের সিদ্ধান্ত।
- Custom domain (AdSense-এর জন্য লাগবে) — নিলে README-র domain checklist;
  domain connect-এ সব একবারেই ঠিকঠাক live হতে হবে।
- Media direct upload: R2 বা Blaze — দরকার হলে পরে।
- App Check enforce, public live-read layer — পরে, মাপজোক করে।
- Monetization: strictly original content; AdSense review শুধু custom domain-এর পর।
