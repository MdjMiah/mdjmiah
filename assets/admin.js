// MdjMiah Developer Hub — Admin panel
// Firebase modular SDK 11.1.0 (same version declared in firebase-config.js).
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";
import {
  getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, deleteDoc,
  query, orderBy, limit, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { seedData } from "./seed-data.js";

// Signal to the inline fallback in admin/index.html that the SDK loaded.
// If the CDN import above fails, this module never runs and the fallback
// replaces the loading message with a clear error instead of spinning forever.
window.__adminReady = true;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slugify = (s) => String(s || "").toLowerCase().trim()
  .replace(/[^a-z0-9\u0980-\u09FF]+/g, "-").replace(/^-+|-+$/g, "") || "item";
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (v) => {
  if (!v) return "—";
  const d = v.toDate ? v.toDate() : new Date(v);
  return isNaN(d) ? String(v) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const badge = (status) => `<span class="badge badge-${esc(status || "draft")}">${esc(status || "draft")}</span>`;

let toastTimer;
function toast(msg, isError = false) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "toast" + (isError ? " error" : "");
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 4200);
}

// Friendly explanation for the errors the owner will actually meet during setup.
function explainError(err) {
  const code = err?.code || "";
  const map = {
    "auth/operation-not-allowed":
      "Google sign-in is not enabled yet. Firebase console → Authentication → Sign-in method → Google → Enable.",
    "auth/unauthorized-domain":
      "This domain is not authorized for sign-in. Firebase console → Authentication → Settings → Authorized domains → add this site's domain.",
    "auth/popup-closed-by-user": "Sign-in popup was closed before finishing. Please try again.",
    "auth/popup-blocked": "The browser blocked the sign-in popup. Allow popups for this site and try again.",
    "permission-denied":
      "Firestore rules denied this. Either the rules are not published yet, or this account's UID is not in the admin allowlist (Firestore → Rules).",
    "unavailable":
      "Firestore could not be reached. If the database was never created: Firebase console → Firestore Database → Create database (Production mode, India / asia-south1).",
    "not-found":
      "Firestore database not found. Firebase console → Firestore Database → Create database (Production mode, India / asia-south1).",
  };
  return map[code] || err?.message || "Something went wrong. Please try again.";
}
const errBox = (err) => `<div class="alert alert-error" role="alert"><strong>Problem:</strong> ${esc(explainError(err))}</div>`;
const loading = (label = "Loading…") =>
  `<div class="loading-row" role="status"><div class="spinner" aria-hidden="true"></div>${esc(label)}</div>`;
const emptyState = (title, sub) =>
  `<div class="empty-state"><strong>${esc(title)}</strong>${esc(sub)}</div>`;

// ---------- Views ----------
const views = { loading: $("#view-loading"), login: $("#view-login"), denied: $("#view-denied"), app: $("#view-app") };
function showView(name) {
  Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name; });
}

let currentUser = null;
let accessCheckedFor = null;

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  if (!user) { accessCheckedFor = null; showView("login"); return; }
  if (accessCheckedFor === user.uid) return;
  accessCheckedFor = user.uid;
  showView("loading");
  await checkAccess(user);
});

// Admin gate: the private vault is admin-only in the rules, so a successful
// read proves this account is allowlisted. Permission-denied = not admin yet.
function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => {
      const e = new Error(label + " timed out. Check your internet connection and tap Check again.");
      e.code = "timeout";
      reject(e);
    }, ms)),
  ]);
}

async function checkAccess(user) {
  let lastErr = null;
  const loadText = document.querySelector("#view-loading p, #view-loading .loading-text");
  // Rules changes can take a minute to propagate, and a token issued before
  // the rules publish may be cached — force-refresh the token and retry.
  // Every step has a hard timeout so the loading screen can never hang.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (loadText) loadText.textContent = attempt === 0
        ? "Checking admin access..." : "Still checking... retry " + attempt + " of 2";
      await withTimeout(user.getIdToken(true), 10000, "Sign-in check");
      // Probe with a get on a non-existent admin-only doc (allowed for admin,
      // returns "not exists"), then confirm list access too.
      await withTimeout(getDoc(doc(db, "vaultProjects", "access-probe-check")), 10000, "Database check");
      await withTimeout(getDocs(query(collection(db, "vaultProjects"), limit(1))), 10000, "Database check");
      $("#side-user").textContent = user.email || user.uid;
      showView("app");
      switchSection("dashboard");
      return;
    } catch (err) {
      lastErr = err;
      if (err?.code !== "permission-denied") break;
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
  $("#denied-email").textContent = user.email || "—";
  $("#denied-uid").textContent = user.uid;
  $("#denied-detail").textContent =
    explainError(lastErr) + (lastErr?.code ? ` (Error code: ${lastErr.code})` : "");
  showView("denied");
}

$("#btn-signin").addEventListener("click", async () => {
  const btn = $("#btn-signin"), errEl = $("#login-error");
  btn.disabled = true; errEl.hidden = true;
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (err) {
    errEl.textContent = explainError(err);
    errEl.hidden = false;
  } finally { btn.disabled = false; }
});
$("#btn-signout").addEventListener("click", () => signOut(auth));
$("#btn-denied-signout").addEventListener("click", () => signOut(auth));
$("#btn-denied-retry").addEventListener("click", async () => {
  if (!currentUser) return;
  showView("loading");
  await checkAccess(currentUser);
});
$("#btn-copy-uid").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("#denied-uid").textContent); toast("UID copied."); }
  catch { toast("Copy failed — select the UID text and copy manually.", true); }
});

// ---------- Navigation ----------
const titles = { dashboard: "Dashboard", apps: "Apps", updates: "Updates timeline",
  tutorials: "Tutorials", vault: "Private vault", media: "Media", settings: "Site settings" };
const renderers = {};
let activeSection = "dashboard";

