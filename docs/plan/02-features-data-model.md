# DevHub — Feature Design ও Data Model (Firebase)

> Updated 2026-12-31 — Firebase `mdjmiahdev` design অনুযায়ী।

## Admin panel scope (`/admin/`, English UI, login ছাড়া কিছুই নয়)

- **Login** — Google sign-in, শুধু মালিকের UID allowlist; অন্যরা Access denied।
- **Dashboard** — মোট app, draft tutorial, সাম্প্রতিক update, vault reminder, site status।
- **Apps** — CRUD: নাম, slug, tagline, icon, status/availability, Play/site link,
  category, featured, sort order; privacy/terms page।
- **App Updates** — timeline CRUD: date, version, status, details; নতুন entry উপরে।
- **Tutorials** — editor: Bengali content, title, slug, excerpt, cover, tags,
  related app; Draft / Preview / Publish আলাদা, publish মালিকের approval-এর পর।
- **Vault** — private project record (নিচে)।
- **Media** — image URL field (Spark-এ Storage নেই; upload R2/Blaze সিদ্ধান্ত পরে)।
- **Settings** — site title, contact email, social link, announcement, SEO default।
- **Export JSON** — backup-এর জন্য।

## Firestore data model

- `apps/{slug}` — slug, name, tagline, description, category,
  status (draft|published|archived), availability (live|unavailable|archived),
  platforms[], iconUrl, screenshotUrls[], links{playStore,website,github},
  privacySlug, termsSlug, featured, sortOrder, currentVersion,
  seo{title,description,ogImageUrl}, createdAt/updatedAt/publishedAt।
  - `apps/{slug}/updates/{id}` — version, title, body, type
    (release|fix|announcement), status, date, links[]।
- `tutorials/{slug}` — title, excerpt, bodyMarkdown, language (bn|en),
  category, tags[], coverImageUrl, youtubeId, status (draft|review|published),
  author, featured, sortOrder, seo{...}, publishedAt।
- `vaultProjects/{id}` — name, type, status, notes, publicUrl, adminUrl,
  repo{provider,ownerRepo,url,visibility}, hosting{provider,projectName,dashboardUrl},
  firebase{projectId,consoleUrl,accountLabel}, domain{registrar,dnsProvider,expiryDate},
  monetization{label,dashboardUrl}, analytics{ga4Id,searchConsoleProperty},
  accountPointers[], credentialPointers[{label,location}] (শুধু pointer!),
  lastCheckedAt, nextReviewAt।
- `siteSettings/public` (public read) ও `siteSettings/private` (admin-only)।
- `adminLogs/{id}` — audit trail, admin-only।

Seed: `content/seed.json` — বিদ্যমান site থেকে 4 app, তাদের updates timeline,
3 published tutorial; slug দিয়ে idempotent import, duplicate নয়।

## Security rules সারাংশ (`firestore.rules`)

Public read শুধু `status == 'published'` (apps/updates/tutorials);
write শুধু admin UID; `vaultProjects`, `siteSettings/private`, `adminLogs`
admin-only; default deny; status enum ও string-size validation।
Public list query-তে `where('status','==','published')` বাধ্যতামূলক।
