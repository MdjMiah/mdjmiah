# DevHub — Content, Growth ও Roadmap Plan

> এই অংশে hybrid web app-এর public Tutorial Blog-এর content system, publishing workflow, monetization পথ, growth কৌশল এবং ধাপে ধাপে roadmap দেওয়া হলো। Private Developer Record Vault-এর architecture অন্য অংশে থাকবে; এখানে শুধু দুই অংশের নিরাপদ সীমানা ও content দিকটা ধরা হয়েছে।
>
> মূল সিদ্ধান্ত: **blog post = Markdown file Git repo-তে, video = YouTube embed, ছবি = optimized WebP, deploy = Cloudflare Pages।** খরচ সব phase-এ ০ রাখা হয়েছে; domain কেনা ঐচ্ছিক ও user-এর আলাদা সিদ্ধান্ত।

---

## ১. Content System

### ১.১ Markdown post format

প্রতিটা post একটা `.md` file, repo-তে `content/posts/<category>/<slug>.md` পথে থাকবে। File-এর মাথায় frontmatter (YAML) থাকবে — এটাই post-এর সব metadata, আলাদা database লাগবে না।

```yaml
---
title: "Google Flow দিয়ে বাংলা ভিডিও বানানো — সম্পূর্ণ গাইড"
slug: "google-flow-bangla-video-guide"
description: "Google Flow-তে বাংলা dialogueসহ ভিডিও বানানোর ধাপে ধাপে পদ্ধতি, prompt লেখার নিয়ম ও সাধারণ ভুল।"
date: 2026-12-24
updated: 2026-12-24
category: ai-video
tags: [google-flow, veo, bangla-tutorial, ai-video-generation]
series: "ai-video-masterclass"
seriesOrder: 3
lang: bn
video:
  youtubeId: "VIDEO_ID"
  duration: "12:45"
cover: "/images/posts/google-flow-bangla-video-guide/cover.webp"
coverAlt: "Google Flow interface-এ বাংলা prompt লেখা হচ্ছে"
draft: false
featured: false
---
```

Frontmatter-এর নিয়ম:

- **title** — পাঠকের ভাষায়, keyword সামনে রেখে; clickbait নয়, যা শেখানো হবে ঠিক তাই। বাংলা title-এর ভেতরে tool-এর English নাম স্বাভাবিকভাবে থাকবে (Google Flow, remove.bg ইত্যাদি)।
- **slug** — সবসময় English ছোট হাতের অক্ষর ও hyphen; একবার publish হলে slug বদলানো যাবে না (বদলালে পুরনো link ভাঙবে; বদলাতেই হলে redirect বসাতে হবে)। বাংলা slug SEO-তে কাজ করলেও share ও typing-এ ঝামেলা করে, তাই English slug-ই standard।
- **description** — ১৪০–১৬০ অক্ষরের মধ্যে, search result-এ দেখানোর জন্য; প্রতিটা post-এ আলাদা, copy-paste নয়।
- **date / updated** — publish তারিখ ও শেষ হালনাগাদের তারিখ। Tutorial পুরনো হলে `updated` বদলে post-এর মাথায় "সর্বশেষ হালনাগাদ" দেখানো হবে — এটা পাঠকের আস্থা ও Google-এর freshness দুটোতেই কাজ করে।
- **draft** — `true` থাকলে post build-এ আসবে না, live হবে না। Approval gate-এর মূল চাবি এটাই (নিচে workflow দেখুন)।
- **video** — YouTube ID ও duration; post-এর মাথায় embed বসবে, আর VideoObject schema তৈরি হবে এখান থেকেই।

Post-এর body-র কাঠামো (প্রতিটা tutorial-এ একই ছাঁচ, যাতে পাঠক অভ্যস্ত হয়ে যায়):

1. **শুরুতেই ফলাফল** — এই tutorial শেষে কী বানাতে/করতে পারবেন, ২–৩ লাইনে।
2. **যা যা লাগবে** — account, tool, file-এর তালিকা।
3. **ধাপে ধাপে পদ্ধতি** — numbered heading (`## ধাপ ১: ...`), প্রতিটা ধাপে screenshot বা ছোট clip-এর উল্লেখ, কোথায় click করতে হবে স্পষ্ট করে।
4. **সাধারণ ভুল ও সমাধান** — আসল অভিজ্ঞতা থেকে; এটাই post-কে অন্য copy করা tutorial থেকে আলাদা করে।
5. **শেষ কথা + পরের ধাপ** — series-এর পরের post-এর link, related tutorial।

