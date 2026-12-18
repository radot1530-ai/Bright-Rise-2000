// ======================================================================
// Notifikasyon kliyan — klòch nan en-tèt la + mesaj ki parèt an dirèk
// lè yon peman konfime, yon kòmand livre/anile, oswa yon rechaj fèt.
// Mete sèlman : <script type="module" src="notifications.js"></script>
// (nan nenpòt paj ki gen yon ".topbar-extra", egzanp dashboard.html).
// ======================================================================
import { formatPrice, getCurrency } from "./catalog.js";
import { onLangChange, getLocale } from "./i18n.js";
import { X, itemName, needsNoLoginNote, noLoginText } from "./extras.js";

const firebaseConfig = {
  apiKey: "AIzaSyDxN2jYclFAeSh9tMvkoeZCTsFvWNQYOzA",
  authDomain: "ns4supportplus.firebaseapp.com",
  projectId: "ns4supportplus",
  storageBucket: "ns4supportplus.firebasestorage.app",
  messagingSenderId: "1072291248908",
  appId: "1:1072291248908:web:711d01129b833847c5a729",
  measurementId: "G-DEYNQ8GQ9B"
};

const PAID = "payé";
const DONE = "livré";
const CANCEL = "annulé";

const ms = (v) => (v?.toMillis ? v.toMillis() : Number(v) || 0);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAY48 = 48 * 3600 * 1000;

// --- Eta ---------------------------------------------------------------------
const state = { orders: [], deposits: [], payments: [] };
const ready = { orders: false, deposits: false, payments: false };
const known = new Set(); // evènman nou deja wè (pou nou pa fè toast sou sa ki te la deja)
let initialized = false;
let events = [];
let uid = null;
let seen = 0;
let open = false;
let bell, badge, panel, toasts;

// --- Evènman ----------------------------------------------------------------------
function buildEvents() {
  const out = [];
  const orderById = new Map(state.orders.map((o) => [o.id, o]));

  for (const o of state.orders) {
    const base = ms(o.updatedAt) || ms(o.createdAt);
    if (o.status === PAID && o.paidWith !== "balance") {
      // Si kliyan an peye ak solde li, li konnen deja : nou pa notifye.
      out.push({ id: `o:${o.id}:paid`, t: ms(o.paidAt) || base, kind: "paid", o });
    } else if (o.status === DONE || o.status === "ok") {
      out.push({ id: `o:${o.id}:done`, t: ms(o.deliveredAt) || base, kind: "delivered", o });
    } else if (o.status === CANCEL) {
      out.push({ id: `o:${o.id}:cancel`, t: ms(o.cancelledAt) || base, kind: "cancelled", o });
    }
  }
  for (const p of state.payments) {
    if (p.status === "refusé") {
      out.push({ id: `p:${p.id}:no`, t: ms(p.rejectedAt) || ms(p.createdAt), kind: "payNo", o: orderById.get(p.orderId) });
    }
  }
  for (const d of state.deposits) {
    if (d.status === "crédité") out.push({ id: `d:${d.id}:ok`, t: ms(d.creditedAt) || ms(d.createdAt), kind: "depOk", d });
    else if (d.status === "refusé") out.push({ id: `d:${d.id}:no`, t: ms(d.rejectedAt) || ms(d.createdAt), kind: "depNo", d });
  }
  return out.sort((a, b) => b.t - a.t);
}

// Abònman : "ou pa bezwen konekte sou aplikasyon an ak non itilizatè/modpas ou te mete a".
const loginNote = (e) => (e.o && needsNoLoginNote(e.o) ? ` ${noLoginText(e.o.product)}` : "");

// Tèks la bati nan moman an, kidonk li swiv lang aktyèl la.
function describe(e) {
  const name = (e.o && itemName(e.o)) || X("notif.order");
  const amount = e.d ? formatPrice(Number(e.d.amount) || 0, getCurrency()) : "";
  switch (e.kind) {
    case "paid": return { tone: "info", icon: "✓", title: X("notif.paid.t"), text: X("notif.paid.x", { name }) + loginNote(e) };
    case "delivered": return { tone: "ok", icon: "✓", title: X("notif.delivered.t"), text: X("notif.delivered.x", { name }) + loginNote(e) };
    case "cancelled": return {
      tone: "bad", icon: "✕", title: X("notif.cancelled.t"),
      text: X("notif.cancelled.x", { name }) + (e.o?.refunded ? ` ${X("notif.refund")}` : ""),
    };
    case "payNo": return { tone: "bad", icon: "✕", title: X("notif.payNo.t"), text: X("notif.payNo.x", { name }) };
    case "depOk": return { tone: "ok", icon: "+", title: X("notif.depOk.t"), text: X("notif.depOk.x", { amount }) };
    case "depNo": return { tone: "bad", icon: "✕", title: X("notif.depNo.t"), text: X("notif.depNo.x", { amount }) };
    default: return { tone: "ok", icon: "•", title: "", text: "" };
  }
}

