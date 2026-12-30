// MdjMiah Developer Hub — Firestore seed data for the admin panel.
// GENERATED COPY of content/seed.json — keep the two in sync: edit seed.json,
// then regenerate this file. It lives in assets/ because /content/* is
// redirect-blocked on the live site, so the admin panel cannot fetch seed.json.
export const seedData = {
  "_meta": {
    "purpose": "Idempotent Firestore seed for MdjMiah Developer Hub (project mdjmiahdev). Import by slug/id; re-running must not duplicate. Source: existing static site, verified 2026-12-31.",
    "collections": "apps/{slug} (+ apps/{slug}/updates/{id}), tutorials/{slug}"
  },
  "apps": [
    {
      "slug": "libravault",
      "name": "LibraVault",
      "tagline": "Books, audiobooks and cinema from the public domain and open licences.",
      "description": "Read free public-domain books, listen to audiobooks and watch classic films from open archive collections — one calm library for reading, listening and watching.",
      "category": "Books & Reference",
      "status": "published",
      "availability": "live",
      "platforms": [
        "android",
        "web"
      ],
      "iconUrl": "",
      "screenshotUrls": [],
      "links": {
        "website": "https://ebookmela.co.in",
        "playStore": "https://play.google.com/store/apps/details?id=com.aistudio.archivemela.kvmzql"
      },
      "privacySlug": "libravault",
      "termsSlug": "",
      "featured": true,
      "sortOrder": 1,
      "currentVersion": "Android v1.0 (live on Google Play since 2026-12-30); Web v1.11.7+",
      "seo": {
        "title": "LibraVault — Books, Audiobooks & Classic Cinema | MdjMiah",
        "description": "LibraVault by MdjMiah: public-domain books, audiobooks and classic films, free on the web and Android.",
        "ogImageUrl": ""
      },
      "updates": [
        {
          "id": "2026-12-30-android-live",
          "date": "2026-12-30",
          "version": "Android · Live on Google Play",
          "title": "LibraVault: Books & Audio is live on Google Play",
          "body": "Google Play review complete — the Android app is published and available to download. Read public-domain books, listen to audiobooks and watch classic films, free with ads.",
          "type": "release",
          "status": "published"
        },
        {
          "id": "2026-12-24-play-review",
          "date": "2026-12-24",
          "version": "Android · v1.0 · In review",
          "title": "Submitted to Google Play for production review",
          "body": "LibraVault: Books & Audio v1.0 submitted to Google Play production review. Internal testing completed and verified on a real phone. Full rollout planned across 178 countries once approved.",
          "type": "announcement",
          "status": "published"
        },
        {
          "id": "2026-12-24-play-preparation",
          "date": "2026-12-24",
          "version": "Android · In preparation",
          "title": "Android app: Play Store preparation",
          "body": "Signed release build (AAB) created. Privacy policy live. Store listing, screenshots and declarations in preparation.",
          "type": "announcement",
          "status": "published"
        },
        {
          "id": "2026-12-22-web-1-11-5",
          "date": "2026-12-22",
          "version": "Web v1.11.5",
          "title": "Web v1.11.5 live — cleaner URLs, better SEO",
          "body": "Clean SEO slugs for every item, creator and publisher page. Bengali and Arabic names in the sitemap in native script. Email-uploader pages noindex and masked.",
          "type": "release",
          "status": "published"
        },
        {
          "id": "2026-12-21-sitemap-accepted",
          "date": "2026-12-21",
          "version": "SEO milestone",
          "title": "Sitemap index accepted by Google",
          "body": "Sitemap index status in Google Search Console: Success. 5,85,890 pages discovered — indexing grows gradually, at Google's own pace.",
          "type": "announcement",
          "status": "published"
        },
        {
          "id": "web-launch",
          "date": "",
          "version": "Web launch",
          "title": "LibraVault web goes live on ebookmela.co.in",
          "body": "First web release — public-domain and openly licensed books, audiobooks and films from the Internet Archive in a clean, organized interface.",
          "type": "release",
          "status": "published"
        }
      ]
    },
    {
      "slug": "vidskill",
      "name": "VidSkill Studio",
      "tagline": "Video-production skill files in one web app.",
      "description": "Pick a channel, topic and style to get a complete step-by-step production guide. 49 ready pipelines, 104 pages of guides, English and Bengali.",
      "category": "Web App",
      "status": "published",
      "availability": "live",
      "platforms": [
        "web"
      ],
      "iconUrl": "",
      "screenshotUrls": [],
      "links": {
        "website": "https://vidskill.pages.dev/",
        "playStore": ""
      },
      "privacySlug": "",
      "termsSlug": "",
      "featured": true,
      "sortOrder": 2,
      "currentVersion": "v3.7.1",
      "seo": {
        "title": "VidSkill Studio | MdjMiah",
        "description": "Video-production skill files in one web app — step-by-step guides, free in the browser.",
        "ogImageUrl": ""
      },
      "updates": [
        {
          "id": "2026-12-17-v3-7-1",
          "date": "2026-12-17",
          "version": "v3.7.1 · Live",
          "title": "Version 3.7.1 is live",
          "body": "VidSkill Studio is live at vidskill.pages.dev — free, runs in the browser. 49 ready video-production pipelines, 104 pages of step-by-step guides, English and Bengali, approval-gate or full-auto mode.",
          "type": "release",
          "status": "published"
        },
        {
          "id": "2026-12-16-first-version",
          "date": "2026-12-16",
          "version": "First version",
          "title": "VidSkill Studio begins",
          "body": "The first version: MdjMiah's video-production skill files brought together into one web app. Channel, topic, style and length in — a complete step-by-step guide out.",
          "type": "release",
          "status": "published"
        }
      ]
    },
    {
      "slug": "deshexam",
      "name": "DeshExam",
      "tagline": "Exam preparation for Bengali-medium students.",
      "description": "Exam preparation for West Bengal Bengali-medium students — class-wise study, mock tests and quizzes, including Class 12 Philosophy. Currently unavailable; a rebuilt version is planned.",
      "category": "Education",
      "status": "published",
      "availability": "unavailable",
      "platforms": [
        "android"
      ],
      "iconUrl": "",
      "screenshotUrls": [],
      "links": {
        "website": "",
        "playStore": ""
      },
      "privacySlug": "deshexam",
      "termsSlug": "",
      "featured": false,
      "sortOrder": 3,
      "currentVersion": "",
      "seo": {
        "title": "DeshExam — Exam Preparation for Bengali-Medium Students | MdjMiah",
        "description": "DeshExam by MdjMiah: exam preparation and quizzes for West Bengal Bengali-medium students. Currently unavailable.",
        "ogImageUrl": ""
      },
      "updates": [
        {
          "id": "current-status-unavailable",
          "date": "",
          "version": "Current status",
          "title": "Currently unavailable — being reworked",
          "body": "DeshExam is currently unavailable and cannot be downloaded right now. The plan is to rebuild and relaunch it in a better form; details will be announced here first.",
          "type": "announcement",
          "status": "published"
        },
        {
          "id": "class-12-philosophy-series",
          "date": "",
          "version": "Ongoing",
          "title": "Class 12 Philosophy series on YouTube",
          "body": "The teaching work behind DeshExam continues: a Class 12 Philosophy video series for Bengali-medium students, including truth functions and truth tables.",
          "type": "announcement",
          "status": "published"
        }
      ]
    },
    {
      "slug": "archivemela",
      "name": "ArchiveMela",
      "tagline": "The earlier form of the library app.",
      "description": "ArchiveMela was MdjMiah's Android library app built on the Internet Archive's public API. Archived; its successor LibraVault carries the idea forward.",
      "category": "Library",
      "status": "published",
      "availability": "archived",
      "platforms": [
        "android"
      ],
      "iconUrl": "",
      "screenshotUrls": [],
      "links": {
        "website": "",
        "playStore": ""
      },
      "privacySlug": "",
      "termsSlug": "",
      "featured": false,
      "sortOrder": 4,
      "currentVersion": "",
      "seo": {
        "title": "ArchiveMela | MdjMiah",
        "description": "ArchiveMela, the archived Android library app by MdjMiah, succeeded by LibraVault.",
        "ogImageUrl": ""
      },
      "updates": [
        {
          "id": "archived",
          "date": "",
          "version": "Archived",
          "title": "ArchiveMela is archived — LibraVault carries on",
          "body": "ArchiveMela is no longer actively developed. Its successor LibraVault is live on the web and on Android (Google Play, since 30 December 2026).",
          "type": "announcement",
          "status": "published"
        },
        {
          "id": "the-beginning",
          "date": "",
          "version": "The beginning",
          "title": "An Android library for the Internet Archive",
          "body": "ArchiveMela was built natively for Android with Kotlin and Jetpack Compose on the Internet Archive's public API — search books by title, author and subject, and read on the device.",
          "type": "release",
          "status": "published"
        }
      ]
    }
  ],
  "tutorials": [
    {
      "slug": "google-flow-bengali-talking-video",
      "title": "Google Flow দিয়ে Bengali talking video বানানো",
      "excerpt": "Flow-তে dialogue prompt দিয়ে সরাসরি Bengali lip-sync talking video তৈরির সম্পূর্ণ পদ্ধতি — আলাদা voiceover লাগবে না।",
      "language": "bn",
      "category": "ai-video",
      "tags": [
        "google-flow",
        "veo",
        "bangla-tutorial",
        "ai-video"
      ],
      "coverImageUrl": "",
      "youtubeId": "",
      "status": "published",
      "author": "MdjMiah",
      "featured": true,
      "sortOrder": 1,
      "publishedAt": "2026-12-24",
      "url": "/blog/google-flow-bengali-talking-video.html",
      "seo": {
        "title": "Google Flow দিয়ে Bengali talking video বানানো — MdjMiah",
        "description": "Flow-তে dialogue prompt দিয়ে সরাসরি Bengali lip-sync talking video তৈরির সম্পূর্ণ পদ্ধতি — আলাদা voiceover লাগবে না।",
        "ogImageUrl": ""
      }
    },
    {
      "slug": "android-app-play-store-publish",
      "title": "Android app Play Store-এ publish করার ধাপ",
      "excerpt": "Keystore, signed AAB, store listing, privacy policy থেকে review submit পর্যন্ত — বাস্তব অভিজ্ঞতা থেকে সাজানো guide।",
      "language": "bn",
      "category": "android",
      "tags": [
        "android",
        "play-store",
        "aab",
        "keystore",
        "publishing"
      ],
      "coverImageUrl": "",
      "youtubeId": "",
      "status": "published",
      "author": "MdjMiah",
      "featured": true,
      "sortOrder": 2,
      "publishedAt": "2026-12-24",
      "url": "/blog/android-app-play-store-publish.html",
      "seo": {
        "title": "Android app Play Store-এ publish করার ধাপ — MdjMiah",
        "description": "Keystore, signed AAB, store listing, privacy policy থেকে review submit পর্যন্ত — বাস্তব অভিজ্ঞতা থেকে সাজানো guide।",
        "ogImageUrl": ""
      }
    },
    {
      "slug": "remove-bg-photopea-thumbnail",
      "title": "remove.bg ও Photopea দিয়ে thumbnail বানানো",
      "excerpt": "Free tool দিয়ে professional YouTube thumbnail — background remove থেকে final design পর্যন্ত ধাপে ধাপে।",
      "language": "bn",
      "category": "technology",
      "tags": [
        "remove.bg",
        "photopea",
        "thumbnail",
        "youtube",
        "design"
      ],
      "coverImageUrl": "",
      "youtubeId": "",
      "status": "published",
      "author": "MdjMiah",
      "featured": true,
      "sortOrder": 3,
      "publishedAt": "2026-12-24",
      "url": "/blog/remove-bg-photopea-thumbnail.html",
      "seo": {
        "title": "remove.bg ও Photopea দিয়ে thumbnail বানানো — MdjMiah",
        "description": "Free tool দিয়ে professional YouTube thumbnail — background remove থেকে final design পর্যন্ত ধাপে ধাপে।",
        "ogImageUrl": ""
      }
    }
  ]
};