প্রতিটা core ধারণায় পরিচিত দৈনন্দিন উদাহরণ দেওয়ার নিয়ম (user-এর standing teaching rule) blog post-এও প্রযোজ্য — শুধু symbol বা menu-র নাম নয়, কেন করছি সেটা উদাহরণ দিয়ে বোঝানো।

### ১.২ Category taxonomy

Category কম ও স্থির রাখতে হবে — বেশি category মানেই পাতলা পাতা, SEO-তে ক্ষতি। User-এর বর্তমান content line অনুযায়ী প্রস্তাবিত ৬টি category:

| Category slug | নাম | কী থাকবে |
|---|---|---|
| `ai-video` | AI Video | Google Flow/Veo, Kling, Runway, AI avatar, podcast video, prompt guide |
| `technology` | Technology Tutorial | remove.bg, Photopea, screen recording, computer সমস্যা, hidden feature |
| `online-income` | Online Income | AdSense, AdMob, YouTube monetization, app publish guide |
| `web-development` | Web & App Development | Cloudflare deploy, Firebase, GitHub, WordPress, Android build |
| `education` | শিক্ষা | DeshExam ধাঁচের পাঠ, exam guide, বিজ্ঞান ব্যাখ্যা |
| `tools-review` | Tools Review | AI tool তুলনা, free বনাম paid, কোনটা কার জন্য |

নিয়ম: একটা post-এর **একটাই category**, বাকি বিষয় tags দিয়ে ধরতে হবে। নতুন category খুলতে হলে অন্তত ৫টা post-এর পরিকল্পনা থাকতে হবে — নইলে tag-ই যথেষ্ট। Category page-এ শুধু post-এর তালিকা নয়, উপরে ২–৩ লাইনের পরিচিতি লেখা থাকবে, যাতে page-টা নিজেও search-এ দাঁড়াতে পারে।

Tags: English slug, সর্বোচ্চ ৫টা প্রতি post-এ। Tag page index করা হবে শুধু যেসব tag-এ অন্তত ৩টা post আছে; বাকিগুলো `noindex` — নইলে শত শত পাতলা tag page site-এর মান কমিয়ে দেয়।

### ১.৩ Tutorial series

Series হলো এই blog-এর সবচেয়ে শক্তিশালী কাঠামো — একটা বিষয়ের ধারাবাহিক পাঠ, যেখানে পাঠক একটা শেষ করে পরেরটায় যায়।

- প্রতিটা series-এর নিজের landing page: `/series/<series-slug>/` — সব পর্বের তালিকা ক্রম অনুযায়ী, কার জন্য, শেষে কী শিখবেন।
- Post-এর মাথায় ও পায়ে series navigation: "পর্ব ৩ / মোট ৮ — আগের পর্ব | পরের পর্ব"।
- Series page-এ Course/ItemList schema; post-এ breadcrumb-এ series-এর নাম।

প্রথম দিকের সম্ভাব্য series (user-এর তৈরি কাজ থেকে সরাসরি আসে):

1. **AI Video Masterclass** — Flow/Veo দিয়ে বাংলা ভিডিও, prompt, voice, edit, publish।
2. **Screen Recording Tutorial বানানো** — record, edit, voiceover, thumbnail, upload।
3. **নিজের Web App বানানো ও Deploy** — GitHub, Cloudflare Pages, Firebase, domain।
4. **Play Store-এ App Publish** — build, keystore, listing, review, AdMob (LibraVault Android অভিজ্ঞতা থেকে)।

### ১.৪ Video embed নিয়ম

- Video কখনোই site-এর ভেতরে host করা হবে না — সবসময় **YouTube embed**। এতে hosting খরচ ০, bandwidth চাপ নেই, আর blog থেকে YouTube channel-এও view যাবে।
- Embed হবে **lite facade** পদ্ধতিতে: প্রথমে শুধু thumbnail ছবি ও play বাটন দেখাবে, click করলেই আসল YouTube player load হবে। এতে page দ্রুত খোলে (Core Web Vitals ভালো থাকে), আর visitor click না করলে YouTube-এর cookie-ও বসে না।
- Embed domain হবে `youtube-nocookie.com`।
- প্রতিটা video post-এ লেখা tutorial-ও পুরোটা থাকবে — শুধু video বসিয়ে দুই লাইন লেখা post চলবে না। কারণ: Google লেখা পড়ে rank করে, আর যারা video দেখতে চায় না বা data বাঁচাতে চায় তারাও পাঠক। এটা AdSense-এর "মূল্যবান content" শর্তের জন্যও জরুরি।
- Video-র নিচে timestamp তালিকা (কোন মিনিটে কোন ধাপ) — পাঠকের সুবিধা ও search-এ key moment দেখানোর সুযোগ।