function switchSection(name) {
  activeSection = name;
  document.querySelectorAll(".nav-item").forEach((b) =>
    b.classList.toggle("active", b.dataset.section === name));
  Object.keys(titles).forEach((k) => { $(`#section-${k}`).hidden = k !== name; });
  $("#page-title").textContent = titles[name];
  $("#sidebar").classList.remove("open");
  $("#btn-menu").setAttribute("aria-expanded", "false");
  renderers[name]?.();
}
document.querySelectorAll(".nav-item").forEach((b) =>
  b.addEventListener("click", () => switchSection(b.dataset.section)));
$("#btn-menu").addEventListener("click", () => {
  const open = $("#sidebar").classList.toggle("open");
  $("#btn-menu").setAttribute("aria-expanded", String(open));
});

// ---------- Shared form helpers ----------
function field(label, name, value = "", opts = {}) {
  const { type = "text", full = false, hint = "", required = false, placeholder = "" } = opts;
  const req = required ? "required" : "";
  const input = type === "textarea"
    ? `<textarea id="f-${name}" name="${name}" class="${opts.tall ? "tall" : ""}" placeholder="${esc(placeholder)}" ${req}>${esc(value)}</textarea>`
    : `<input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${req}>`;
  return `<div class="field ${full ? "full" : ""}"><label for="f-${name}">${esc(label)}${required ? " *" : ""}</label>
    ${input}${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>`;
}
function selectField(label, name, value, options, opts = {}) {
  const optsHtml = options.map(([v, l]) =>
    `<option value="${esc(v)}" ${v === value ? "selected" : ""}>${esc(l)}</option>`).join("");
  return `<div class="field ${opts.full ? "full" : ""}"><label for="f-${name}">${esc(label)}</label>
    <select id="f-${name}" name="${name}">${optsHtml}</select>
    ${opts.hint ? `<span class="hint">${esc(opts.hint)}</span>` : ""}</div>`;
}
function checkField(label, name, checked) {
  return `<div class="field check"><input id="f-${name}" name="${name}" type="checkbox" ${checked ? "checked" : ""}>
    <label for="f-${name}">${esc(label)}</label></div>`;
}
const formData = (form) => Object.fromEntries(new FormData(form).entries());
async function saveDoc(ref, data, merge = true) {
  await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge });
}
function confirmDelete(label) {
  return window.confirm(`Delete ${label}? This cannot be undone.`);
}

// ---------- Seed import ----------
// One-click migration of the existing static content into Firestore.
// Data comes from assets/seed-data.js (generated copy of content/seed.json;
// /content/* is redirect-blocked live, so it cannot be fetched).
// Idempotent: every document is written with setDoc merge by slug/id,
// so re-running updates in place and never duplicates.
const seedCounts = () => ({
  apps: seedData.apps?.length || 0,
  updates: (seedData.apps || []).reduce((n, a) => n + (a.updates?.length || 0), 0),
  tutorials: seedData.tutorials?.length || 0,
});

async function importSeedData(btn, statusEl) {
  const c = seedCounts();
  const total = c.apps + c.updates + c.tutorials;
  if (!window.confirm(
    `Import seed data into Firestore?\n\n${c.apps} apps, ${c.updates} update entries and ${c.tutorials} tutorials will be written (merge by slug/id). Existing documents with the same slug/id are updated, nothing is duplicated or deleted.`)) return;
  btn.disabled = true;
  statusEl.className = "muted";
  let done = 0;
  const progress = (label) => {
    statusEl.textContent = `Importing… ${done}/${total} — ${label}`;
  };
  try {
    for (const appSeed of seedData.apps || []) {
      const { updates = [], ...appData } = appSeed;
      progress(`app “${appData.name || appData.slug}”`);
      await setDoc(doc(db, "apps", appData.slug),
        { ...appData, updatedAt: serverTimestamp() }, { merge: true });
      done++;
      for (const u of updates) {
        progress(`update “${u.title || u.id}”`);
        await setDoc(doc(db, "apps", appData.slug, "updates", u.id),
          { ...u, updatedAt: serverTimestamp() }, { merge: true });
        done++;
      }
    }
    for (const t of seedData.tutorials || []) {
      progress(`tutorial “${t.title || t.slug}”`);
      await setDoc(doc(db, "tutorials", t.slug),
        { ...t, updatedAt: serverTimestamp() }, { merge: true });
      done++;
    }
    statusEl.className = "alert alert-info";
    statusEl.textContent =
      `Seed import complete: ${c.apps} apps, ${c.updates} update entries and ${c.tutorials} tutorials are now in Firestore. Safe to re-run — it merges by slug/id and never duplicates.`;
    toast("Seed data imported into Firestore.");
  } catch (err) {
    statusEl.className = "alert alert-error";
    statusEl.textContent =
      `Seed import stopped after ${done}/${total} documents. ${explainError(err)} Fix the problem and run it again — already-imported documents will simply merge.`;
    toast(explainError(err), true);
  } finally {
    btn.disabled = false;
  }
}

function seedImportCard(btnId, statusId) {
  const c = seedCounts();
  return `<div class="card">
        <h2>Import seed data</h2>
        <p class="card-sub">Load the existing site content into Firestore in one click:
        ${c.apps} apps, ${c.updates} update entries and ${c.tutorials} tutorials.
        Idempotent — re-running merges by slug/id, never duplicates.</p>
        <button class="btn btn-primary" type="button" id="${btnId}">Import seed data</button>
        <p id="${statusId}" class="muted" role="status" aria-live="polite"></p>
      </div>`;
}
function bindSeedImport(btnId, statusId) {
  const btn = $(`#${btnId}`), statusEl = $(`#${statusId}`);
  if (btn && statusEl) btn.addEventListener("click", () => importSeedData(btn, statusEl));
}

