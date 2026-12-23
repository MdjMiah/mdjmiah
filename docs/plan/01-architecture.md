# DevHub — Technical Architecture

> Hybrid web app: (১) private **Developer Record Vault** — সব web app/website কোথায় deploy, কোন Git repo, কোন Firebase project, Search Console কোন email-এ, domain, AdSense/AdMob অবস্থা; (২) public **Tutorial Blog** — Markdown post, video embed।
> শর্ত: সম্পূর্ণ ০ খরচ, Cloudflare-এ deploy। এই document-এ সব সংখ্যা Cloudflare-এর প্রকাশিত free-tier সীমা (2026 অনুযায়ী); সীমা বদলালে plan-এর সংখ্যাও যাচাই করে নিতে হবে।

---

## ১. মূল নকশা — এক site, দুই জগৎ

একটাই Cloudflare Pages project, কিন্তু ভেতরে কঠোরভাবে আলাদা দুই অংশ:

| অংশ | কে দেখতে পারবে | Data কোথায় থাকে | কীভাবে serve হয় |
|---|---|---|---|
| **Tutorial Blog** (`/`, `/blog/*`) | সবাই (public) | Git repo-তে Markdown file | Build time-এ static HTML |
| **Developer Vault** (`/vault/*`) | শুধু MdjMiah (login) | Cloudflare D1 database | Pages Functions API দিয়ে, login যাচাইয়ের পর |

সবচেয়ে গুরুত্বপূর্ণ নিয়ম: **Vault-এর কোনো data কখনো static build-এর ভেতরে যাবে না।** Blog-এর HTML/JS সবার browser-এ download হয় — সেখানে একটা email বা Firebase project ID ঢুকলেও তা public হয়ে যাবে। Vault data শুধু server-side API (Pages Functions) থেকে আসবে, প্রতিটা request-এ auth যাচাই করে। এই একটা নিয়মই পুরো security-র ভিত্তি।

```
                    ┌─────────────────────────────────────────┐
  Visitor ─────────►│  Cloudflare Pages (static)              │
                    │  /            → Blog home (static HTML) │
                    │  /blog/<slug> → Tutorial post (static)  │
                    │  /vault/*     → শুধু খালি app shell     │
                    └──────────────┬──────────────────────────┘
                                   │ fetch (login cookie সহ)
  MdjMiah ──login──► Cloudflare    ▼
             Access  ┌─────────────────────────────────────────┐
                    │  Pages Functions (server-side)          │
                    │  /api/vault/* → auth যাচাই → D1 query   │
                    └──────────────┬──────────────────────────┘
                                   ▼
                              Cloudflare D1
                        (project record-এর database)
```

`/vault` পাতার static HTML-এ থাকবে শুধু খালি interface (form, table-এর কাঠামো) — কোনো আসল data নয়। Login ছাড়া কেউ ওই পাতা খুললেও দেখবে ফাঁকা খোলস, আর API তাকে data দেবে না।

---

## ২. Cloudflare free-tier — বাস্তব সীমা

### ২.১ Cloudflare Pages (hosting)
- **Bandwidth: unlimited** — free plan-এও। Blog-এ যত visitor-ই আসুক, hosting bill আসবে না।
- **Build: মাসে 500টি** — প্রতিটা Git push-এ একটা build। দিনে গড়ে 16 বার push করলেও সীমার ভেতরে। বাস্তবে tutorial post সপ্তাহে কয়েকটা — কোনো চাপই নয়।
- **File: প্রতি site-এ 20,000টি, একেকটা সর্বোচ্চ 25 MB** — 1,000টা Markdown post build হয়ে HTML হলেও ~2,000–3,000 file, সীমার অনেক নিচে। Video/image এই সীমায় আটকাবে বলেই video YouTube embed, বড় image বাইরে (নিচে R2 দেখুন)।
- **Custom domain: free** (domain কেনার খরচ আলাদা, চাইলে পরে)। আপাতত `*.pages.dev` ঠিকানায় ০ খরচে চলবে।

### ২.২ Pages Functions / Workers (server-side API)
- **Request: দিনে 100,000টি** (free) — Vault API শুধু একজন মানুষ ব্যবহার করবেন; দিনে কয়েকশো request-ই বেশি। Blog static বলে visitor request এই হিসাবে পড়ে না।
- **CPU time: প্রতি request-এ 10 ms** (free) — D1 query করে JSON ফেরত দেওয়ার জন্য যথেষ্ট। ভারী হিসাব (image processing ইত্যাদি) এখানে করা যাবে না, দরকারও নেই।

