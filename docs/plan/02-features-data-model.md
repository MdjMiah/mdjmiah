# DevHub — Feature Design ও Data Model

> Hybrid web app: **(১) Private Developer Record Vault** + **(২) Public Tutorial Blog**।
> ০ খরচ, Cloudflare-এ deploy। এই অংশে feature design, data model, admin panel,
> UX কাঠামো আর MVP বনাম পরের ধাপ সাজানো হয়েছে।

---

## ১. মূল ধারণা ও উন্নতির প্রস্তাব

User-এর idea-র শক্তি হলো দুটো প্রয়োজন এক ছাদের নিচে: নিজের সব project-এর
record এক জায়গায়, আর tutorial blog দিয়ে সেই কাজের জ্ঞান প্রকাশ। Plan-টাকে
professional করতে তিনটি উন্নতি প্রস্তাব করা হচ্ছে:

1. **Vault শুধু record নয়, "control room"** — শুধু তথ্য রাখা নয়, কোনটা
   কবে expire হবে, কোন site down, কোন কাজ বাকি — dashboard খুললেই বোঝা যাবে।
2. **Blog আর Vault-এর সংযোগ** — প্রতিটা tutorial কোন project-এর সঙ্গে যুক্ত
   তা link করা যাবে (যেমন LibraVault deploy tutorial → LibraVault record)।
   ফলে blog post লিখতে গিয়ে record-ও হালনাগাদ থাকে, আর record দেখতে গিয়ে
   সংশ্লিষ্ট tutorial পাওয়া যায়।
3. **Muse-ও একজন "admin"** — API দিয়ে Muse record update করতে, reminder
   যোগ করতে, blog post draft বসাতে পারবে। User-কে হাতে সব লিখতে হবে না;
   chat-এ বললেই record বদলে যাবে। এটাই এই app-এর সবচেয়ে বড় সুবিধা —
   সাধারণ bookmark/list app থেকে এটা আলাদা।

**নিরাপত্তার মূল নিয়ম:** Vault সম্পূর্ণ private (login ছাড়া কোনো record
দেখা যাবে না, এমনকি project-এর নামও নয়)। Blog সম্পূর্ণ public। দুটোর
data আলাদা জায়গায় থাকবে যাতে blog-এর কোনো ভুলে private তথ্য ফাঁস না হয়।

---

## ২. Vault — Data Model (Record Schema)

### ২.১ Project (মূল record)

প্রতিটা project/website/app/channel একটা record। উদাহরণ: LibraVault,
VidSkill Studio, DeshExam, ArchiveMela, MDJBlog, CinemaStory,
Mon Chhoya Golpo, SahajPathsala, WP Wikipedia plugin।

| Field | ধরন | উদাহরণ / মন্তব্য |
|---|---|---|
| `id` | slug | `libravault` |
| `name` | text | LibraVault |
| `type` | enum | web-app / website / android-app / youtube-channel / facebook-page / plugin / tool |
| `status` | enum | live / development / paused / unpublished / suspended / archived |
| `description` | text | এক লাইনে কী এটা |
| `primary_url` | url | https://ebookmela.co.in |
| `started_at` | date | কবে শুরু |
| `owner_email` | email | কোন account-এর অধীনে |
| `tags` | list | education, books, ai-video |
| `notes` | markdown | মুক্ত নোট, সিদ্ধান্তের ইতিহাস |
| `next_action` | text | পরের কাজ এক লাইনে ("Safe mode on করা") |
| `priority` | enum | high / medium / low |
| `created_at`, `updated_at` | datetime | স্বয়ংক্রিয় |

### ২.২ Deployment (কোথায় deploy)

একটা project-এর একাধিক deployment থাকতে পারে (LibraVault: Cloudflare
Pages + Android)। তাই আলাদা table, project-এর সঙ্গে যুক্ত।