// ---------- Dashboard ----------
renderers.dashboard = async () => {
  const el = $("#section-dashboard");
  el.innerHTML = loading("Loading dashboard…");
  try {
    const [appsSnap, tutSnap, vaultSnap] = await Promise.all([
      getDocs(collection(db, "apps")),
      getDocs(collection(db, "tutorials")),
      getDocs(collection(db, "vaultProjects")),
    ]);
    const apps = appsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const tutorials = tutSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const vault = vaultSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    // Recent updates across all apps, newest first.
    const recent = [];
    for (const a of apps) {
      const snap = await getDocs(collection(db, "apps", a.id, "updates"));
      snap.docs.forEach((d) => recent.push({ app: a.name || a.id, ...d.data() }));
    }
    recent.sort((x, y) => String(y.date || "").localeCompare(String(x.date || "")));

    const soon = new Date(); soon.setDate(soon.getDate() + 30);
    const reminders = vault.filter((v) =>
      (v.reminderDate && new Date(v.reminderDate) <= soon) ||
      (v.domainExpiry && new Date(v.domainExpiry) <= soon));

    const drafts = tutorials.filter((t) => t.status !== "published").length;
    el.innerHTML = `
      <div class="stat-grid">
        <div class="stat-card"><div class="num">${apps.length}</div><div class="lbl">Apps</div></div>
        <div class="stat-card"><div class="num">${tutorials.length}</div><div class="lbl">Tutorials (${drafts} not published)</div></div>
        <div class="stat-card"><div class="num">${recent.length}</div><div class="lbl">Update entries</div></div>
        <div class="stat-card"><div class="num">${vault.length}</div><div class="lbl">Vault records</div></div>
      </div>
      <div class="card">
        <h2>Setup checklist</h2>
        <p class="card-sub">All four must be done once in the Firebase console. Items marked done are verified live from this panel.</p>
        <ul class="checklist">
          <li><span class="mark ok">✓</span><div><strong>Google sign-in enabled</strong>
            <span class="muted">Verified — you are signed in as ${esc(currentUser?.email || "")}.</span></div></li>
          <li><span class="mark ok">✓</span><div><strong>Firestore database created</strong>
            <span class="muted">Verified — collections are readable.</span></div></li>
          <li><span class="mark ok">✓</span><div><strong>Security rules published + your UID allowlisted</strong>
            <span class="muted">Verified — the admin-only vault opened for this account.</span></div></li>
          <li><span class="mark ${apps.length ? "ok" : "todo"}">${apps.length ? "✓" : "!"}</span>
            <div><strong>Content added</strong>
            <span class="muted">${apps.length ? `${apps.length} app(s) in Firestore.` : "No apps yet — click “Import seed data” below to load the existing site content, or add an app manually in the Apps section."}</span></div></li>
        </ul>
      </div>
      ${seedImportCard("btn-import-seed", "seed-import-status")}
      <div class="card">
        <h2>Vault reminders due (next 30 days)</h2>
        ${reminders.length ? `<div class="item-list">${reminders.map((v) => `
          <div class="item"><div class="item-main">
            <div class="item-title">${esc(v.name || v.id)} <span class="badge badge-gold">reminder</span></div>
            <div class="item-sub">${v.reminderDate ? `Reminder: ${fmtDate(v.reminderDate)}` : ""}${v.domainExpiry ? ` · Domain expiry: ${fmtDate(v.domainExpiry)}` : ""}</div>
          </div></div>`).join("")}</div>`
          : emptyState("Nothing due soon", "Domain expiries and vault reminders within 30 days will appear here.")}
      </div>
      <div class="card">
        <h2>Recent updates</h2>
        ${recent.length ? `<div class="item-list">${recent.slice(0, 6).map((u) => `
          <div class="item"><div class="item-main">
            <div class="item-title">${esc(u.app)} — ${esc(u.title || u.version || "Update")} ${badge(u.status)}</div>
            <div class="item-sub">${fmtDate(u.date)}${u.version ? ` · v${esc(u.version)}` : ""}</div>
          </div></div>`).join("")}</div>`
          : emptyState("No update entries yet", "Add timeline entries from the Updates section.")}
      </div>
      <div class="card">
        <h2>First setup — your account</h2>
        <p class="card-sub">Keep this UID in the Firestore rules allowlist. It is safe to share; it is not a password.</p>
        <p>Email: <strong>${esc(currentUser?.email || "—")}</strong><br>UID: <code>${esc(currentUser?.uid || "—")}</code>
        <button class="btn btn-small btn-ghost" type="button" id="btn-copy-uid-2">Copy UID</button></p>
      </div>`;
    bindSeedImport("btn-import-seed", "seed-import-status");
    $("#btn-copy-uid-2").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(currentUser.uid); toast("UID copied."); }
      catch { toast("Copy failed — copy it manually.", true); }
    });
  } catch (err) { el.innerHTML = errBox(err); }
};

// ---------- Apps ----------
let editingApp = null; // slug or "new" or null
renderers.apps = async () => {
  const el = $("#section-apps");
  el.innerHTML = loading("Loading apps…");
  try {
    const snap = await getDocs(collection(db, "apps"));
    const apps = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    el.innerHTML = `
      <div class="section-head"><div><h2>Apps</h2>
        <p>App pages shown on the public site. Draft apps stay hidden until published.</p></div>
        <button class="btn btn-primary" type="button" id="btn-new-app">+ Add app</button></div>
      <div id="app-form-slot"></div>
      ${apps.length ? `<div class="item-list">${apps.map((a) => `
        <div class="item"><div class="item-main">
          <div class="item-title">${esc(a.name || a.id)} ${badge(a.status)}${a.featured ? ' <span class="badge badge-gold">featured</span>' : ""}</div>
          <div class="item-sub">/${esc(a.id)}/ · ${esc(a.category || "—")}${a.currentVersion ? ` · v${esc(a.currentVersion)}` : ""}<br>${esc(a.tagline || "")}</div>
        </div><div class="item-actions">
          <button class="btn btn-small btn-ghost" type="button" data-edit-app="${esc(a.id)}">Edit</button>
          <button class="btn btn-small btn-danger" type="button" data-del-app="${esc(a.id)}">Delete</button>
        </div></div>`).join("")}</div>`
        : emptyState("No apps yet", "Click “Add app” to create the first one (for example LibraVault).")}`;
    $("#btn-new-app").addEventListener("click", () => showAppForm(null));
    el.querySelectorAll("[data-edit-app]").forEach((b) =>
      b.addEventListener("click", () => showAppForm(apps.find((a) => a.id === b.dataset.editApp))));
    el.querySelectorAll("[data-del-app]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirmDelete(`app “${b.dataset.delApp}”`)) return;
        try {
          const ups = await getDocs(collection(db, "apps", b.dataset.delApp, "updates"));
          await Promise.all(ups.docs.map((d) => deleteDoc(d.ref)));
          await deleteDoc(doc(db, "apps", b.dataset.delApp));
          toast("App deleted."); renderers.apps();
        } catch (err) { toast(explainError(err), true); }
      }));
    if (editingApp) showAppForm(editingApp === "new" ? null : apps.find((a) => a.id === editingApp) || null);
  } catch (err) { el.innerHTML = errBox(err); }
};

