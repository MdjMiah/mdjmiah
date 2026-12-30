# DevHub — Technical Architecture (Firebase)

> Updated 2026-12-31. আগের Cloudflare Access + D1 design বাতিল — মালিকের
> 2026-12-30 সিদ্ধান্ত অনুযায়ী backend **Firebase project `mdjmiahdev`**
> (নতুন আলাদা project, secondary account, Spark/free; LibraVault-এর
> `ebookmela-91093` reuse নয়, যাতে vault-এর ঝুঁকি LibraVault-এ না যায়)।

## মূল নকশা — static public + Firebase admin/vault

| অংশ | কে দেখতে পারবে | Data কোথায় | কীভাবে serve হয় |
|---|---|---|---|
| Public site (`/`, `/blog/*`, `/apps/*`) | সবাই | Static HTML (repo) | Cloudflare Pages |
| Admin panel (`/admin/`) | শুধু মালিক (Google sign-in) | Firestore | Static shell + Firebase SDK |
| Developer Vault (admin-এর ভেতরে) | শুধু মালিক | Firestore `vaultProjects` | Rules: admin-only |

নীতি:
1. **Public page Firestore-dependent নয়** — static HTML-ই SEO-র ভিত্তি,
   visitor quota খায় না, blank/flicker নেই।
2. **Publish flow:** admin publish → snapshot export → static HTML + sitemap
   regenerate → push → Cloudflare auto-deploy → live verify → ✅ report।
   পরে চাইলে public page live-read (static fallbackসহ) — আলাদা সিদ্ধান্ত।
3. **Security boundary = Firestore Rules**, page লুকানো নয়। Admin code ও
   web config public থাকা নিরাপদ; vault/draft public read সম্পূর্ণ বন্ধ,
   write শুধু মালিকের UID (Google provider + verified email)।
4. **Vault-এ secret value নয়** — শুধু pointer (কোথায় রাখা আছে)।
5. Admin route `noindex` + robots disallow; CSP-তে শুধু Firebase/Google
   endpoint allow (`_headers`)। App Check (reCAPTCHA) monitor → enforce পরে।

## Firebase setup (owner, একবার)

Google Auth enable (Email/Password ও Anonymous বন্ধ), Firestore production
mode location India (`asia-south1`), authorized domain `mdjmiah.pages.dev`
(+ ভবিষ্যৎ custom domain live-এর আগে), `/admin/`-এ sign-in করে UID নিয়ে
`firestore.rules`-এর `REPLACE_WITH_ADMIN_UID` বদলে Rules publish।
ধাপে ধাপে README-তে।

## খরচ ও সীমা

Spark free: Firestore 50K reads/day, 20K writes/day, 1 GiB — hub-এর জন্য
যথেষ্টর বেশি; quota শেষ হলে bill নয়, সেদিনের জন্য service থামে।
Storage Spark-এ নেই — ছবি static asset/URL, upload চাইলে R2/Blaze সিদ্ধান্ত।
Backup: admin থেকে Export JSON → private Drive।

## Domain-connect readiness

Custom domain connect-এর সময় সব একবারেই live: Auth authorized domain আগে
যোগ, Cloudflare DNS/HTTPS, canonical/sitemap/robots একই release-এ বদল,
full live verification, মালিকের explicit OK-র পরই switch। Checklist README-তে।
