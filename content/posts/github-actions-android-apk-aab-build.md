---
title: "GitHub Actions দিয়ে Android APK ও Signed AAB Build — নিজের কম্পিউটার ছাড়াই"
slug: "github-actions-android-apk-aab-build"
description: "GitHub Actions workflow দিয়ে debug APK ও Play Store-এর signed AAB বানানোর সম্পূর্ণ পদ্ধতি — keystore, secrets, আর আসল ভুল থেকে শেখা সমাধানসহ।"
date: 2026-12-24
updated: 2026-12-24
category: web-development
tags: [github-actions, android, aab, play-store]
series: "play-store-app-publish"
seriesOrder: 1
lang: bn
draft: true
featured: false
---

## এই tutorial শেষে যা পারবেন

নিজের কম্পিউটারে Android Studio না চালিয়েই GitHub Actions দিয়ে Android app-এর debug APK (ফোনে test করার জন্য) আর Play Store-এ upload করার signed AAB বানাতে পারবেন। আমি আমার LibraVault app-এর build ঠিক এভাবেই করেছি — debug APK তৈরি হতে লেগেছিল মাত্র দেড় মিনিট।

## যা যা লাগবে

- GitHub-এ app-এর code (Kotlin/Gradle project)
- Repo-তে একটা workflow file: `.github/workflows/android-build.yml`
- Release build-এর জন্য একটা upload keystore আর তার password

## ধাপ ১: Workflow file সাজান

Workflow-টা এমনভাবে বানান যাতে হাতে চালানো যায় (workflow_dispatch) আর চালানোর সময় বেছে নেওয়া যায় — শুধু debug APK, নাকি release AAB ও APK দুটোই। ভেতরে থাকবে: JDK 17 setup, Gradle build, আর তৈরি file artifact হিসেবে upload।

Debug build-এর সুবিধা হলো, এতে কোনো keystore লাগে না — build system নিজে থেকে debug key বানিয়ে নেয়। তাই প্রথমে debug APK বানিয়ে ফোনে চালিয়ে দেখুন app ঠিকমতো খুলছে কিনা।

## ধাপ ২: Debug APK বানিয়ে test করুন

GitHub repo-র **Actions** tab-এ যান, workflow বেছে **Run workflow** চাপুন, build type দিন `debug_apk`। কয়েক মিনিটে run শেষ হলে artifact থেকে APK download করে ফোনে install করুন। "Unknown app" সতর্কতা আসবে — debug build বলে এটা স্বাভাবিক।

## ধাপ ৩: Upload keystore বানান

Play Store-এর জন্য app-এ আপনার নিজের সই (signature) থাকতে হবে — সেটাই keystore। `keytool` দিয়ে বানান:

```
keytool -genkeypair -v -keystore my-upload-key.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Alias রাখুন `upload`। Keystore file আর password **নিজের কাছে backup রাখুন** — হারালে ভবিষ্যতে app update দেওয়া কঠিন হবে — Play App Signing থাকলে upload key reset-এর আবেদন করতে হতে পারে, আর সেটা সময়সাপেক্ষ।

## ধাপ ৪: GitHub Secrets-এ তিনটা জিনিস বসান

Repo-র **Settings → Secrets and variables → Actions**-এ তিনটা secret যোগ করুন:

1. `ANDROID_KEYSTORE_BASE64` — keystore file-টা base64-এ বদলে সেই লেখাটা
2. `STORE_PASSWORD` — keystore-এর password
3. `KEY_PASSWORD` — key-এর password

**আমার আসল ভুলটা এখানেই হয়েছিল:** নতুন Java দিয়ে বানানো keystore আসলে PKCS12 ধরনের হয়, আর তাতে key password আর store password **একই হতে হয়**। আমি আলাদা password দিয়েছিলাম, build মাঝপথে "Failed to read key upload" error দিয়ে থেমে গিয়েছিল। সমাধান: দুটো password একই রাখুন।

আরেকটা কথা: API দিয়ে secret বসাতে চাইলে GitHub token-এ **Secrets: Read and write** permission থাকতে হবে, নইলে 403 error আসবে।

## ধাপ ৫: Release build চালান

Actions থেকে আবার Run workflow, এবার build type `release_aab_and_apk`। আমার ক্ষেত্রে পুরো build-এ লেগেছিল প্রায় ৭ মিনিট। শেষে দুটো artifact পাবেন: signed AAB (Play Store-এর জন্য) আর release APK (নিজের ফোনে final test-এর জন্য)।

## সাধারণ ভুল ও সমাধান

- **"Failed to read key" error** — প্রায় নিশ্চিতভাবে password মিলছে না; PKCS12-তে দুটো password এক রাখুন।
- **Artifact খুঁজে পাচ্ছেন না** — artifact থাকে run-এর Summary পাতার নিচে, আর নির্দিষ্ট দিন পর মুছে যায়; download করে নিজের কাছে রাখুন।
- **Package name পরে বদলাতে চাওয়া** — Play Store-এ একবার publish হলে package name আর বদলানো যায় না। প্রথম upload-এর আগেই ঠিক করে নিন।

## শেষ কথা

Debug আগে, release পরে — এই ক্রমটাই নিরাপদ। পরের পর্বে দেখাব Play Console-এ listing, privacy policy আর declarations সাজিয়ে review-তে পাঠানোর ধাপগুলো।