function showAppForm(a) {
  editingApp = a ? a.id : "new";
  const slot = $("#app-form-slot");
  slot.innerHTML = `<div class="card"><h2>${a ? "Edit app" : "Add app"}</h2>
    <form class="admin-form" id="app-form">
      ${field("App name", "name", a?.name || "", { required: true, placeholder: "LibraVault" })}
      ${field("Slug (URL)", "slug", a?.id || "", { required: true, hint: a ? "Changing the slug creates a new app record." : "Lowercase, no spaces. Example: libravault" })}
      ${field("Tagline", "tagline", a?.tagline || "", { full: true })}
      ${field("Description", "description", a?.description || "", { type: "textarea", full: true })}
      ${field("Category", "category", a?.category || "", { placeholder: "Books & Reference" })}
      ${selectField("Status", "status", a?.status || "draft",
        [["draft", "Draft (hidden)"], ["published", "Published"], ["archived", "Archived"]])}
      ${field("Platforms (comma separated)", "platforms", (a?.platforms || []).join(", "), { placeholder: "android, web" })}
      ${field("Current version", "currentVersion", a?.currentVersion || "", { placeholder: "1.0.0" })}
      ${field("Icon image URL", "iconUrl", a?.iconUrl || "", { type: "url" })}
      ${field("Sort order", "sortOrder", a?.sortOrder ?? "", { type: "number", hint: "Smaller number shows first." })}
      ${field("Play Store link", "playStore", a?.links?.playStore || "", { type: "url" })}
      ${field("Website link", "website", a?.links?.website || "", { type: "url" })}
      ${field("Privacy page slug", "privacySlug", a?.privacySlug || "", { placeholder: "privacy" })}
      ${field("Terms page slug", "termsSlug", a?.termsSlug || "", { placeholder: "terms" })}
      ${field("SEO title", "seoTitle", a?.seo?.title || "")}
      ${field("SEO description", "seoDescription", a?.seo?.description || "")}
      ${checkField("Featured on homepage", "featured", !!a?.featured)}
      <div class="form-actions">
        <button class="btn btn-primary" type="submit">Save app</button>
        <button class="btn btn-ghost" type="button" id="btn-cancel-app">Cancel</button>
      </div>
    </form></div>`;
  slot.scrollIntoView({ behavior: "smooth", block: "start" });
  $("#btn-cancel-app").addEventListener("click", () => { editingApp = null; slot.innerHTML = ""; });
  $("#app-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = formData(e.target);
    const slug = slugify(f.slug || f.name);
    try {
      const existing = await getDoc(doc(db, "apps", slug));
      await saveDoc(doc(db, "apps", slug), {
        slug, name: f.name.trim(), tagline: f.tagline.trim(), description: f.description.trim(),
        category: f.category.trim(), status: f.status,
        platforms: f.platforms.split(",").map((s) => s.trim()).filter(Boolean),
        currentVersion: f.currentVersion.trim(), iconUrl: f.iconUrl.trim(),
        sortOrder: f.sortOrder === "" ? 99 : Number(f.sortOrder),
        links: { playStore: f.playStore.trim(), website: f.website.trim() },
        privacySlug: f.privacySlug.trim(), termsSlug: f.termsSlug.trim(),
        seo: { title: f.seoTitle.trim(), description: f.seoDescription.trim() },
        featured: !!f.featured,
        ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
        ...(f.status === "published" && !existing.data()?.publishedAt
          ? { publishedAt: serverTimestamp() } : {}),
      });
      editingApp = null; toast("App saved."); renderers.apps();
    } catch (err) { toast(explainError(err), true); }
  });
}