| Field | উদাহরণ |
|---|---|
| `project_id` | libravault |
| `platform` | cloudflare-pages / vercel / play-store / youtube / facebook / wordpress |
| `url` | libravault.pages.dev |
| `account_email` | কোন account-এ deploy |
| `deploy_method` | git-auto / manual-upload / github-actions |
| `version` | v1.11.5 |
| `last_deployed_at` | তারিখ |
| `status` | live / down / pending-review / rejected |
| `notes` | যেমন "output folder: web-app/" |

### ২.৩ Repository (Git)

| Field | উদাহরণ |
|---|---|
| `project_id` | libravault |
| `host` | github |
| `owner_name` | MdjMiah/LibraVault, rajan707/LibraVault |
| `visibility` | public / private |
| `default_branch` | main |
| `token_name` | কোন token দিয়ে Muse access পায় (token-এর value নয়, শুধু নাম) |
| `token_expires_at` | reminder-এর জন্য জরুরি |
| `notes` | যেমন "দুটি repo merge হবে কিনা সিদ্ধান্ত বাকি" |

**গুরুত্বপূর্ণ:** কোনো password, token value, API key কখনো Vault-এ রাখা
হবে না — শুধু "কোথায় আছে / কোন নামে আছে" সেই নির্দেশনা। Secret থাকবে
Secure Vault / GitHub Secrets-এই।

### ২.৪ Firebase / Backend Service

| Field | উদাহরণ |
|---|---|
| `project_id` | libravault |
| `service` | firebase / supabase / razorpay / google-analytics |
| `project_name` | ebookmela-91093 |
| `account_email` | কোন Google account |
| `features_used` | Auth, Firestore, GA4 |
| `status` | connected / demo-mode / not-started |
| `notes` | যেমন "Firestore rules বাকি" |

### ২.৫ Search Console / Analytics

| Field | উদাহরণ |
|---|---|
| `project_id` | libravault |
| `property` | ebookmela.co.in |
| `account_email` | কোন email-এ Search Console |
| `indexed_pages` | ১.০৩K (সর্বশেষ জানা সংখ্যা) |
| `last_checked_at` | কবে শেষ দেখা |
| `pending_actions` | "Validate Fix click বাকি" |
| `notes` | sitemap অবস্থা ইত্যাদি |

### ২.৬ Domain

| Field | উদাহরণ |
|---|---|
| `domain` | ebookmela.co.in |
| `project_id` | libravault |
| `registrar` | কোথা থেকে কেনা |
| `account_email` | registrar account |
| `expires_at` | **reminder-এর প্রধান উৎস** |
| `auto_renew` | yes/no |
| `dns_provider` | cloudflare |
| `notes` | |

### ২.৭ Monetization

| Field | উদাহরণ |
|---|---|
| `project_id` | libravault |
| `channel` | adsense / admob / youtube-partner / razorpay / affiliate |
| `account_email` | কোন account |
| `status` | earning / approved / under-review / blocked / not-applied |
| `publisher_id_note` | ID কোথায় পাওয়া যাবে (value নয়) |
| `notes` | যেমন "Safe mode ছাড়া AdSense review নয়" |

### ২.৮ Reminder / Deadline

সব ধরনের সময়সীমা এক table-এ — dashboard এখান থেকেই সতর্কতা দেখাবে।

| Field | উদাহরণ |
|---|---|
| `title` | Play Console trader status declare |
| `project_id` | libravault (বা null = সাধারণ) |
| `due_date` | 2027-02-01 |
| `kind` | domain-expiry / token-expiry / declaration / review / payment / other |
| `remind_days_before` | 30, 7, 1 |
| `status` | pending / done / snoozed |
| `notes` | |

Domain/token expiry থেকে reminder স্বয়ংক্রিয় তৈরি হবে; হাতেও যোগ করা যাবে।

### ২.৯ Account (ঐচ্ছিক, দ্বিতীয় ধাপ)