### ১.৫ ছবি optimization

- সব ছবি **WebP** format-এ, cover ছবি সর্বোচ্চ 1200×630 (social share-এর মাপ), post-এর ভেতরের screenshot সর্বোচ্চ 1280px চওড়া।
- প্রতিটা ছবি **150 KB-এর নিচে** রাখার লক্ষ্য; screenshot-এ quality 80 যথেষ্ট।
- ছবির file name অর্থবহ হবে: `flow-prompt-box.webp`, `IMG_2026.webp` নয়।
- প্রতিটা ছবিতে বাধ্যতামূলক `alt` লেখা — বাংলায়, ছবিতে কী দেখা যাচ্ছে তা বলে। Alt ছাড়া post publish হবে না (checklist-এ থাকবে)।
- ছবি repo-তেই থাকবে (`public/images/posts/<slug>/`) — Markdown post-এর মতোই ছোট; ১,০০০ post-এর ছবিও free tier-এর সীমায় সমস্যা করবে না, কারণ visitor শুধু খোলা পাতার ছবিই download করে। তবে repo অস্বাভাবিক বড় হয়ে গেলে (কয়েক GB) Phase 3-তে ছবি Cloudflare R2 free tier-এ সরানোর পথ রাখা আছে।
- Screenshot-এ **কখনোই** নিজের email, token, password, account ID দেখা যাবে না — publish-এর আগে প্রতিটা screenshot চোখে যাচাই বাধ্যতামূলক। এটা private vault-এর তথ্য public blog-এ ফাঁস হওয়ার সবচেয়ে সম্ভাব্য পথ।

### ১.৬ Bengali + English SEO

- **ভাষা কৌশল:** মূল content বাংলায় (user-এর দর্শক West Bengal ও Bangladesh-এর Bengali-medium), কিন্তু title ও heading-এ tool-এর English নাম ও মূল keyword থাকবে, কারণ মানুষ search করে মিশ্র ভাষায় — যেমন "google flow diye video banano" বা "remove bg kivabe kore"। Post-এর ভেতরে এক জায়গায় স্বাভাবিকভাবে Roman Bengali রূপটা উল্লেখ করা যেতে পারে, কিন্তু keyword stuffing নয়।
- প্রতিটা post-এ: unique title tag, meta description, canonical URL, Open Graph ও Twitter card (cover ছবিসহ), Article/BlogPosting schema, video থাকলে VideoObject, ধাপ থাকলে HowTo schema, breadcrumb schema।
- **URL কাঠামো:** `/blog/<slug>/` — তারিখ URL-এ নয়, category-ও নয়; slug স্থির থাকলে ভবিষ্যতে category বদলালেও link ভাঙবে না।
- Sitemap auto-generate হবে build-এর সময়; শুধু published post, category ও series page থাকবে — draft, tag-এর পাতলা page, আর private vault-এর কোনো URL কখনোই sitemap-এ নয়।
- `robots.txt`-এ private অংশের পথ `Disallow` থাকবে, তবে মনে রাখতে হবে robots.txt নিরাপত্তা নয় — আসল সুরক্ষা login gate-ই (architecture অংশে বিস্তারিত)।
- Page speed: static HTML, lite video embed, WebP ছবি, system font বা subset করা Bengali webfont (Noto Sans Bengali subset) — লক্ষ্য mobile-এ LCP ২.৫ সেকেন্ডের নিচে।
- Hindi/Spanish/Arabic content line user-এর আছে, কিন্তু এই blog-এ প্রথমে শুধু বাংলা; অন্য ভাষা Phase 3-এর বিবেচনা, তাও আলাদা সিদ্ধান্তে — শুরুতে ভাষা ছড়ালে কোনোটাই শক্ত হবে না।

### ১.৭ Internal linking