// ---------- Updates timeline ----------
let updatesAppSlug = null;
renderers.updates = async () => {
  const el = $("#section-updates");
  el.innerHTML = loading("Loading updates…");
  try {
    const snap = await getDocs(collection(db, "apps"));
    const apps = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (!apps.length) {
      el.innerHTML = `<div class="section-head"><div><h2>Updates timeline</h2></div></div>` +
        emptyState("Add an app first", "Updates belong to an app. Create one in the Apps section, then come back.");
      return;
    }
    if (!updatesAppSlug || !apps.some((a) => a.id === updatesAppSlug)) updatesAppSlug = apps[0].id;
    const upSnap = await getDocs(collection(db, "apps", updatesAppSlug, "updates"));
    const updates = upSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((x, y) => String(y.date || "").localeCompare(String(x.date || "")));
    el.innerHTML = `
      <div class="section-head"><div><h2>Updates timeline</h2>
        <p>Newest entry always shows first on the app's Updates page.</p></div>
        <button class="btn btn-primary" type="button" id="btn-new-update">+ Add update</button></div>
      <div class="field" style="max-width:340px;margin-bottom:18px">
        <label for="updates-app-select">App</label>
        <select id="updates-app-select">${apps.map((a) =>
          `<option value="${esc(a.id)}" ${a.id === updatesAppSlug ? "selected" : ""}>${esc(a.name || a.id)}</option>`).join("")}
        </select></div>
      <div id="update-form-slot"></div>
      ${updates.length ? `<div class="item-list">${updates.map((u) => `
        <div class="item"><div class="item-main">
          <div class="item-title">${esc(u.title || "Update")} ${badge(u.status)}
            <span class="badge badge-archived">${esc(u.type || "release")}</span></div>
          <div class="item-sub">${fmtDate(u.date)}${u.version ? ` · v${esc(u.version)}` : ""}<br>${esc((u.body || "").slice(0, 160))}</div>
        </div><div class="item-actions">
          <button class="btn btn-small btn-ghost" type="button" data-edit-update="${esc(u.id)}">Edit</button>
          <button class="btn btn-small btn-danger" type="button" data-del-update="${esc(u.id)}">Delete</button>
        </div></div>`).join("")}</div>`
        : emptyState("No updates for this app yet", "Click “Add update” for the first timeline entry.")}`;
    $("#updates-app-select").addEventListener("change", (e) => {
      updatesAppSlug = e.target.value; renderers.updates();
    });
    $("#btn-new-update").addEventListener("click", () => showUpdateForm(null));
    el.querySelectorAll("[data-edit-update]").forEach((b) =>
      b.addEventListener("click", () => showUpdateForm(updates.find((u) => u.id === b.dataset.editUpdate))));
    el.querySelectorAll("[data-del-update]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirmDelete("this update entry")) return;
        try {
          await deleteDoc(doc(db, "apps", updatesAppSlug, "updates", b.dataset.delUpdate));
          toast("Update deleted."); renderers.updates();
        } catch (err) { toast(explainError(err), true); }
      }));
  } catch (err) { el.innerHTML = errBox(err); }
};

function showUpdateForm(u) {
  const slot = $("#update-form-slot");
  slot.innerHTML = `<div class="card"><h2>${u ? "Edit update" : "Add update"}</h2>
    <form class="admin-form" id="update-form">
      ${field("Title", "title", u?.title || "", { required: true, placeholder: "LibraVault is live on Google Play" })}
      ${field("Version", "version", u?.version || "", { placeholder: "1.0.0" })}
      ${field("Date", "date", u?.date || today(), { type: "date", required: true })}
      ${selectField("Type", "type", u?.type || "release",
        [["release", "Release"], ["fix", "Fix"], ["announcement", "Announcement"]])}
      ${selectField("Status", "status", u?.status || "published",
        [["draft", "Draft (hidden)"], ["published", "Published"]])}
      ${field("Details", "body", u?.body || "", { type: "textarea", full: true })}
      <div class="form-actions">
        <button class="btn btn-primary" type="submit">Save update</button>
        <button class="btn btn-ghost" type="button" id="btn-cancel-update">Cancel</button>
      </div>
    </form></div>`;
  slot.scrollIntoView({ behavior: "smooth", block: "start" });
  $("#btn-cancel-update").addEventListener("click", () => { slot.innerHTML = ""; });
  $("#update-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = formData(e.target);
    const data = { title: f.title.trim(), version: f.version.trim(), date: f.date,
      type: f.type, status: f.status, body: f.body.trim() };
    try {
      if (u) await saveDoc(doc(db, "apps", updatesAppSlug, "updates", u.id), data);
      else await addDoc(collection(db, "apps", updatesAppSlug, "updates"),
        { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      toast("Update saved."); renderers.updates();
    } catch (err) { toast(explainError(err), true); }
  });
}

// ---------- Tutorials ----------
function markdownLite(md) {
  // Escape first, then apply a small safe subset of Markdown.
  const lines = esc(md || "").split("\n");
  let html = "", inList = false, inCode = false, codeBuf = [];
  const inline = (s) => s
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      if (inCode) { html += `<pre><code>${codeBuf.join("\n")}</code></pre>`; codeBuf = []; inCode = false; }
      else inCode = true;
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }
    const li = line.match(/^\s*[-*]\s+(.*)/);
    if (li) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${inline(li[1])}</li>`; continue; }
    if (inList) { html += "</ul>"; inList = false; }
    if (/^###\s/.test(line)) html += `<h3>${inline(line.replace(/^###\s/, ""))}</h3>`;
    else if (/^##\s/.test(line)) html += `<h2>${inline(line.replace(/^##\s/, ""))}</h2>`;
    else if (/^#\s/.test(line)) html += `<h2>${inline(line.replace(/^#\s/, ""))}</h2>`;
    else if (line.trim()) html += `<p>${inline(line)}</p>`;
  }
  if (inList) html += "</ul>";
  if (inCode) html += `<pre><code>${codeBuf.join("\n")}</code></pre>`;
  return html;
}

renderers.tutorials = async () => {
  const el = $("#section-tutorials");
  el.innerHTML = loading("Loading tutorials…");
  try {
    const snap = await getDocs(collection(db, "tutorials"));
    const tutorials = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.updatedAt?.toDate?.() || "").localeCompare(String(a.updatedAt?.toDate?.() || "")));
    el.innerHTML = `
      <div class="section-head"><div><h2>Tutorials</h2>
        <p>Draft → preview → publish. Nothing goes public until status is Published.</p></div>
        <button class="btn btn-primary" type="button" id="btn-new-tutorial">+ New tutorial</button></div>
      <div id="tutorial-form-slot"></div>
      ${tutorials.length ? `<div class="item-list">${tutorials.map((t) => `
        <div class="item"><div class="item-main">
          <div class="item-title">${esc(t.title || t.id)} ${badge(t.status)}</div>
          <div class="item-sub">/blog/${esc(t.id)}/ · ${esc(t.language || "bn")} · ${esc(t.category || "—")}<br>${esc(t.excerpt || "")}</div>
        </div><div class="item-actions">
          <button class="btn btn-small btn-ghost" type="button" data-edit-tutorial="${esc(t.id)}">Edit</button>
          <button class="btn btn-small btn-danger" type="button" data-del-tutorial="${esc(t.id)}">Delete</button>
        </div></div>`).join("")}</div>`
        : emptyState("No tutorials in Firestore yet", "Click “New tutorial” to write the first draft.")}`;
    $("#btn-new-tutorial").addEventListener("click", () => showTutorialForm(null));
    el.querySelectorAll("[data-edit-tutorial]").forEach((b) =>
      b.addEventListener("click", () => showTutorialForm(tutorials.find((t) => t.id === b.dataset.editTutorial))));
    el.querySelectorAll("[data-del-tutorial]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirmDelete(`tutorial “${b.dataset.delTutorial}”`)) return;
        try {
          await deleteDoc(doc(db, "tutorials", b.dataset.delTutorial));
          toast("Tutorial deleted."); renderers.tutorials();
        } catch (err) { toast(explainError(err), true); }
      }));
  } catch (err) { el.innerHTML = errBox(err); }
};