### ২.৩ Cloudflare D1 (Vault-এর database, SQLite)
- **Storage: 5 GB** — একটা project record ~1–2 KB। 10,000টা project record রাখলেও ~20 MB। সীমা ছোঁয়ার প্রশ্নই ওঠে না।
- **Rows read: দিনে 5 million, rows written: দিনে 100,000** — একজনের ব্যবহারে এর ১%-ও লাগবে না।
- D1 বেছে নেওয়ার কারণ: record-এর data সম্পর্কযুক্ত (project → repo, Firebase, domain, account) — SQL query দিয়ে "কোন কোন project এই Firebase-এ আছে" জাতীয় খোঁজ সহজ।

### ২.৪ KV ও R2 — দরকার হলে, আপাতত নয়
- **KV free:** 1 GB storage, দিনে 100k read / 1k write। Session বা cache রাখতে লাগতে পারে — তবে নিচের auth নকশায় KV ছাড়াই চলবে, তাই শুরুতে KV ব্যবহারই করব না (কম অংশ = কম ভাঙার জায়গা)।
- **R2 free:** 10 GB storage, egress (download) সম্পূর্ণ free। Blog-এর ছবি রাখার জন্য উপযুক্ত — প্রতি ছবি optimize করে ~100–200 KB রাখলে 10 GB-তে 50,000+ ছবি। শুরুতে ছবি repo-তেই রাখা যায়; ছবি বাড়লে R2-তে সরানো যাবে, খরচ তখনো ০।

**সারকথা:** এই app-এর আকারে free-tier-এর কোনো সীমাই বাস্তব বাধা নয়। সবচেয়ে কাছের সীমা Pages build (মাসে 500) — তাও স্বাভাবিক ব্যবহারের চেয়ে বহুগুণ বেশি।

---

## ৩. Auth design — Vault-এর দরজা

দুটো পথ বিবেচনা করা হয়েছে:

### পথ A: Cloudflare Access (Zero Trust) — **সুপারিশকৃত**
- **Free plan-এ 50 জন user পর্যন্ত** — আমাদের লাগবে ১ জন।
- `/vault/*` আর `/api/vault/*` path-এ Access policy বসালে Cloudflare নিজেই login page দেখাবে; login হবে email-এ পাঠানো one-time code অথবা Google account দিয়ে। **নিজের password রাখা, hash করা, session সামলানো — কিছুই আমাদের code-এ থাকবে না।** Password ফাঁস হওয়ার মতো কিছুই নেই।
- Login ছাড়া request Pages পর্যন্ত পৌঁছায়ই না — Cloudflare edge-এই আটকে যায়। এটা নিজস্ব auth-এর চেয়ে শক্তিশালী, কারণ ভুল code লিখে দরজা খোলা রাখার সুযোগ কম।
- `*.pages.dev` ঠিকানাতেও Access বসানো যায় (Pages-এর সঙ্গে Access integration আছে), তাই custom domain ছাড়াই চলবে।
- সীমাবদ্ধতা: Access-এর login page-এর চেহারা Cloudflare-এর নিজস্ব, বেশি সাজানো যায় না। Vault-এর জন্য এটা কোনো সমস্যা নয়।

### পথ B: নিজস্ব password + session (Pages Functions-এ)
- একটা মাত্র password (hash করে Pages environment variable-এ), login হলে signed session cookie।
- সুবিধা: পুরো নিয়ন্ত্রণ নিজের হাতে, Cloudflare Zero Trust setup লাগে না।
- অসুবিধা: password hash, cookie signing, brute-force ঠেকানো (rate limit), session expiry — সব নিজে ঠিকঠাক লিখতে হয়। একটা ভুল মানেই private record ফাঁস। একজনের app-এর জন্য এই ঝুঁকি নেওয়ার মানে হয় না।

**সিদ্ধান্ত: পথ A (Cloudflare Access)।** কারণ একটাই — private data-র সুরক্ষায় নিজের লেখা auth code-এর চেয়ে Cloudflare-এর পরীক্ষিত ব্যবস্থা নির্ভরযোগ্য, আর খরচ দুটোতেই ০।

তবু **দ্বিতীয় স্তর** হিসেবে Functions API-র ভেতরেও যাচাই থাকবে: Access login সফল হলে Cloudflare একটা signed JWT header (`Cf-Access-Jwt-Assertion`) পাঠায়; API প্রতিটা request-এ সেই JWT যাচাই করে email মিলিয়ে দেখবে। ফলে Access policy ভুল করে কোথাও না বসলেও API একা data দেবে না — দুটো দরজা, দুটোই বন্ধ থাকতে হবে।