- প্রতিটা post-এ অন্তত **২–৩টা internal link**: series-এর আগের/পরের পর্ব, একই category-র related post, আর যেখানে প্রাসঙ্গিক সেখানে মূল guide-এর দিকে।
- Post-এর শেষে "আরও পড়ুন" অংশ auto-suggest করবে একই category ও tag মিলিয়ে, কিন্তু final বাছাই draft তৈরির সময়ই ঠিক করা ভালো।
- Category ও series page থেকে প্রতিটা post-এ link; homepage থেকে featured ও সাম্প্রতিক post-এ link — কোনো post যেন orphan (কোথাও থেকে link নেই) না থাকে।
- Anchor text অর্থবহ হবে ("Google Flow prompt guide"), "এখানে click করুন" নয়।
- বাইরের link (tool-এর official site) নতুন tab-এ, `rel="noopener"`; affiliate link থাকলে `rel="sponsored"` ও পাঠককে জানানো বাধ্যতামূলক।

---

## ২. Publishing Workflow

### ২.১ মূল নীতি

User-এর standing rule অনুযায়ী: **publish সবসময় user-এর সিদ্ধান্ত, আর live হওয়ার আগে সব check শেষ করে report দিতে হবে।** Blog-এর ক্ষেত্রেও একই নিয়ম — Muse draft বানাবে, user approve করবেন, তবেই publish।

### ২.২ ধাপে ধাপে workflow

1. **Topic বাছাই** — user topic দেবেন, অথবা Muse প্রস্তাব দেবে (search demand, series-এর ফাঁক, তৈরি video থেকে আসা topic)। একবারে একটা post, batch-এ অনেকগুলো নয়।
2. **Draft তৈরি** — Muse Markdown draft লিখবে `draft: true` অবস্থায়, cover ও screenshotসহ। Draft repo-তে থাকলেও live site-এ দেখা যাবে না।
3. **Preview** — Cloudflare Pages-এর preview deployment link-এ user আসল page-টা দেখতে পাবেন (mobile ও desktop দুটোতেই), live না করেই।
4. **Checklist যাচাই** — publish-এর আগে নিচের তালিকা প্রতিবার:
   - Title, description, slug ঠিক আছে কিনা
   - সব ছবিতে alt লেখা আছে, কোনো ছবিতে private তথ্য (email/token/account ID) দেখা যাচ্ছে না
   - Video embed চলছে, timestamp ঠিক
   - Internal link গুলো ভাঙা নয়, related post বসানো
   - বানান ও ভাষা — স্বাভাবিক চলিত বাংলা, অতিরিক্ত শুদ্ধীকরণ নয়
   - তথ্য যাচাই — tool-এর দাম, সীমা, ধাপ বর্তমানে সঠিক কিনা (ভুল তথ্য tutorial-এর সবচেয়ে বড় ক্ষতি)
5. **User approval** — user "publish করো" বললেই `draft: false` করে main branch-এ push; Cloudflare Pages auto-deploy করবে।
6. **Publish report** — user-এর format অনুযায়ী ✅ তালিকা: কোন post live হলো, live URL, sitemap-এ যোগ হয়েছে কিনা যাচাই করে।
7. **Publish-এর পর** — Search Console-এ URL inspection দিয়ে indexing request (প্রতিটা নতুন post-এ), social share post তৈরি (নিচে growth অংশে)।

### ২.৩ Screen recording থেকে tutorial pipeline

User-এর standing rule: browser/research কাজ screen-record করে রাখা হয় যাতে পরে technology tutorial বানানো যায়। এই blog সেই pipeline-এর শেষ ধাপ হবে:

```
Screen recording → Video edit (zoom, callout, voiceover) → YouTube upload
        ↓                                                      ↓
  ধাপের screenshot ও note                              Blog post draft (একই ধাপ লেখায়)
        └──────────────→ Muse draft → user approve → publish ←┘
```

- Recording-এর সময় নেওয়া step note ও screenshot সরাসরি blog post-এর ধাপে পরিণত হবে — একই কাজ দুবার করতে হবে না।
- Video আর blog post একই দিনে বা কাছাকাছি সময়ে publish হলে দুটোই দুটোকে traffic দেয়: YouTube description-এ blog link, blog post-এ video embed।
- ইতিমধ্যে তৈরি কিন্তু unpublished tutorial (remove.bg, Photopea) এই blog-এর প্রথম post হওয়ার সবচেয়ে ভালো প্রার্থী — video ready, শুধু লেখা সাজানো বাকি। তবে publish-এর সিদ্ধান্ত user-এরই, আগের মতোই।

### ২.৪ Content calendar (হালকা)