function showTutorialForm(t) {
  const slot = $("#tutorial-form-slot");
  slot.innerHTML = `<div class="card"><h2>${t ? "Edit tutorial" : "New tutorial"}</h2>
    <form class="admin-form" id="tutorial-form">
      ${field("Title", "title", t?.title || "", { required: true, full: true })}
      ${field("Slug (URL)", "slug", t?.id || "", { required: true, hint: "Example: google-flow-video-guide" })}
      ${selectField("Language", "language", t?.language || "bn", [["bn", "Bengali"], ["en", "English"]])}
      ${field("Category", "category", t?.category || "", { placeholder: "AI Video" })}
      ${field("Tags (comma separated)", "tags", (t?.tags || []).join(", "))}
      ${field("Excerpt", "excerpt", t?.excerpt || "", { type: "textarea", full: true })}
      ${field("Cover image URL", "coverImageUrl", t?.coverImageUrl || "", { type: "url" })}
      ${field("YouTube video ID (optional)", "youtubeId", t?.youtubeId || "")}
      ${field("Body (Markdown)", "bodyMarkdown", t?.bodyMarkdown || "",
        { type: "textarea", full: true, tall: true, hint: "## heading, **bold**, - list, `code`, [text](https://…)" })}
      ${field("SEO title", "seoTitle", t?.seo?.title || "")}
      ${field("SEO description", "seoDescription", t?.seo?.description || "")}
      ${checkField("Featured", "featured", !!t?.featured)}
      <div class="form-actions">
        <button class="btn btn-ghost" type="submit" data-save-status="draft">Save draft</button>
        <button class="btn btn-ghost" type="button" id="btn-preview-tutorial">Preview</button>
        <button class="btn btn-primary" type="submit" data-save-status="published">Publish</button>
        <button class="btn btn-ghost" type="button" id="btn-cancel-tutorial">Cancel</button>
      </div>
    </form>
    <div id="tutorial-preview"></div></div>`;
  slot.scrollIntoView({ behavior: "smooth", block: "start" });
  $("#btn-cancel-tutorial").addEventListener("click", () => { slot.innerHTML = ""; });
  $("#btn-preview-tutorial").addEventListener("click", () => {
    const f = formData($("#tutorial-form"));
    $("#tutorial-preview").innerHTML = `<div class="preview-box">
      ${f.coverImageUrl ? `<img src="${esc(f.coverImageUrl)}" alt="">` : ""}
      <h1>${esc(f.title || "Untitled")}</h1>
      <p><em>${esc(f.excerpt || "")}</em></p>
      ${markdownLite(f.bodyMarkdown)}</div>`;
    $("#tutorial-preview").scrollIntoView({ behavior: "smooth" });
  });
  $("#tutorial-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = e.submitter?.dataset.saveStatus || "draft";
    if (status === "published" && !window.confirm("Publish this tutorial? It becomes publicly readable.")) return;
    const f = formData(e.target);
    const slug = slugify(f.slug || f.title);
    try {
      const existing = await getDoc(doc(db, "tutorials", slug));
      await saveDoc(doc(db, "tutorials", slug), {
        slug, title: f.title.trim(), language: f.language, category: f.category.trim(),
        tags: f.tags.split(",").map((s) => s.trim()).filter(Boolean),
        excerpt: f.excerpt.trim(), coverImageUrl: f.coverImageUrl.trim(),
        youtubeId: f.youtubeId.trim(), bodyMarkdown: f.bodyMarkdown,
        seo: { title: f.seoTitle.trim(), description: f.seoDescription.trim() },
        featured: !!f.featured, status,
        ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
        ...(status === "published" ? { publishedAt: serverTimestamp() } : {}),
      });
      toast(status === "published" ? "Tutorial published." : "Draft saved.");
      renderers.tutorials();
    } catch (err) { toast(explainError(err), true); }
  });
}

// ---------- Vault ----------
renderers.vault = async () => {
  const el = $("#section-vault");
  el.innerHTML = loading("Loading vault…");
  try {
    const snap = await getDocs(collection(db, "vaultProjects"));
    const records = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    el.innerHTML = `
      <div class="section-head"><div><h2>Private developer vault</h2>
        <p>Only your admin account can read these records. Pointers only — never secret values.</p></div>
        <button class="btn btn-primary" type="button" id="btn-new-vault">+ Add record</button></div>
      <div class="alert alert-warn"><strong>Never enter passwords, tokens, API keys or recovery codes here.</strong>
        Write only where each secret is kept (for example “Drive: Android dev / LibraVault / Keys”).</div>
      <div id="vault-form-slot"></div>
      ${records.length ? `<div class="item-list">${records.map((v) => `
        <div class="item"><div class="item-main">
          <div class="item-title">${esc(v.name || v.id)} <span class="badge badge-gold">${esc(v.type || "project")}</span>
            <span class="badge badge-archived">${esc(v.status || "active")}</span></div>
          <div class="item-sub">
            ${v.hosting ? `Deploy: ${esc(v.hosting)}` : ""}${v.repo ? ` · Repo: ${esc(v.repo)}` : ""}
            ${v.firebaseProject ? ` · Firebase: ${esc(v.firebaseProject)}` : ""}
            ${v.domain ? `<br>Domain: ${esc(v.domain)}${v.domainExpiry ? ` (expires ${fmtDate(v.domainExpiry)})` : ""}` : ""}
            ${v.reminderDate ? `<br>Reminder: ${fmtDate(v.reminderDate)}` : ""}
          </div>
        </div><div class="item-actions">
          <button class="btn btn-small btn-ghost" type="button" data-edit-vault="${esc(v.id)}">Edit</button>
          <button class="btn btn-small btn-danger" type="button" data-del-vault="${esc(v.id)}">Delete</button>
        </div></div>`).join("")}</div>`
        : emptyState("Vault is empty", "Add your first project record — where it is deployed, its repo, Firebase project and accounts.")}`;
    $("#btn-new-vault").addEventListener("click", () => showVaultForm(null));
    el.querySelectorAll("[data-edit-vault]").forEach((b) =>
      b.addEventListener("click", () => showVaultForm(records.find((v) => v.id === b.dataset.editVault))));
    el.querySelectorAll("[data-del-vault]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirmDelete("this vault record")) return;
        try {
          await deleteDoc(doc(db, "vaultProjects", b.dataset.delVault));
          toast("Vault record deleted."); renderers.vault();
        } catch (err) { toast(explainError(err), true); }
      }));
  } catch (err) { el.innerHTML = errBox(err); }
};