const fmtTime = (t) => {
  try {
    return new Date(t).toLocaleString(getLocale?.() || undefined, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch { return new Date(t).toLocaleString(); }
};

// --- Rendu --------------------------------------------------------------------------
function renderBadge() {
  const n = events.filter((e) => e.t > seen).length;
  badge.hidden = n === 0 || open;
  badge.textContent = n > 9 ? "9+" : String(n);
}

let seenAtOpen = 0;
function renderPanel() {
  const rows = events.slice(0, 20).map((e) => {
    const d = describe(e);
    return `<div class="gs-item ${d.tone}${e.t > seenAtOpen ? " new" : ""}">
      <span class="gs-ic ${d.tone}" aria-hidden="true">${d.icon}</span>
      <div><b>${esc(d.title)}</b><p>${esc(d.text)}</p><small>${esc(fmtTime(e.t))}</small></div>
    </div>`;
  }).join("");
  panel.innerHTML = `<div class="gs-ph">${esc(X("notif.title"))}</div>${rows || `<p class="gs-empty">${esc(X("notif.empty"))}</p>`}`;
}

function showToast(e) {
  const d = describe(e);
  const el = document.createElement("div");
  el.className = `gs-toast ${d.tone}`;
  el.setAttribute("role", "status");
  el.innerHTML = `<span class="gs-ic ${d.tone}" aria-hidden="true">${d.icon}</span><div><b>${esc(d.title)}</b><p>${esc(d.text)}</p></div>`;
  const remove = () => el.remove();
  el.addEventListener("click", () => { remove(); openPanel(); });
  toasts.append(el);
  setTimeout(remove, 8000);
}

function openPanel() {
  seenAtOpen = seen;
  seen = Date.now();
  try { localStorage.setItem(`gs_notif_seen_${uid}`, String(seen)); } catch {}
  open = true;
  panel.hidden = false;
  bell.setAttribute("aria-expanded", "true");
  renderPanel();
  renderBadge();
}
function closePanel() {
  open = false;
  panel.hidden = true;
  bell.setAttribute("aria-expanded", "false");
  renderBadge();
}

function refresh() {
  events = buildEvents();
  if (Object.values(ready).every(Boolean)) {
    if (!initialized) {
      events.forEach((e) => known.add(e.id));
      initialized = true;
    } else {
      for (const e of events) {
        if (known.has(e.id)) continue;
        known.add(e.id);
        showToast(e);
        if (open) { seen = Date.now(); try { localStorage.setItem(`gs_notif_seen_${uid}`, String(seen)); } catch {} }
      }
    }
  }
  renderBadge();
  if (open) renderPanel();
}

// --- Montaj (klòch + panno + toast) ------------------------------------------------
const CSS = `
.gs-bell{position:relative;width:38px;height:38px;border-radius:50%;border:1px solid #555;background:transparent;color:var(--fg,#fff);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none;padding:0;transition:border-color .15s,color .15s}
.gs-bell:hover{border-color:#60a5fa;color:#60a5fa}
.gs-bell svg{width:18px;height:18px}
.gs-badge{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4444;color:#fff;font:700 .7rem/18px var(--f,sans-serif);text-align:center;box-shadow:0 0 0 2px var(--bg,#000)}
.gs-badge[hidden]{display:none}
.gs-panel{position:fixed;z-index:60;top:calc(env(safe-area-inset-top,0px) + 66px);right:12px;width:min(92vw,380px);max-height:70vh;overflow:auto;background:var(--bg,#000);color:var(--fg,#fff);border:1px solid #3a3a3a;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.6)}
.gs-panel[hidden]{display:none}
.gs-ph{position:sticky;top:0;background:var(--bg,#000);padding:14px 16px;font-weight:700;border-bottom:1px solid var(--line,#2a2a2a)}
.gs-item{display:flex;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line,#2a2a2a);border-left:3px solid transparent}
.gs-item:last-child{border-bottom:0}
.gs-item.ok{border-left-color:#22c55e}
.gs-item.info{border-left-color:#3b82f6}
.gs-item.bad{border-left-color:#ef4444}
.gs-item.ok.new{background:rgba(34,197,94,.10)}
.gs-item.info.new{background:rgba(59,130,246,.10)}
.gs-item.bad.new{background:rgba(239,68,68,.10)}
.gs-item b{font-size:.95rem}
.gs-item p{color:var(--mute,#9a9a9a);font-size:.88rem;margin:2px 0 4px;line-height:1.4}
.gs-item small{color:var(--mute,#9a9a9a);font-size:.76rem}
.gs-ic{flex:none;width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.9rem;color:#fff;background:#16a34a}
.gs-ic.info{background:#2563eb}
.gs-ic.bad{background:#dc2626}
.gs-empty{padding:28px 16px;text-align:center;color:var(--mute,#9a9a9a)}
.gs-toasts{position:fixed;z-index:70;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 12px;pointer-events:none}
.gs-toast{pointer-events:auto;width:100%;max-width:420px;display:flex;gap:12px;padding:12px 14px;border-radius:14px;background:#fff;color:#000;border-left:6px solid #16a34a;box-shadow:0 10px 30px rgba(0,0,0,.5);cursor:pointer;animation:gs-in .25s ease-out}
.gs-toast.info{border-left-color:#2563eb}
.gs-toast.bad{border-left-color:#dc2626}
.gs-toast b{color:#111}
.gs-toast p{margin:2px 0 0;font-size:.86rem;line-height:1.4;color:#404040}
@keyframes gs-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.gs-toast{animation:none}}
`;

const BELL_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`;

function mount() {
  const bar = document.querySelector(".topbar-extra");
  if (!bar || document.getElementById("gsBell")) return !!bar;

  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.append(style);

  bell = document.createElement("button");
  bell.id = "gsBell";
  bell.type = "button";
  bell.className = "gs-bell";
  bell.setAttribute("aria-haspopup", "true");
  bell.setAttribute("aria-expanded", "false");
  bell.innerHTML = `${BELL_SVG}<span class="gs-badge" hidden></span>`;
  badge = bell.querySelector(".gs-badge");
  bar.insertBefore(bell, bar.querySelector(".user-box") || null);

  panel = document.createElement("div");
  panel.className = "gs-panel";
  panel.hidden = true;
  document.body.append(panel);

  toasts = document.createElement("div");
  toasts.className = "gs-toasts";
  toasts.setAttribute("aria-live", "polite");
  document.body.append(toasts);

  const label = () => bell.setAttribute("aria-label", X("notif.title"));
  label();
  onLangChange(() => { label(); if (open) renderPanel(); });

  bell.addEventListener("click", () => (open ? closePanel() : openPanel()));
  document.addEventListener("click", (e) => {
    if (open && !panel.contains(e.target) && !bell.contains(e.target)) closePanel();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) closePanel(); });
  return true;
}

// --- Done an dirèk ---------------------------------------------------------------------
function listen(F, db) {
  const watch = (name) => {
    const q = F.query(F.collection(db, name), F.where("uid", "==", uid));
    F.onSnapshot(q, (snap) => {
      state[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      ready[name] = true;
      refresh();
    }, (err) => {
      console.warn(`Notifikasyon : pa ka li ${name}`, err.code);
      ready[name] = true;
      refresh();
    });
  };
  ["orders", "deposits", "payments"].forEach(watch);
}

async function start() {
  const { initializeApp, getApps, getApp } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js");
  const A = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js");
  const F = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");

  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  const db = F.getFirestore(app);

  A.onAuthStateChanged(auth, (user) => {
    if (!user || uid === user.uid) return;
    if (!mount()) return; // paj sa a pa gen en-tèt ak ".topbar-extra"
    uid = user.uid;
    let stored = null;
    try { stored = localStorage.getItem(`gs_notif_seen_${uid}`); } catch {}
    // Premye fwa : nou konsidere evènman 48 dènye èdtan yo kòm pa li.
    seen = stored ? Number(stored) : Date.now() - DAY48;
    listen(F, db);
  });
}

start();