কঠোর calendar নয়, টেকসই ছন্দ: **সপ্তাহে ১–২টা post** যথেষ্ট, যদি প্রতিটা সত্যিকারের কাজের হয়। মাসে অন্তত একটা series পর্ব এগিয়ে নেওয়া, আর পুরনো জনপ্রিয় post হালনাগাদ করা নতুন post-এর মতোই মূল্যবান। পরিমাণের জন্য মান কমানো যাবে না — AdSense ও Google দুটোই এখন পাতলা, তাড়াহুড়ো করা content-কে শাস্তি দেয়।

---

## ৩. Monetization পথ

### ৩.১ বাস্তব অবস্থা

User-এর ইতিমধ্যে AdSense ও AdMob account আছে, MDJBlog monetized। কিন্তু মনে রাখতে হবে: ebookmela.co.in-এ AdSense একবার copyrighted-content distribution-এর কারণে blocked হয়েছিল। তাই এই নতুন blog-এর ক্ষেত্রে শুরু থেকেই **সম্পূর্ণ original content** — নিজের লেখা, নিজের screenshot, নিজের video — কোনো copy করা লেখা বা অন্যের ছবি নয়। এই blog-এর বিষয় (নিজের tutorial) স্বভাবতই original, তাই ঝুঁকি কম, তবে নিয়মটা কঠোরভাবে মানতে হবে যাতে account-এর আর কোনো ক্ষতি না হয়।

### ৩.২ AdSense আবেদনের শর্ত ও সময়

নতুন site-এ AdSense বসাতে হলে Google site-টা আলাদাভাবে review করে। আবেদনের আগে যা থাকতে হবে:

- **নিজের domain** — `pages.dev` subdomain-এ AdSense অনুমোদন পাওয়া যায় না বললেই চলে; AdSense-এর জন্য custom domain প্রায় বাধ্যতামূলক। এটাই পুরো পরিকল্পনার একমাত্র সম্ভাব্য খরচ (বছরে প্রায় $10–15), এবং সেটা user-এর আলাদা সিদ্ধান্ত — domain ছাড়াও blog চলবে, শুধু AdSense হবে না।
- অন্তত **১৫–২৫টা মানসম্মত, পূর্ণাঙ্গ post** live থাকা।
- বাধ্যতামূলক page: About, Contact, Privacy Policy, Terms/Disclaimer।
- Site-এর navigation পরিষ্কার, কোনো ভাঙা link বা "coming soon" পাতা নয়।
- Traffic কিছুটা আসা শুরু করেছে এমন অবস্থা — একদম শূন্য visitor-এ আবেদন করে reject খাওয়ার চেয়ে ২–৩ মাস content জমিয়ে আবেদন করা ভালো।

**সুপারিশ করা সময়:** Phase 2-এর শেষে, যখন ২০+ post live, Search Console-এ indexing হচ্ছে, আর domain নেওয়ার সিদ্ধান্ত হলে তখন আবেদন। তাড়াহুড়ো করে reject খেলে আবার আবেদনে অপেক্ষা করতে হয়, তাই একবারে ঠিকভাবে আবেদন করাই বুদ্ধিমানের কাজ।

### ৩.৩ AdSense ছাড়া আয়ের পথ (আগে থেকেই চালু করা যায়)

- **YouTube traffic** — blog থেকে video-তে view, video থেকে blog-এ পাঠক; MDJBlog ইতিমধ্যে monetized বলে এটা তাৎক্ষণিক লাভ।
- **Affiliate link** — যেসব tool নিজে ব্যবহার করেন (hosting, AI tool), সেগুলোর affiliate program থাকলে tutorial-এর ভেতরে সৎভাবে উল্লেখ; `rel="sponsored"` ও disclosure বাধ্যতামূলক। জোর করে বিক্রির লেখা নয়।
- **নিজের product-এর দিকে পথ** — VidSkill Studio, DeshExam, ভবিষ্যতের course বা ebook; blog হবে এগুলোর বিশ্বাসযোগ্য প্রবেশদ্বার।
- পরে traffic বাড়লে: sponsored review (সৎ মতামতের শর্তে), নিজের digital product।

### ৩.৪ যা কখনো করা হবে না

- Copy করা বা AI দিয়ে গণহারে বানানো পাতলা post দিয়ে site ভরানো (scaled content abuse — Google-এর শাস্তি ও AdSense reject দুটোই আসবে)।
- Private vault-এর কোনো তথ্য, screenshot বা record public post-এ আনা।
- AdSense account ঝুঁকিতে ফেলে এমন content (copyrighted download, misleading দাবি)।