কোন email দিয়ে কী কী আছে তার উল্টো দিকের তালিকা — "miahjahanur@gmail.com-এ
কী কী আছে?" এক click-এ দেখা। আলাদা table না রেখে সব record-এর
`account_email` field থেকে স্বয়ংক্রিয়ভাবে তৈরি করা যায় (group by email)।

---

## ৩. Vault — Feature

### ৩.১ Dashboard (প্রথম পাতা)
- **সারাংশ কার্ড:** মোট project, live কয়টা, এই মাসে deadline কয়টা, down/সমস্যা কয়টা
- **আসন্ন deadline তালিকা:** ৩০ দিনের মধ্যে যা যা (domain, token, declaration)
- **মনোযোগ দরকার:** status = suspended/blocked/down, বা next_action ফাঁকা
  কিন্তু priority high — এমন project আগে
- **সম্প্রতি বদলানো** record-এর তালিকা (Muse update করলেও এখানে দেখা যাবে)

### ৩.২ Project তালিকা ও বিস্তারিত পাতা
- কার্ড/টেবিল view, type ও status অনুযায়ী filter, tag দিয়ে ছাঁকনি
- প্রতিটা project-এর পাতায় সব অংশ একসঙ্গে: deployment, repo, firebase,
  search console, domain, monetization, reminder, notes, সংশ্লিষ্ট blog post
- এক click-এ বাইরের link খোলা (site, repo, console) — "কোথায় যেন ছিল"
  খোঁজার দিন শেষ

### ৩.৩ Search ও Filter
- পুরো Vault জুড়ে search: নাম, domain, email, platform, tag — যেকোনো শব্দে
- Filter: type, status, platform, account email, monetization অবস্থা
- উদাহরণ প্রশ্নের উত্তর এক search-এ: "Cloudflare-এ কী কী আছে?",
  "কোন project-গুলো paused?", "AdSense কোথায় কোথায় blocked?"

### ৩.৪ Reminder ব্যবস্থা
- Dashboard-এ রঙিন সতর্কতা: ৩০ দিনের বেশি = সবুজ, ৭–৩০ = হলুদ, ৭-এর কম = লাল
- Domain/token expiry বদলালে reminder নিজে থেকে হালনাগাদ
- (পরে) email/Telegram-এ আগাম সতর্কবার্তা — Cloudflare free tier-এ scheduled
  কাজ দিয়ে সম্ভব কিনা technical অংশে যাচাই হবে

### ৩.৫ Health / Status Check (উন্নতির প্রস্তাব)
- প্রতিটা live URL মাঝে মাঝে স্বয়ংক্রিয়ভাবে খুলে দেখা: site up আছে কিনা,
  কতক্ষণে load হয় — down হলে dashboard-এ লাল চিহ্ন
- এটা LibraVault-এর "broken link নয়" নিয়মেরই সম্প্রসারণ: সব project-এর
  জন্য এক জায়গা থেকে নজরদারি
- MVP-তে নয়, দ্বিতীয় ধাপে — কারণ scheduled check-এর খরচ/সীমা যাচাই লাগবে

### ৩.৬ Activity Log (উন্নতির প্রস্তাব)
- কে কখন কী বদলাল (user নিজে নাকি Muse API দিয়ে) তার ইতিহাস
- ভুল update হলে আগের অবস্থা দেখে ফিরিয়ে আনা যায় — আস্থার জন্য জরুরি,
  বিশেষ করে Muse যখন নিজে record বদলাবে

---

## ৪. Blog — Feature

### ৪.১ Post কাঠামো (Markdown)
প্রতিটা post একটা Markdown file, উপরে frontmatter:

```yaml
title: "Google Flow দিয়ে Bengali talking video বানানো"
slug: google-flow-bengali-talking-video
date: 2026-12-24
category: ai-video
tags: [google-flow, veo, bengali]
series: flow-tutorial        # ঐচ্ছিক
series_order: 1
related_project: mon-chhoya-golpo   # Vault record-এর সঙ্গে link (public পাতায় শুধু নাম দেখাবে, private তথ্য নয়)
youtube_id: xxxxx            # থাকলে video embed
cover: /images/flow-cover.jpg
description: "SEO-র জন্য এক লাইন"
draft: false
language: bn                 # bn / en
```

### ৪.২ পাঠকের জন্য feature
- **Category:** AI Video, Technology Tutorial, Web Development, Android,
  YouTube Growth, Tools — user-এর কাজের ধরন অনুযায়ী
- **Tag** দিয়ে সম্পর্কিত post খোঁজা
- **Series:** ধারাবাহিক tutorial (যেমন Photopea Ep1, Ep2) — আগের/পরের
  পর্বের link স্বয়ংক্রিয়
- **Search:** client-side full-text search (static index, server লাগবে না)
- **Video embed:** YouTube/Facebook video responsive embed, lazy load
  (পাতা ভারী হবে না)
- **Code block** copy বাটনসহ, ছবিতে caption, step-by-step নম্বরযুক্ত ধাপ
- **সম্পর্কিত post** ও "আরও পড়ুন" অংশ
- বাংলা ও English দুই ভাষার post সমর্থন (ভাষা অনুযায়ী filter)

### ৪.৩ SEO ও বিতরণ
- প্রতিটা post-এ title/description/OG image, schema (Article/HowTo)
- `sitemap.xml` ও `robots.txt` স্বয়ংক্রিয়
- **RSS feed** — পাঠক subscribe করতে পারবে
- পরিষ্কার URL: `/blog/google-flow-bengali-talking-video/`
- পরে AdSense বসানোর জায়গা আগে থেকে ভেবে রাখা (layout-এ ad slot-এর
  জায়গা, এখন খালি থাকবে) — blog থেকেও আয় হতে পারে

---

## ৫. Admin Panel ও Muse API

### ৫.১ Admin panel (login-এর আড়ালে)
- **Record যোগ/বদল:** form দিয়ে project ও তার সব অংশ সম্পাদনা
- **Post লেখা:** Markdown editor, live preview, draft/publish বাটন,
  ছবি upload
- **Reminder** যোগ করা ও done চিহ্ন দেওয়া
- Dashboard-এর সব সতর্কতা এখান থেকেই পরিচালনা

### ৫.২ Muse API (এই app-এর প্রাণ)
Muse যাতে chat থেকে সরাসরি কাজ করতে পারে, তার জন্য সুরক্ষিত API:

| কাজ | উদাহরণ |
|---|---|
| Record পড়া | "LibraVault-এর domain কবে expire হবে?" |
| Record update | "VidSkill v3.8 live হলো, version বদলে দাও" |
| নতুন project যোগ | "AU cost guides project-টা record-এ তোলো" |
| Reminder যোগ | "ফেব্রুয়ারিতে trader declaration-এর reminder দাও" |
| Blog draft বসানো | tutorial লিখে draft হিসেবে জমা, user approve করলে publish |
| সারাংশ তৈরি | "এই সপ্তাহে কোন deadline আছে?" |

নিরাপত্তা: API key দিয়ে সুরক্ষিত, প্রতিটা বদল activity log-এ লেখা থাকবে,
publish-এর মতো বড় কাজ user-এর অনুমতি ছাড়া হবে না (standing rule অনুযায়ী)।

### ৫.৩ Data কোথায় থাকবে (feature দৃষ্টিকোণ থেকে)
- **Blog post:** Git repo-তে Markdown — history থাকে, Muse সরাসরি file
  লিখে push করতে পারে, publish = push
- **Vault record:** database-এ (Cloudflare D1 free tier) — কারণ এটা private,
  ঘন ঘন বদলায়, search/filter লাগে; Git-এ রাখলে private repo হলেও
  প্রতিটা বদলে commit-এর ঝামেলা
