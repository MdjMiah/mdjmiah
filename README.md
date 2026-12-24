# MdjMiah — Developer Hub

MdjMiah-এর developer hub site: public tutorial blog + সব app-এর page (privacy policyসহ) এক জায়গায়, ভবিষ্যতে login-সুরক্ষিত private Developer Record Vault। সম্পূর্ণ ০ খরচে Cloudflare Pages-এ deploy হয়। Repo private।

## Project plan

পুরো plan এই repo-তেই রাখা আছে — [`docs/plan/`](docs/plan/):

| File | বিষয় |
|---|---|
| [`docs/plan/01-architecture.md`](docs/plan/01-architecture.md) | Technical architecture — Cloudflare Pages/D1/Access, free-tier সীমা, security নিয়ম |
| [`docs/plan/02-features-data-model.md`](docs/plan/02-features-data-model.md) | Feature design, Vault data model, admin ও Muse API |
| [`docs/plan/03-content-roadmap.md`](docs/plan/03-content-roadmap.md) | Content system, publishing workflow, monetization ও roadmap |

> ⚠️ `docs/` folder repo-তে থাকলেও site-এ public serve হয় না — `_redirects` দিয়ে `/docs/*`, `/content/*` ও `/README.md` block করা আছে (Cloudflare Pages-এ 404 rewrite চলে না, তাই `/404.html`-এ 302 redirect) এবং `_headers`-এ `noindex` দেওয়া। Deploy-এর পর যাচাই করতে হবে `https://mdjmiah.pages.dev/docs/plan/01-architecture.md` খুললে plan-এর লেখা না এসে 404 page আসে কিনা।

### Phase-গুলো

- **Phase 1 — MVP (বর্তমান):** Public site — home, tutorial blog (search/filterসহ), apps তালিকা, প্রতিটা app-এর page ও privacy policy, about/contact/privacy, sitemap/robots/404। Build step ছাড়া সরাসরি HTML/CSS/JS, Cloudflare Pages-এ deploy। খরচ ০।
- **Phase 2 — Private Vault:** Login-সুরক্ষিত Developer Record Vault (`/vault/*`) — Cloudflare Access দিয়ে login, record Cloudflare D1 database-এ, Pages Functions API দিয়ে। Vault data কখনো static bundle-এ যাবে না। সঙ্গে admin panel ও Muse API (chat থেকে record update/blog draft)। বিস্তারিত plan-এর architecture ও data-model অংশে।
- **Phase 3 — Growth:** ২০–৩০ tutorial post, series page, custom domain ও AdSense সিদ্ধান্ত, newsletter, English content পরীক্ষা, প্রয়োজনে R2-তে ছবি। খরচ তখনো ০ (custom domain নিলে বছরে ~$10–15 একমাত্র সম্ভাব্য খরচ)।

## Site structure

```
index.html                  ← Home
blog/
  index.html                ← Tutorial তালিকা (search + category filter)
  <slug>.html               ← প্রতিটা tutorial post
apps/
  index.html                ← সব app-এর তালিকা
  libravault/
    index.html              ← App page
    privacy.html            ← App-এর privacy policy (Play Store URL)
about.html / contact.html / privacy.html / 404.html
assets/style.css, assets/app.js
assets/home.css, assets/home.js   ← শুধু home page-এর design ও tutorial search/filter
sitemap.xml, robots.txt, _headers, _redirects
docs/plan/                  ← Project plan (public serve হয় না)
```

## নতুন app page যোগ করা

1. `apps/<app-slug>/` folder বানান, ভেতরে `index.html` (app page) ও `privacy.html` (privacy policy) রাখুন। নমুনা হিসেবে `apps/libravault/` copy করে লেখা বদলে নিন — path-গুলো `../../assets/...` ঠিক থাকবে।
2. `apps/index.html`-এ নতুন app-এর card যোগ করুন; চাইলে home page-এর (`index.html`) apps section-এও।
3. `sitemap.xml`-এ নতুন URL দুটো যোগ করুন।
4. Push করুন — Cloudflare Pages নিজে থেকে deploy করবে। Play Store/AdMob-এ privacy URL হিসেবে দিন `https://mdjmiah.pages.dev/apps/<app-slug>/privacy.html`।

## নতুন tutorial post যোগ করা

1. `blog/<slug>.html` file বানান — বিদ্যমান যেকোনো post copy করে title, description, canonical/OG URL আর body বদলে নিন।
2. `blog/index.html`-এর grid-এ নতুন card যোগ করুন: `data-cat` (category slug: `ai-video` / `android` / `technology` / `web`) আর `data-search`-এ খোঁজার শব্দগুলো দিন, যাতে search/filter-এ পাওয়া যায়। নতুন category হলে chips-এ বাটনও যোগ করুন।
3. `sitemap.xml`-এ post-এর URL যোগ করুন।
4. Push করুন — কয়েক মিনিটে live। Video থাকলে YouTube embed ব্যবহার করুন, video file repo-তে নয়।

## Deploy

Cloudflare Pages project-এ এই repo connect করে output directory হিসেবে repo root (`/`) দিন; build command লাগবে না (static site)। প্রতিটা push-এ auto deploy।

## সতর্কতা

- Contact email হিসেবে এখন Play Console account-এর email-টাই public page-এ আছে (`contact.html` ও `apps/libravault/privacy.html`) — আলাদা support email ব্যবহার করা হবে কিনা, submit-এর আগে সিদ্ধান্ত নিতে হবে।
- কোনো password, token বা secret এই repo-তে রাখা যাবে না — Vault-এও নয়, শুধু "কোথায় আছে" সেই নির্দেশনা (plan-এর security নিয়ম)।
- Domain বদলালে সব page-এর canonical/OG URL, `sitemap.xml` আর `robots.txt`-এর ঠিকানা একসঙ্গে বদলাতে হবে।