---

## ৪. Security নিয়মাবলি

১. **Vault data static bundle-এ কখনো নয়** — build output-এ শুধু blog আর খালি vault shell। Build-এর পর যাচাই: output folder-এ email/Firebase ID জাতীয় কিছু আছে কিনা search করে দেখা (deploy checklist-এর অংশ)।
২. **API route protection:** `/api/vault/*`-এর সব route-এ (ক) Cloudflare Access policy, (খ) Functions-এর ভেতরে JWT + email যাচাই। যাচাই ব্যর্থ হলে `401`, কোনো data নয়, error message-এও ভেতরের তথ্য নয়।
৩. **Secrets:** API key, token জাতীয় কিছু code বা repo-তে নয় — Pages-এর encrypted environment variable-এ। Repo private রাখা হবে তবুও (blog post public হলেও repo private থাকতে পারে; site public হওয়ার সঙ্গে repo public হওয়ার সম্পর্ক নেই)।
৪. **Vault পাতা search engine থেকে দূরে:** `/vault/*`-এ `noindex` meta + `robots.txt`-এ Disallow। যদিও login ছাড়া কিছু দেখা যায় না, তবু অস্তিত্বটাও প্রচার করার দরকার নেই।
৫. **Record-এ password/secret রাখা নয়:** Vault-এ থাকবে "কোন account, কোন email, কোথায় আছে" — আসল password বা API key নয়। ওগুলোর জায়গা password manager / Secure Vault। ফলে Vault কোনোভাবে ফাঁস হলেও সরাসরি account দখল করা যাবে না। এই নিয়মটা UI-তেও লিখে দেওয়া থাকবে।
৬. **HTTPS:** Cloudflare Pages-এ default-ই HTTPS, আলাদা certificate লাগে না।

---

## ৫. Repo structure

একটাই private Git repo (নাম পরে ঠিক হবে, যেমন `devhub`):

```
devhub/
├── content/
│   └── blog/                  ← Tutorial post (Markdown)
│       ├── 2026-12-24-ai-video-guide.md
│       └── ...
├── public/
│   ├── images/                ← Blog-এর optimize করা ছবি (শুরুতে এখানে)
│   └── robots.txt
├── src/
│   ├── pages/                 ← Blog পাতা (home, post, category, search)
│   ├── vault/                 ← Vault interface (খালি shell, data API থেকে)
│   └── layouts/               ← সাধারণ নকশা
├── functions/
│   └── api/vault/             ← Server-side API (D1 query, auth যাচাই)
│       ├── projects.js        ← Project তালিকা/যোগ/বদল
│       └── _middleware.js     ← সব vault API-তে JWT যাচাই
├── migrations/                ← D1 database-এর table গঠন (SQL file)
├── wrangler.toml              ← Cloudflare config (D1 binding ইত্যাদি)
└── package.json
```

Blog post-এর Markdown-এ frontmatter থাকবে: title, date, category, tags, video ID (YouTube embed-এর জন্য), thumbnail, summary। Post লেখা মানে একটা `.md` file যোগ করে push — ব্যস।

Framework হিসেবে হালকা static generator (Astro জাতীয়) উপযুক্ত: Markdown থেকে static HTML, দরকারমতো ছোট interactive অংশ, আর Pages Functions-এর সঙ্গে স্বাভাবিকভাবে মেলে। ভারী framework দরকার নেই — blog-এর পাতা যত হালকা, তত দ্রুত।

---

## ৬. Build ও deploy pipeline

```
Markdown post লেখা / code বদল
        │  git push
        ▼
GitHub repo ──► Cloudflare Pages নিজে থেকে build করে
        │         (মাসে 500 build free)
        ▼
Build সফল ──► নতুন version live (আগের version-এ ফিরে যাওয়া যায় এক click-এ)
Build ব্যর্থ ──► পুরনো live version-ই থেকে যায়, site ভাঙে না
```

- **Blog post publish:** `.md` file push করলেই কয়েক মিনিটে live। আলাদা CMS লাগে না; চাইলে পরে web editor যোগ করা যাবে, তবে শুরুতে file-ই যথেষ্ট এবং সবচেয়ে নির্ভরযোগ্য।
- **Vault data বদল:** deploy লাগে না — Vault UI থেকে যোগ/বদল সরাসরি D1-তে যায়, সঙ্গে সঙ্গে কার্যকর।
- **Database গঠন বদল:** `migrations/`-এ নতুন SQL file, Wrangler দিয়ে apply — হাতে database ছোঁয়ার দরকার নেই, প্রতিটা বদলের record Git-এ থাকে।
- **Preview:** প্রতিটা branch-এর জন্য আলাদা preview ঠিকানা free-তেই পাওয়া যায় — বড় বদল live করার আগে দেখে নেওয়া যায়।