---

## ৪. Growth

### ৪.১ Search Console ও indexing

- Site live হওয়ার প্রথম দিনেই Google Search Console-এ property যোগ (domain হলে domain property, নইলে URL-prefix), sitemap submit।
- প্রতিটা নতুন post publish-এর পর URL inspection → indexing request।
- সাপ্তাহিক একবার দেখা: কোন query থেকে impression আসছে, কোন post-এ click হচ্ছে না (title/description ঠিক করা), coverage error আছে কিনা।
- Bing Webmaster Tools-এও sitemap দেওয়া — খরচ ০, বাড়তি traffic-এর সুযোগ। IndexNow ব্যবহার করা যেতে পারে, তবে user-এর আগের সিদ্ধান্ত অনুযায়ী সেটা তার মতামতের পরেই।
- **সৎ প্রত্যাশা:** sitemap দিলেই সব page index হবে এমন নিশ্চয়তা নেই — indexing Google-এর সিদ্ধান্ত, ধীরে বাড়ে। LibraVault-এর অভিজ্ঞতাই প্রমাণ। Blog-এর ক্ষেত্রে post সংখ্যা কম ও মান ভালো বলে indexing তুলনামূলক দ্রুত হওয়ার কথা, তবু প্রতিশ্রুতি দেওয়া যাবে না।

### ৪.২ Social share

- প্রতিটা post publish-এর সঙ্গে share kit তৈরি হবে: Facebook caption (প্রথম লাইনে দুই পক্ষের প্রশ্ন — user-এর comment-engagement নিয়ম অনুযায়ী), YouTube community/description link, প্রয়োজনে Shorts/Reel-এর hook লাইন।
- Share করা হবে user-এর নিজের page/channel থেকে, তার অনুমোদনেই — Muse নিজে থেকে post করবে না (standing boundary)।
- Post-এর cover ছবি এমনভাবে বানানো হবে যাতে Facebook/WhatsApp share-এ বড় ও পরিষ্কার দেখায় (1200×630, বড় লেখা, নিরাপদ zone মেনে) — thumbnail-এর professional মান এখানেও প্রযোজ্য।

### ৪.৩ পাঠক ধরে রাখা

- Series navigation ও related post — একবার আসা পাঠককে দ্বিতীয় post-এ নেওয়াই সবচেয়ে সস্তা growth।
- RSS feed auto-generate (খরচ ০)।
- Email newsletter Phase 3-তে বিবেচনা — free tier সেবা (যেমন Buttondown/Beehiiv free) দিয়ে, তাও পাঠক সংখ্যা দাঁড়ালে।
- Comment ব্যবস্থা শুরুতে নয় — spam ও moderation-এর বোঝা; বদলে post-এর শেষে YouTube video-তে comment করার আহ্বান। পরে দরকার হলে Giscus (GitHub Discussions ভিত্তিক, free) যোগ করা যায়।

### ৪.৪ মাপকাঠি (কী দেখে বুঝব এগোচ্ছে)

- Search Console: indexed page সংখ্যা, মোট click ও impression-এর ধারা।
- Cloudflare Web Analytics (free, cookie ছাড়া): visitor, কোন post বেশি পড়া হচ্ছে, কোথা থেকে আসছে।
- YouTube: blog থেকে আসা view (description link-এ UTM ব্যবহার করে আলাদা করে দেখা)।
- মাসে একবার ছোট report: কোন post কাজ করছে, কোনটা হালনাগাদ দরকার, পরের মাসের topic প্রস্তাব।

---

## ৫. Roadmap — Phase 1 থেকে Phase 3

### Phase 1 — MVP (ভিত্তি)

লক্ষ্য: blog live, প্রথম post publish, vault-এর সঙ্গে নিরাপদ সীমানা প্রমাণিত।

- Repo তৈরি, Cloudflare Pages deploy (`pages.dev` ঠিকানায়), auto-deploy চালু।
- Blog কাঠামো: homepage, category page, series page, post page, About/Contact/Privacy page।
- Markdown pipeline: frontmatter schema, draft ব্যবস্থা, sitemap, RSS, schema markup, lite YouTube embed।
- Private vault-এর login gate চালু ও যাচাই — login ছাড়া vault-এর কোনো তথ্য কোনোভাবেই দেখা যাবে না, এটা live test করে প্রমাণ করতে হবে।
- প্রথম **৫টা post** publish — তৈরি tutorial (remove.bg, Photopea) ও সবচেয়ে চাহিদার AI video topic দিয়ে শুরু।
- Search Console ও Cloudflare Web Analytics যোগ।
- **খরচ: ০।** Domain নয়, paid tool নয়।

