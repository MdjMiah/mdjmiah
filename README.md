# MdjMiah — Developer Hub

MdjMiah-এর developer hub: public tutorial blog + সব app-এর page (privacy policy ও
Updates timelineসহ) এক জায়গায়, সঙ্গে login-সুরক্ষিত admin panel ও private
Developer Record Vault। Hosting Cloudflare Pages (static, খরচ ০), backend
**Firebase project `mdjmiahdev`** (Auth + Firestore, Spark/free plan)।
Live: https://mdjmiah.pages.dev

> ⚠️ Repo visibility: `MdjMiah/mdjmiah` বর্তমানে **Public** (transfer-এর পর)।
> Private করা / sanitize করে Public রাখা / যেমন আছে রাখা — মালিকের সিদ্ধান্ত pending।
> Repo-তে কোনো password, token বা secret কখনো রাখা যাবে না। Firebase web config
> (`assets/firebase-config.js`) public config, secret নয় — আসল পাহারা Firestore Rules।

## Architecture (সংক্ষেপে)

- **Public page static HTML** — SEO ও speed-এর ভিত্তি, visitor Firestore quota খায় না।
- **Firestore** = admin panel, private vault, draft/published content-এর store।
- **Publish flow:** admin-এ publish → snapshot export → static HTML + sitemap
  regenerate → push → Cloudflare auto-deploy → live verify → ✅ report।
  Publish সবসময় মালিকের OK-র পর।
- **Admin:** `/admin/` — Google sign-in, শুধু মালিকের UID allowlist
  (`firestore.rules`-এ)। অন্য কেউ sign-in করলেও সব data deny।
- **Vault:** শুধু pointer (কোন secret কোথায় আছে), value কখনো নয়।
- বিস্তারিত: [`docs/plan/`](docs/plan/) — site-এ public serve হয় না
  (`_redirects` block + `_headers` noindex), কিন্তু repo Public থাকলে GitHub-এ দেখা যায়।

## Owner console setup (একবার, এই order-এ)

1. Firebase Console → project **`mdjmiahdev`** খুলুন।
2. **Authentication → Get started → Sign-in method → Google → Enable** (support email বেছে Save)।
   Email/Password ও Anonymous **enable করবেন না**।
3. **Authentication → Settings → Authorized domains**-এ যোগ করুন:
   `mdjmiah.pages.dev` (localhost default থাকে; custom domain নিলে সেটা + `www` পরে,
   domain live করার **আগে**)।
4. **Firestore Database → Create database → Production mode**, location
   **India (`asia-south1`, Mumbai)** — location একবারই বেছে নেওয়া যায়, পরে বদলানো যায় না।
5. Site deploy-এর পর `/admin/`-এ নিজের Google account দিয়ে একবার sign-in করুন।
   তারপর Console → **Authentication → Users** থেকে নিজের **User UID** copy করুন।
6. `firestore.rules`-এ `REPLACE_WITH_ADMIN_UID` বদলে সেই UID বসান, তারপর
   Console → **Firestore → Rules**-এ পুরো file paste করে **Publish** করুন
   (অথবা Firebase CLI: `firebase deploy --only firestore:rules`)।
   UID বসানোর আগে কেউই write/private-read পারবে না — এটা ইচ্ছাকৃত।
7. যাচাই: incognito-তে `/admin/` খুলে অন্য account দিয়ে sign-in করলে
   Access denied আসতে হবে; vault/draft কোনোভাবেই public পড়া যাবে না।

## Domain connect checklist (custom domain নিলে)

সব একবারেই ঠিকঠাক live হতে হবে, আধা-ভাঙা অবস্থা নয়:

1. Domain কেনা/বাছাই — মালিকের সিদ্ধান্ত (AdSense চাইলে custom domain লাগবে)।
2. Firebase Auth authorized domains-এ custom domain + `www` **আগে** যোগ করা,
   যাতে switch-এর মুহূর্তে admin login না ভাঙে।
3. Cloudflare Pages → Custom domains-এ domain যোগ, DNS + HTTPS active যাচাই,
   `www` ↔ apex redirect ঠিক করা।
4. একই release-এ সব page-এর canonical/OG URL, `sitemap.xml`, `robots.txt`
   নতুন domain-এ বদলানো; পুরনো `mdjmiah.pages.dev` URL ঠিকমতো redirect/canonical।
5. Switch-এর পর full live check: প্রতিটা route, app page, updates, privacy,
   blog, admin login, Firestore read, mobile + desktop, কোনো broken link/dead end নয়।
6. Switch/publish শুধু মালিকের explicit OK-র পর, শেষে ✅ report (version + live URL)।

## Site structure

```
index.html                  ← Home
blog/                       ← Tutorial তালিকা + প্রতিটা post (<slug>.html)
apps/                       ← App directory; প্রতিটা app-এর index/updates/privacy
admin/                      ← Admin panel (login-gated, noindex)
assets/                     ← style.css, app.js, firebase-config.js (public config)
content/seed.json           ← Firestore seed (apps/updates/tutorials, idempotent slug)
firestore.rules             ← Firestore security rules (site-এ serve হয় না)
firebase.json               ← শুধু rules deploy-এর জন্য, hosting নয়
sitemap.xml, robots.txt, _headers, _redirects
docs/plan/                  ← Project plan (public serve হয় না)
```

## Deploy

Cloudflare Pages-এ repo connect, output directory repo root (`/`), build command
নেই (static site)। প্রতিটা push-এ auto deploy — **push/publish মালিকের OK ছাড়া নয়**,
আর publish-এর আগে প্রতিটা page/device check করে ✅ report দিতে হবে।

## সতর্কতা

- কোনো password/token/key repo-তে বা vault-এ নয় — শুধু "কোথায় আছে" pointer।
- Service-account key কখনো frontend/repo/chat-এ নয়।
- Media upload: Firebase free (Spark) plan-এ Storage নেই — ছবি static asset /
  image URL; সরাসরি upload চাইলে Cloudflare R2 বা Blaze, মালিকের সিদ্ধান্ত।
- Domain বদলালে উপরের checklist পুরোটা একসঙ্গে করতে হবে।