---

## ৭. Backup ও export

তিন স্তরের backup, সবই free:

১. **Blog:** Git repo-ই backup। প্রতিটা post-এর পুরো history থাকে; repo clone করলেই সব ফিরে পাওয়া যায়। চাইলে দ্বিতীয় জায়গায় (আরেকটা Git host বা Drive) mirror রাখা যায়।
২. **Vault data (D1):** D1-তে point-in-time restore আছে (free plan-এও সাম্প্রতিক অবস্থায় ফিরে যাওয়া যায়)। তার ওপর সপ্তাহে একবার পুরো database-এর SQL export নিয়ে repo-র বাইরে নিরাপদ জায়গায় (যেমন Google Drive-এর private folder) রাখার ব্যবস্থা — Vault UI-তে একটা "Export" বাটন থাকবে, এক click-এ JSON/SQL download।
৩. **Config:** `wrangler.toml` আর migrations repo-তেই থাকে — নতুন Cloudflare account-এও পুরো app আবার দাঁড় করানো যাবে শুধু repo + D1 export দিয়ে। কোনো একটা সেবার কাছে বন্দি থাকা নয়।

---

## ৮. Free-tier সীমা ছাড়ালে কী হবে

বাস্তবসম্মত মূল্যায়ন — কোন সীমা আগে ছোঁয়ার সম্ভাবনা আছে:

| সীমা | ছোঁয়ার সম্ভাবনা | ছুঁলে কী হবে |
|---|---|---|
| Pages build মাসে 500 | খুব কম (দিনে 16+ push লাগবে) | ওই মাসে নতুন build আটকে যাবে, live site চলতেই থাকবে। পরের মাসে আবার চালু। |
| Functions দিনে 100k request | প্রায় নেই (Vault একজনের) | সেদিনের বাকি সময় API বন্ধ, blog ঠিক থাকবে। |
| D1 5 GB / দিনের row সীমা | নেই বললেই চলে | — |
| R2 10 GB (ছবি) | বহু বছর পর, ছবি জমলে | পুরনো ছবি optimize/সরানো, অথবা সামান্য খরচে বাড়ানো (R2-র দাম GB প্রতি মাসে ~$0.015 — 10 GB বাড়তি মানে মাসে ~15 cent)। |
| Access 50 user | নেই (user ১ জন) | — |
| Pages file 20,000 / 25 MB | Video site-এ রাখলেই শুধু | Video YouTube embed রাখলেই এই সীমা অপ্রাসঙ্গিক। |

মূল কথা: **কোনো সীমা ছুঁলেও site হঠাৎ বন্ধ হয়ে যাবে না বা বড় bill আসবে না** — free plan-এ অতিরিক্ত ব্যবহারে সেবা থামে, টাকা কাটে না। Blog-এর bandwidth unlimited বলে viral post-এও খরচ ০-ই থাকবে। ভবিষ্যতে আয় হলে custom domain (~বছরে $10) একমাত্র সম্ভাব্য খরচ, সেটাও ঐচ্ছিক।

---

## ৯. সিদ্ধান্তের সারাংশ

- **Hosting:** Cloudflare Pages (static blog + খালি vault shell), bandwidth unlimited, মাসে 500 build free।
- **Vault data:** Cloudflare D1 (5 GB free), শুধু Pages Functions API দিয়ে, static bundle-এ কখনো নয়।
- **Auth:** Cloudflare Access (free, 50 user) + API-র ভেতরে JWT যাচাই — দুই স্তরের দরজা; নিজস্ব password ব্যবস্থা নয়।
- **Blog:** Git repo-তে Markdown, push মানেই publish; video YouTube embed, ছবি প্রয়োজনে R2 (10 GB free)।
- **Repo:** একটাই private repo; secrets Pages environment variable-এ, code-এ নয়।
- **Backup:** Git history (blog) + D1 restore ও নিয়মিত export (vault) — পুরো app অন্য account-এও পুনর্গঠনযোগ্য।
- **খরচ:** ০। সীমা ছুঁলেও bill নয়, সাময়িক থামা — আর এই আকারে সীমা ছোঁয়ার বাস্তব সম্ভাবনা প্রায় নেই।