Phase 1 শেষের শর্ত: ৫টা post live, indexing শুরু, vault gate যাচাই সম্পন্ন, publish workflow একবার পুরোপুরি ঘুরে এসেছে (draft → preview → approve → live → ✅ report)।

### Phase 2 — Content ও বিশ্বাসযোগ্যতা

লক্ষ্য: নিয়মিত publish-এর ছন্দ, series দাঁড় করানো, monetization-এর যোগ্যতা অর্জন।

- সপ্তাহে ১–২ post করে মোট **২০–৩০টা post**, অন্তত ২টা series চলমান।
- Screen recording pipeline থেকে নিয়মিত tutorial আসা শুরু।
- Social share kit প্রতিটা post-এর সঙ্গে; YouTube description-এ blog link-এর অভ্যাস।
- পুরনো post হালনাগাদের ছন্দ শুরু (`updated` তারিখসহ)।
- Affiliate link যেখানে সৎভাবে প্রাসঙ্গিক সেখানে যোগ।
- **Domain সিদ্ধান্তের মুহূর্ত:** AdSense চাইলে এই phase-এর শেষে domain কেনা (বছরে ~$10–15 — একমাত্র খরচ, user-এর সিদ্ধান্ত) ও AdSense আবেদন। Domain না নিলে blog `pages.dev`-এই চলবে, খরচ ০-ই থাকবে, শুধু AdSense হবে না।
- **খরচ: ০** (domain নিলে শুধু সেটুকুই)।

Phase 2 শেষের শর্ত: Search Console-এ নিয়মিত click আসছে, series থেকে পাঠক পরের পর্বে যাচ্ছে, AdSense আবেদনের যোগ্যতা তৈরি (domain সিদ্ধান্তসহ)।

### Phase 3 — সম্প্রসারণ (traffic প্রমাণিত হলে)

লক্ষ্য: প্রমাণিত পাঠকভিত্তির ওপর বাড়তি সুবিধা — আগে নয়।

- Newsletter (free tier) ও/বা Giscus comment, পাঠক চাইলে।
- ছবির পরিমাণ বড় হলে Cloudflare R2 free tier-এ স্থানান্তর।
- English সংস্করণের পরীক্ষা — শুধু সেরা ৫–১০টা post অনুবাদ করে, আলাদা `/en/` পথে; সাড়া দেখে সিদ্ধান্ত। Hindi/Spanish/Arabic আরও পরের বিবেচনা।
- নিজের product/course-এর landing page blog-এর ভেতরে।
- Vault-এর বাড়তি সুবিধা (search, reminder, export) — architecture অংশ অনুযায়ী।
- **খরচ: ০ রাখা সম্ভব**, যতক্ষণ free tier-এর মধ্যে থাকা যায়; কোনো paid সেবা নেওয়ার আগে user-এর স্পষ্ট সিদ্ধান্ত লাগবে।

Phase 3-তে যাওয়ার শর্ত: মাসে নিয়মিত অর্থবহ traffic ও পাঠকের সাড়া — নইলে Phase 2-তেই content গভীর করা ভালো, feature বাড়ানো নয়।

---

## ৬. ঝুঁকি ও সতর্কতা

### ৬.১ Private data leak (সবচেয়ে বড় ঝুঁকি)

Blog public, vault private — দুটো একই app-এ থাকায় ফাঁসের পথগুলো বন্ধ রাখতেই হবে:

- Vault-এর তথ্য কখনোই Markdown file বা public repo-তে নয়; blog-এর repo public হলেও vault data থাকবে login-এর আড়ালে database-এ। Repo private রাখলে আরও নিরাপদ, তবে blog content public হওয়ায় repo public রাখার সুবিধা (স্বচ্ছতা) বনাম ঝুঁকি user-এর সিদ্ধান্ত — সুপারিশ: **repo private**, কারণ ভুল করে কোনো record commit হয়ে গেলে public repo-তে তা সঙ্গে সঙ্গে সবার সামনে যাবে।
- Screenshot-এ email/token/account ID — publish checklist-এ বাধ্যতামূলক যাচাই (উপরে ২.২)।
- Sitemap, RSS, search index, social share preview — কোথাও vault-এর URL বা তথ্য যাবে না; build-এর সময় আলাদা করে যাচাই।
- Preview deployment link-ও সাবধানে: draft preview-তে vault data থাকবে না, শুধু blog draft।
- কোনো post-এ নিজের project-এর record থেকে উদাহরণ দিলে (যেমন "আমি যেভাবে deploy করেছি") account email বা ID বাদ দিয়ে শুধু পদ্ধতিটা বলা হবে।