- দুটো আলাদা রাখায় blog public হলেও Vault-এর তথ্য কখনো blog build-এ
  ঢুকবে না

---

## ৬. UX / Navigation কাঠামো

```
Public (সবার জন্য)
├── /                 → Blog home (সর্বশেষ tutorial, category)
├── /blog/<slug>/     → Post পাতা
├── /category/<name>/ → Category অনুযায়ী তালিকা
├── /series/<name>/   → ধারাবাহিক tutorial
├── /search/          → Blog search
└── /about/           → MdjMiah সম্পর্কে

Private (login লাগবে)
├── /vault/           → Dashboard (deadline, সতর্কতা, সারাংশ)
├── /vault/projects/  → সব project, filter/search
├── /vault/projects/<id>/ → Project বিস্তারিত
├── /vault/reminders/ → সব deadline
├── /vault/accounts/  → Email অনুযায়ী সবকিছু
└── /admin/           → Post লেখা, record সম্পাদনা
```

- Public আর private অংশের চেহারা আলাদা রাখা হবে যাতে ভুল করে private
  পাতা share না হয়ে যায়; private পাতায় সবসময় "Private" চিহ্ন
- Mobile-first design — ফোন থেকে record দেখা ও deadline যাচাই সবচেয়ে
  বেশি হবে
- বাংলা UI (user-এর ভাষা), blog post বাংলা/English দুটোই

---

## ৭. MVP বনাম পরের ধাপ

### MVP (প্রথম সংস্করণ — এটাই আগে)
1. Login-সুরক্ষিত Vault: project record (সব sub-table-সহ), তালিকা,
   বিস্তারিত পাতা, search/filter
2. Dashboard: সারাংশ + আসন্ন deadline
3. Reminder: হাতে যোগ + domain/token expiry থেকে স্বয়ংক্রিয়
4. Blog: Markdown post, category/tag, video embed, SEO, sitemap, RSS
5. Admin: record form + post editor (draft/publish)
6. Muse API: record পড়া/update, reminder, blog draft
7. User-এর আসল project-গুলো দিয়ে প্রাথমিক data ভরা (LibraVault,
   VidSkill, DeshExam, ArchiveMela, CinemaStory, Mon Chhoya Golpo,
   MDJBlog, SahajPathsala, WP Wikipedia ইত্যাদি)

### দ্বিতীয় ধাপ
- Health check (site up/down নজরদারি)
- Activity log ও undo
- Email অনুযায়ী account view
- Series পাতা, সম্পর্কিত post-এর উন্নত সুপারিশ
- Deadline-এর email/Telegram সতর্কবার্তা

### পরে (যখন দরকার)
- Blog-এ AdSense, newsletter signup
- খরচ/আয়ের হিসাব (কোন project থেকে কত আয়, domain খরচ)
- Analytics একীকরণ (Search Console/YouTube সংখ্যা স্বয়ংক্রিয় টানা)
- Custom domain

---

## ৮. ঝুঁকি ও সতর্কতা (feature স্তরে)

- **Private তথ্য ফাঁস** সবচেয়ে বড় ঝুঁকি: Vault-এর কোনো data যেন blog-এর
  build, sitemap বা search index-এ না যায় — দুটো সম্পূর্ণ আলাদা পথে
  পরিবেশিত হবে, publish-এর আগে যাচাই বাধ্যতামূলক
- **Secret রাখা নয়:** password/token value Vault-এ কখনো নয়, শুধু নির্দেশনা
- **Data backup:** database-এর নিয়মিত export Git-এ (private repo) —
  Cloudflare account-এ সমস্যা হলেও record হারাবে না
- **একজন user-এর app:** বহু-user, comment, registration — এসব বানানো
  হবে না; সরল রাখলেই ০ খরচ ও রক্ষণাবেক্ষণ সহজ থাকবে
