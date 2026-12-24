---
title: "Cloudflare Pages-এ সম্পূর্ণ Free Website Deploy — Git Push করলেই Live"
slug: "cloudflare-pages-free-website-deploy"
description: "Cloudflare Pages-এ ০ খরচে website deploy করার ধাপে ধাপে পদ্ধতি — Git repo connect, build settings, pages.dev ঠিকানা ও নিজের অভিজ্ঞতার সতর্কতা।"
date: 2026-12-24
updated: 2026-12-24
category: web-development
tags: [cloudflare-pages, website-deploy, free-hosting, github]
series: "nijer-web-app-banan"
seriesOrder: 1
lang: bn
draft: true
featured: false
---

## এই tutorial শেষে যা পারবেন

নিজের website বা web app Cloudflare Pages-এর free tier-এ deploy করতে পারবেন — free tier-এর সীমার মধ্যে hosting খরচ ০, আর GitHub-এ code push করলেই site নিজে থেকে update হয়ে যাবে। আমার LibraVault (ebookmela.co.in) আর VidSkill Studio দুটোই এভাবেই চলছে।

## যা যা লাগবে

- একটা Cloudflare account (free)
- GitHub-এ website-এর code — সাধারণ HTML/CSS/JS হলেই চলবে, framework বাধ্যতামূলক নয়

## ধাপ ১: Code GitHub repo-তে রাখুন

Website-এর fileগুলো একটা repo-তে তুলুন। Repo private হলেও চলবে — Cloudflare-কে শুধু ওই repo পড়ার অনুমতি দিতে হবে। কোন folder-এ আসল site-এর file আছে সেটা মনে রাখুন; যেমন আমার একটা project-এ site ছিল `web-app/` folder-এর ভেতরে।

## ধাপ ২: Cloudflare Pages-এ project বানান

Cloudflare dashboard-এ **Workers & Pages → Create → Pages → Connect to Git** বেছে repo-টা select করুন। তারপর build settings দিন:

- **Build command** — সাধারণ static site হলে খালি রাখুন; framework থাকলে তার build command
- **Build output directory** — যেই folder-এ তৈরি site থাকে (যেমন `web-app` বা `dist`)

এই output directory ভুল দিলেই site খুলবে না বা ফাঁকা দেখাবে — প্রথমবারের সবচেয়ে সাধারণ ভুল এটাই।

## ধাপ ৩: Deploy ও pages.dev ঠিকানা

Save and Deploy চাপলেই Cloudflare build করে site live করে দেবে একটা free ঠিকানায়, যেমন `আপনার-project.pages.dev`। এরপর থেকে repo-তে push করলেই নতুন version নিজে থেকে deploy হবে — আলাদা করে upload করতে হবে না।

## ধাপ ৪: নিজের domain যোগ করা (ঐচ্ছিক)

Domain থাকলে project-এর **Custom domains** অংশ থেকে যোগ করা যায়; SSL certificate Cloudflare নিজেই বসিয়ে দেয়, আলাদা খরচ নেই। Domain না থাকলেও pages.dev ঠিকানায় site পুরোপুরি চলবে — শুধু AdSense-এর মতো কিছু সেবার জন্য নিজের domain প্রায় বাধ্যতামূলক হয়।

## আমার অভিজ্ঞতার দুটো সতর্কতা

**এক, publish-এর আগে যাচাই।** Deploy সফল দেখালেই site ঠিক আছে এমন নয়। Live ঠিকানায় গিয়ে প্রতিটা page, link আর mobile view নিজে খুলে দেখুন। আমি শিখেছি — যাচাই না করে publish করলে ভুলটা দর্শকই আগে ধরে।

**দুই, server-side route-এর সীমা।** Pages Functions (server-এর কাজ) free tier-এ দিনে সীমিত request পায়। আমার একটা site-এ সব request function দিয়ে যাওয়ায় একদিন quota শেষ হয়ে কিছু page ভেঙে গিয়েছিল। সমাধান ছিল শুধু দরকারি route-গুলো function-এ পাঠানো, বাকি সব static রাখা। Static page যত বেশি, ঝামেলা তত কম।

## সাধারণ ভুল ও সমাধান

- **Site ফাঁকা বা 404** — output directory ভুল; repo-তে আসল index.html কোন folder-এ আছে মিলিয়ে নিন।
- **Push করলেও update হচ্ছে না** — কোন branch থেকে deploy হচ্ছে দেখুন; সাধারণত `main` branch-ই production হয়।
- **ছবি/CSS আসছে না** — file-এর পথ relative কিনা যাচাই করুন; নিজের কম্পিউটারের পথ (C:\...) কখনোই কাজ করবে না।

## শেষ কথা

Free hosting মানেই দুর্বল hosting নয় — ঠিকভাবে সাজালে Cloudflare Pages-এ বড় site-ও চলে, আমার নিজের site-গুলোই তার প্রমাণ। পরের পর্বে দেখাব Search Console-এ site যোগ করে Google-এ index করানোর ধাপ।