### ৬.২ Free-tier সীমা

- **Cloudflare Pages free:** মাসে ৫০০ build, প্রতি site-এ file সংখ্যা ও আকারের সীমা আছে — সপ্তাহে কয়েকটা post-এর জন্য যথেষ্টর বেশি। Build সীমা বাঁচাতে draft push-এ অপ্রয়োজনীয় build এড়ানো।
- **D1/KV free (vault-এর জন্য):** record-এর পরিমাণ ছোট বলে সীমায় আঘাতের সম্ভাবনা প্রায় নেই; তবু architecture অংশে সীমা যাচাই করে রাখতে হবে।
- **YouTube embed:** সীমা নেই বললেই চলে; video-র মালিকানা ও monetization YouTube-এর নিয়মেই চলবে।
- **GitHub repo আকার:** ছবি জমতে জমতে repo বড় হলে clone ধীর হবে — WebP ও আকারের নিয়ম মানলে বহু বছর সমস্যা নয়; প্রয়োজনে R2 পথ Phase 3-তে রাখা আছে।
- Free tier-এর শর্ত বদলাতে পারে — বছরে একবার যাচাই করে নেওয়া ভালো অভ্যাস। কোনো সেবা paid হয়ে গেলে বিকল্পে সরে যাওয়ার পথ (static Markdown বলে site যেকোনো static host-এ সরানো সহজ) সবসময় খোলা থাকবে — এটাই Markdown বেছে নেওয়ার বড় সুবিধা।

### ৬.৩ Content ঝুঁকি

- **ভুল বা পুরনো তথ্য:** tool-এর interface ও দাম বদলায়; `updated` তারিখ ও হালনাগাদের ছন্দ ছাড়া tutorial বিশ্বাস হারায়।
- **Copyright:** অন্যের লেখা, ছবি বা video clip post-এ নয়; screenshot নিজের screen থেকে, উদাহরণ নিজের কাজ থেকে।
- **AdSense account সুরক্ষা:** আগের block-এর ইতিহাস মাথায় রেখে এই blog সম্পূর্ণ original রাখা; সন্দেহজনক কোনো content নয়।
- **অতিরিক্ত প্রতিশ্রুতি:** traffic বা আয়ের নিশ্চয়তা দেওয়া যাবে না — growth ধীরে আসে, বিশেষ করে নতুন domain-এ। পরিকল্পনা টেকসই ছন্দের ওপর, হঠাৎ viral হওয়ার আশায় নয়।

### ৬.৪ সময়ের ঝুঁকি

সবচেয়ে বাস্তব ঝুঁকি হলো শুরু করে থেমে যাওয়া। তাই Phase 1 ছোট রাখা হয়েছে — ৫টা post live হলেই সাফল্য। সপ্তাহে একটা post-এর ছন্দও বছরে ৫০টা post; সেটাই একটা শক্ত blog-এর ভিত্তি। Muse draft ও checklist-এর ভার নেবে, user-এর কাজ শুধু topic বাছাই, preview দেখা ও approval — যাতে ছন্দটা টিকে থাকে।

---

## ৭. সিদ্ধান্ত যা user-এর কাছ থেকে লাগবে

1. Blog-এর নাম ও (পরে) domain নেওয়া হবে কিনা — AdSense-এর জন্য domain প্রায় বাধ্যতামূলক, তবে শুরুতে নয়।
2. Repo public নাকি private — সুপারিশ private।
3. প্রথম ৫টা post-এর topic — তৈরি tutorial দিয়ে শুরু করা হবে কিনা।
4. Category তালিকা (উপরে ৬টি) ঠিক আছে কিনা, নাকি কমিয়ে শুরু করা হবে।

এই সিদ্ধান্তগুলো হলেই Phase 1 শুরু করা যায়; কোনোটাই খরচের সিদ্ধান্ত নয়, domain ছাড়া।