function showVaultForm(v) {
  const slot = $("#vault-form-slot");
  slot.innerHTML = `<div class="card"><h2>${v ? "Edit vault record" : "Add vault record"}</h2>
    <div class="alert alert-warn"><strong>Pointer only:</strong> record where secrets live, never the secret itself.</div>
    <form class="admin-form" id="vault-form">
      ${field("Project name", "name", v?.name || "", { required: true, placeholder: "LibraVault" })}
      ${selectField("Type", "type", v?.type || "app",
        [["app", "App"], ["site", "Website"], ["channel", "Channel"], ["other", "Other"]])}
      ${selectField("Status", "status", v?.status || "active",
        [["active", "Active"], ["paused", "Paused"], ["archived", "Archived"]])}
      ${field("Deploy / hosting", "hosting", v?.hosting || "", { placeholder: "Cloudflare Pages + Google Play" })}
      ${field("Git repo", "repo", v?.repo || "", { placeholder: "MdjMiah/LibraVault (private/public)" })}
      ${field("Firebase project", "firebaseProject", v?.firebaseProject || "", { placeholder: "ebookmela-91093" })}
      ${field("Domain", "domain", v?.domain || "", { placeholder: "ebookmela.co.in" })}
      ${field("Domain expiry", "domainExpiry", v?.domainExpiry || "", { type: "date" })}
      ${field("Console account label", "consoleAccount", v?.consoleAccount || "",
        { hint: "Which account owns the console — label/email only, never the password." })}
      ${field("Monetization", "monetization", v?.monetization || "", { placeholder: "AdMob / AdSense / Razorpay status" })}
      ${field("Reminder date", "reminderDate", v?.reminderDate || "", { type: "date" })}
      ${field("Public URL", "publicUrl", v?.publicUrl || "", { type: "url" })}
      ${field("Credential pointer — label", "credentialLabel", v?.credentialPointer?.label || "",
        { placeholder: "Upload keystore" })}
      ${field("Credential pointer — where it is kept", "credentialLocation", v?.credentialPointer?.location || "",
        { placeholder: "Drive: Android dev / LibraVault / Keys - PRIVATE" })}
      ${field("Notes", "notes", v?.notes || "", { type: "textarea", full: true })}
      <div class="form-actions">
        <button class="btn btn-primary" type="submit">Save record</button>
        <button class="btn btn-ghost" type="button" id="btn-cancel-vault">Cancel</button>
      </div>
    </form></div>`;
  slot.scrollIntoView({ behavior: "smooth", block: "start" });
  $("#btn-cancel-vault").addEventListener("click", () => { slot.innerHTML = ""; });
  $("#vault-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = formData(e.target);
    const data = {
      name: f.name.trim(), type: f.type, status: f.status,
      hosting: f.hosting.trim(), repo: f.repo.trim(),
      firebaseProject: f.firebaseProject.trim(),
      domain: f.domain.trim(), domainExpiry: f.domainExpiry || null,
      consoleAccount: f.consoleAccount.trim(), monetization: f.monetization.trim(),
      reminderDate: f.reminderDate || null, publicUrl: f.publicUrl.trim(),
      credentialPointer: { label: f.credentialLabel.trim(), location: f.credentialLocation.trim() },
      notes: f.notes.trim(),
    };
    try {
      if (v) await saveDoc(doc(db, "vaultProjects", v.id), data);
      else await addDoc(collection(db, "vaultProjects"),
        { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      toast("Vault record saved."); renderers.vault();
    } catch (err) { toast(explainError(err), true); }
  });
}

// ---------- Media (URL manager; Spark has no Firebase Storage) ----------
async function getPublicSettings() {
  const snap = await getDoc(doc(db, "siteSettings", "public"));
  return snap.exists() ? snap.data() : {};
}
renderers.media = async () => {
  const el = $("#section-media");
  el.innerHTML = loading("Loading media…");
  try {
    const settings = await getPublicSettings();
    const media = Array.isArray(settings.mediaLibrary) ? settings.mediaLibrary : [];
    el.innerHTML = `
      <div class="section-head"><div><h2>Media</h2>
        <p>Image URL library for covers, icons and tutorial images.</p></div></div>
      <div class="alert alert-info"><strong>Why URLs, not uploads?</strong>
        Firebase's free Spark plan does not include file Storage, so images live as site assets
        (or any stable public URL) and are managed here by URL. Copy a URL and paste it into an
        app icon, tutorial cover or body. Direct upload can be added later with Cloudflare R2.</div>
      <div class="card"><h2>Add image URL</h2>
        <form class="admin-form" id="media-form">
          ${field("Image URL", "url", "", { type: "url", required: true, full: true, placeholder: "https://mdjmiah.pages.dev/assets/…" })}
          ${field("Alt text / label", "alt", "", { full: true, placeholder: "LibraVault cover" })}
          <div class="form-actions"><button class="btn btn-primary" type="submit">Add to library</button></div>
        </form></div>
      ${media.length ? `<div class="item-list">${media.map((m, i) => `
        <div class="item">
          <img class="media-thumb" src="${esc(m.url)}" alt="${esc(m.alt || "")}" loading="lazy"
               onerror="this.style.visibility='hidden'">
          <div class="item-main">
            <div class="item-title">${esc(m.alt || "Image")}</div>
            <div class="item-sub"><code>${esc(m.url)}</code></div>
          </div><div class="item-actions">
            <button class="btn btn-small btn-ghost" type="button" data-copy-media="${i}">Copy URL</button>
            <button class="btn btn-small btn-danger" type="button" data-del-media="${i}">Remove</button>
          </div></div>`).join("")}</div>`
        : emptyState("No images in the library yet", "Add an image URL above to reuse it across apps and tutorials.")}`;
    $("#media-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = formData(e.target);
      try {
        await saveDoc(doc(db, "siteSettings", "public"),
          { mediaLibrary: [...media, { url: f.url.trim(), alt: f.alt.trim() }] });
        toast("Image added."); renderers.media();
      } catch (err) { toast(explainError(err), true); }
    });
    el.querySelectorAll("[data-copy-media]").forEach((b) =>
      b.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(media[Number(b.dataset.copyMedia)].url); toast("Image URL copied."); }
        catch { toast("Copy failed — copy the URL manually.", true); }
      }));
    el.querySelectorAll("[data-del-media]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirmDelete("this media entry")) return;
        try {
          await saveDoc(doc(db, "siteSettings", "public"),
            { mediaLibrary: media.filter((_, i) => i !== Number(b.dataset.delMedia)) });
          toast("Media entry removed."); renderers.media();
        } catch (err) { toast(explainError(err), true); }
      }));
  } catch (err) { el.innerHTML = errBox(err); }
};

// ---------- Settings ----------
renderers.settings = async () => {
  const el = $("#section-settings");
  el.innerHTML = loading("Loading settings…");
  try {
    const s = await getPublicSettings();
    const social = Array.isArray(s.socialLinks)
      ? s.socialLinks.map((l) => `${l.label} | ${l.url}`).join("\n") : "";
    el.innerHTML = `
      <div class="section-head"><div><h2>Site settings</h2>
        <p>Public site identity. Saved to <code>siteSettings/public</code>.</p></div></div>
      <div class="card">
        <form class="admin-form" id="settings-form">
          ${field("Site name", "siteName", s.siteName || "MdjMiah — Developer Hub", { full: true })}
          ${field("Tagline", "tagline", s.tagline || "", { full: true })}
          ${field("Public contact email", "contactEmail", s.contactEmail || "", { type: "email" })}
          ${field("Announcement banner", "announcement", s.announcement || "",
            { hint: "Leave empty to hide the banner." })}
          ${field("Social links (one per line: Label | URL)", "socialLinks", social,
            { type: "textarea", full: true, placeholder: "YouTube | https://youtube.com/@…" })}
          ${field("Default SEO title", "seoTitle", s.seo?.title || "")}
          ${field("Default SEO description", "seoDescription", s.seo?.description || "")}
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Save settings</button>
          </div>
        </form></div>
      ${seedImportCard("btn-import-seed-2", "seed-import-status-2")}
      <div class="card"><h2>Backup</h2>
        <p class="card-sub">Download every app, update, tutorial, vault record and setting as one JSON file.
        Keep the backup in your private Drive.</p>
        <button class="btn btn-ghost" type="button" id="btn-export-2">Export JSON backup</button></div>`;
    $("#settings-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = formData(e.target);
      try {
        await saveDoc(doc(db, "siteSettings", "public"), {
          siteName: f.siteName.trim(), tagline: f.tagline.trim(),
          contactEmail: f.contactEmail.trim(), announcement: f.announcement.trim(),
          socialLinks: f.socialLinks.split("\n").map((line) => {
            const [label, ...rest] = line.split("|");
            return { label: (label || "").trim(), url: rest.join("|").trim() };
          }).filter((l) => l.label && l.url),
          seo: { title: f.seoTitle.trim(), description: f.seoDescription.trim() },
        });
        toast("Settings saved.");
      } catch (err) { toast(explainError(err), true); }
    });
    bindSeedImport("btn-import-seed-2", "seed-import-status-2");
    $("#btn-export-2").addEventListener("click", exportBackup);
  } catch (err) { el.innerHTML = errBox(err); }
};

// ---------- Export backup ----------
async function exportBackup() {
  const btn = $("#btn-export");
  btn.disabled = true;
  try {
    const plain = (d) => {
      const data = d.data();
      const out = { id: d.id };
      for (const [k, v] of Object.entries(data))
        out[k] = v?.toDate ? v.toDate().toISOString() : v;
      return out;
    };
    const appsSnap = await getDocs(collection(db, "apps"));
    const apps = [];
    for (const d of appsSnap.docs) {
      const ups = await getDocs(collection(db, "apps", d.id, "updates"));
      apps.push({ ...plain(d), updates: ups.docs.map(plain) });
    }
    const [tutorials, vault, settings] = await Promise.all([
      getDocs(collection(db, "tutorials")),
      getDocs(collection(db, "vaultProjects")),
      getDoc(doc(db, "siteSettings", "public")),
    ]);
    const backup = {
      exportedAt: new Date().toISOString(),
      project: firebaseConfig.projectId,
      apps,
      tutorials: tutorials.docs.map(plain),
      vaultProjects: vault.docs.map(plain),
      siteSettingsPublic: settings.exists() ? settings.data() : null,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `mdjmiah-hub-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Backup downloaded. Keep it in your private Drive.");
  } catch (err) { toast(explainError(err), true); }
  finally { btn.disabled = false; }
}
$("#btn-export").addEventListener("click", exportBackup);
