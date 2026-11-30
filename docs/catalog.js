// ======================================================================
// Katalòg pataje (pwodui, lajan, mwayen rechaj) — Global Store
// Itilize pa index.html, dashboard.html ak checkout.html.
// ======================================================================
import { t, getLocale } from "./i18n.js";

// --- Taux --------------------------------------------------------------
export const USD_HTG = 144; // 1 $ = 144 HTG

// --- Devises -----------------------------------------------------------
export const CURRENCIES = {
  HTG: { label: "HTG", name: "Gourde haïtienne", rate: 1, decimals: 0 },
  USD: { label: "USD", name: "Dollar américain", rate: 1 / USD_HTG, decimals: 2 },
  EUR: { label: "EUR", name: "Euro", rate: 1 / 149.0, decimals: 2 },
  FCFA: { label: "FCFA", name: "Franc CFA", rate: 4.403, decimals: 0 },
};

const CURRENCY_KEY = "gs_currency";
export const getCurrency = () => {
  try { return localStorage.getItem(CURRENCY_KEY) || "HTG"; } catch { return "HTG"; }
};
export const setCurrency = (code) => {
  try { localStorage.setItem(CURRENCY_KEY, code); } catch {}
};

export function formatPrice(amountHTG, code = getCurrency()) {
  const c = CURRENCIES[code] || CURRENCIES.HTG;
  const value = amountHTG * c.rate;
  const formatted = new Intl.NumberFormat(getLocale(), {
    minimumFractionDigits: c.decimals,
    maximumFractionDigits: c.decimals,
  }).format(value);
  return `${formatted} ${c.label}`;
}

export function wireCurrencySelect(selectEl, renderFn) {
  if (!selectEl) return;
  selectEl.innerHTML = Object.entries(CURRENCIES)
    .map(([code, c]) => `<option value="${code}" title="${c.name}">${c.label}</option>`)
    .join("");
  selectEl.value = getCurrency();
  renderFn(getCurrency());
  selectEl.addEventListener("change", () => {
    setCurrency(selectEl.value);
    renderFn(selectEl.value);
  });
}

// --- Icônes (fallback si l'image ne charge pas) ------------------------
export const ICONS = {
  giftcard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="1"/><path d="M3 12h18"/><path d="M12 8v12"/><path d="M12 8c-1.5-3-5.5-3-5.5 0S10.5 11 12 8z"/><path d="M12 8c1.5-3 5.5-3 5.5 0S13.5 11 12 8z"/></svg>`,
  game: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="18.5" cy="14" r="1" fill="currentColor" stroke="none"/></svg>`,
  wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1" fill="currentColor" stroke="none"/></svg>`,
  card: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/></svg>`,
  visa: `<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="#fff"/><text x="60" y="52" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="30" fill="#000" letter-spacing="1">VISA</text></svg>`,
};

// Rann HTML ikòn nan : imaj lokal la, ak SVG kòm rezèv (CSS kache SVG a si imaj la chaje).
export const iconHTML = (item, fallbackIcon = "card") =>
  `${item.img ? `<img src="${item.img}" alt="${item.name}" loading="lazy" decoding="async" onerror="this.remove()">` : ""}${ICONS[item.icon] || ICONS[fallbackIcon]}`;

// --- Chan ki nesesè selon tip pwodui a ---------------------------------
// label = kle tradiksyon (i18n.js)
export const FIELD_SETS = {
  giftcard: [
    { id: "email", label: "f.email", type: "email", required: true },
    { id: "note", label: "f.note", type: "text", required: false },
  ],
  topup: [
    { id: "playerId", label: "f.playerId", type: "text", required: true },
    { id: "playerName", label: "f.playerName", type: "text", required: false },
  ],
  meru: [
    { id: "identifier", label: "f.meruId", type: "text", required: true },
    { id: "note", label: "f.note", type: "text", required: false },
  ],
  wise: [
    { id: "identifier", label: "f.wiseId", type: "text", required: true },
    { id: "note", label: "f.note", type: "text", required: false },
  ],
  // Abònman (Netflix, Prime Video, Disney+). modes = nan ki mòd chan an parèt :
  //  • "new"     = nouvo kont pèsonèl     → non itilizatè + kòd PIN (4 chif). Pa gen e-mail, pa gen modpas.
  //  • "profile" = pwofil sou kont pataje (Netflix) → e-mail kontak (opsyonèl) + non pwofil + modpas / PIN pwofil.
  //  • "renew"   = renouvle kont ki egziste    → e-mail + modpas kont lan.
  subscription: [
    { id: "email", label: "f.subEmail", labelByMode: { profile: "f.contactEmail" }, type: "email", required: true, optionalIn: ["profile"], modes: ["profile", "renew"] },
    { id: "username", label: "f.subUser", labelByMode: { profile: "f.profileName" }, type: "text", required: true, modes: ["new", "profile"] },
    { id: "pin", label: "f.subPin", type: "password", inputmode: "numeric", maxlength: 4, pattern: "[0-9]{4}", patternErr: "co.badPin", required: true, modes: ["new"] },
    { id: "password", label: "f.subPassRenew", labelByMode: { profile: "f.profilePin" }, type: "password", required: true, modes: ["profile", "renew"] },
  ],
};

export const SUB_MODES = ["new", "renew"];
export const SUB_MODES_NETFLIX = ["profile", "new", "renew"]; // Netflix ak Disney+ : kont pataje (profile) + kont pèsonèl (new, renew)

// --- Pake yo -------------------------------------------------------------
const usd = (n) => Math.round(n * USD_HTG);
const months = (list) => list.map(([n, priceHTG]) => ({ id: `${n}m`, group: "sub", type: "months", n, priceHTG }));
const usdCards = (list) => list.map((n) => ({ id: `${n}usd`, group: "gift", type: "usd", amount: n, priceHTG: usd(n) }));
const raw = (list) => list.map(([id, label, priceHTG]) => ({ id, type: "raw", label, priceHTG }));

// Pri abònman pa mwa an HTG : [mwa, pri].
// Netflix ak Disney+ gen 3 mòd, ak pri pa mòd :
//  • new     = nouvo kont pèsonèl     → 1 mwa 1300, 2 mwa 2300, 3 mwa 3500 (pa gen 6 ni 12 mwa)
//  • profile = pwofil sou kont pataje → Netflix 500/mwa, Disney+ 450/mwa
//  • renew   = renouvle kont mwen     → MENM pri ak pwofil sou kont pataje a
// ⚠ Prime Video : pri PWOVIZWA. Chanje yo isit la.
const PERSONAL_NEW = [[1, 1300], [2, 2300], [3, 3500]];
const NETFLIX_SHARED = [[1, 500], [2, 1000], [3, 1500], [6, 3000], [12, 6000]];
const DISNEY_SHARED = [[1, 450], [2, 900], [3, 1350], [6, 2700], [12, 5400]];
const SUB_PRICES = {
  netflix: { "new": PERSONAL_NEW, "profile": NETFLIX_SHARED, "renew": NETFLIX_SHARED },
  disney: { "new": PERSONAL_NEW, "profile": DISNEY_SHARED, "renew": DISNEY_SHARED },
  primeVideo: [[1, 450], [2, 900], [3, 1350], [6, 2700], [12, 5400]],
};

// Bati pake abònman yo pa mòd : chak pake gen yon pri pa mòd (priceByMode) ak lis mòd
// kote li disponib (modes). Yon dire ki egziste nan kèk mòd sèlman pa parèt nan lòt yo.
// priceHTG = pri default (nouvo kont pèsonèl si li egziste).
const MODE_ORDER = ["new", "renew", "profile"];
function monthsByMode(byMode) {
  const modes = MODE_ORDER.filter((m) => byMode[m]);
  const counts = [...new Set(modes.flatMap((m) => byMode[m].map(([n]) => n)))].sort((a, b) => a - b);
  return counts.map((n) => {
    const priceByMode = {};
    modes.forEach((m) => {
      const row = byMode[m].find(([k]) => k === n);
      if (row) priceByMode[m] = row[1];
    });
    const avail = Object.keys(priceByMode);
    return { id: `${n}m`, group: "sub", type: "months", n, priceHTG: priceByMode[avail[0]], priceByMode, modes: avail };
  });
}

// Montan lib pou Méru, Wise ak Apple : minimòm 5 $, maksimòm 100 $.
const CUSTOM_USD = { minUSD: 5, maxUSD: 100, presets: [5, 10, 25, 50, 100] };

// --- Katalòg ---------------------------------------------------------------
export const PRODUCTS = [
  // ---- Abònman (pa mwa) — kat kado yo apa pi ba a ----
  {
    id: "netflix", kind: "subscription", name: "Netflix", catKeys: ["cat.sub"], icon: "card", img: "netflix.png",
    fields: FIELD_SETS.subscription, modes: SUB_MODES_NETFLIX,
    variants: monthsByMode(SUB_PRICES.netflix),
  },
  {
    id: "prime-video", kind: "subscription", name: "Prime Video", catKeys: ["cat.sub"], icon: "card", img: "primevideo.jpg",
    fields: FIELD_SETS.subscription, modes: SUB_MODES,
    variants: months(SUB_PRICES.primeVideo),
  },
  {
    id: "disney", kind: "subscription", name: "Disney+", catKeys: ["cat.sub"], icon: "card", img: "disney.png",
    fields: FIELD_SETS.subscription, modes: SUB_MODES_NETFLIX, // kont pataje + pèsonèl, tankou Netflix
    variants: monthsByMode(SUB_PRICES.disney),
  },
  // ---- Kat kado (Netflix, Visa, Apple) ----
  {
    id: "netflix-card", kind: "giftcard", name: "Netflix", catKeys: ["cat.gift"], icon: "giftcard", img: "kadonetflix.jpg",
    fields: FIELD_SETS.giftcard,
    variants: usdCards([15, 25, 50, 100]),
  },
  {
    id: "visa", kind: "giftcard", name: "Visa", catKeys: ["cat.gift"], icon: "visa", img: null,
    fields: FIELD_SETS.giftcard,
    variants: usdCards([10, 25, 50, 100]),
  },
  {
    id: "apple-card", kind: "giftcard", name: "Apple", catKeys: ["cat.gift"], icon: "giftcard", img: "apple.jpg",
    fields: FIELD_SETS.giftcard,
    custom: CUSTOM_USD, // montan lib 5 $ – 100 $
    variants: [],
  },
  // ---- Jwèt ----
  // Free Fire : pri yo bay pa itilizatè a.
  {
    id: "free-fire", kind: "topup", name: "Free Fire", catKeys: ["cat.diamonds"], icon: "game", img: "freefire.jpg",
    fields: FIELD_SETS.topup,
    variants: raw([
      ["110", "110 💎", 160],
      ["210", "210 💎", 320],
      ["341", "341 💎", 480],
      ["520", "520 + 52 💎", 800],
      ["1060", "1060 + 106 💎", 1600],
      ["2180", "2180 + 218 💎", 3200],
      ["5600", "5600 + 560 💎", 8000],
    ]),
  },
  {
    id: "pubg", kind: "topup", name: "PUBG", catKeys: ["cat.uc"], icon: "game", img: "pubg.jpg",
    fields: FIELD_SETS.topup,
    variants: raw([["60", "60 UC", 150], ["325", "325 UC", 750], ["660", "660 UC", 1500], ["1800", "1800 UC", 3750]]),
  },
  {
    id: "efootball", kind: "topup", name: "eFootball", catKeys: ["cat.coins"], icon: "game", img: "efootball.png",
    fields: FIELD_SETS.topup,
    variants: raw([["125", "125 coins", 150], ["250", "250 coins", 300], ["525", "525 coins", 600], ["1050", "1050 coins", 1150]]),
  },
  {
    id: "dls", kind: "topup", name: "DLS", catKeys: ["cat.diamonds"], icon: "game", img: "dls.jpg",
    fields: FIELD_SETS.topup,
    variants: raw([["140", "140 💎", 150], ["300", "300 💎", 300], ["700", "700 💎", 650]]),
  },
  // ---- Pòtfèy (montan lib 5 $ – 100 $) ----
  {
    id: "meru", kind: "wallet", name: "Méru", catKeys: ["cat.topup"], icon: "wallet", img: "meru.png",
    fields: FIELD_SETS.meru,
    custom: CUSTOM_USD,
    variants: [],
  },
  {
    id: "wise", kind: "wallet", name: "Wise", catKeys: ["cat.topup"], icon: "wallet", img: "wise.jpg",
    fields: FIELD_SETS.wise,
    custom: CUSTOM_USD,
    variants: [],
  },
];

export const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
// Chan ki aplike selon mòd la (nouvo kont / renouvle) ak etikèt li.
export const fieldsFor = (p, mode) => p.fields.filter((f) => !f.modes || !p.modes || f.modes.includes(mode));
export const isRequired = (f, mode) => !!f.required && !(f.optionalIn || []).includes(mode);
export const fieldLabel = (f, mode) => t(f.labelByMode?.[mode] || f.label);

export const catLabel = (p) => p.catKeys.map((k) => t(k)).join(" · ");

export function variantLabel(v, lang) {
  if (v.type === "months") return t(v.n === 1 ? "v.month.one" : "v.month.other", { n: v.n }, lang);
  if (v.type === "usd") return `${v.amount} $`;
  return v.label;
}

export const customPriceHTG = (amountUSD) => Math.round(amountUSD * USD_HTG);

// Pri yon pake selon mòd la (kont pèsonèl / pataje). Si pa gen priceByMode, se priceHTG.
export const variantPriceHTG = (v, mode) => v.priceByMode?.[mode] ?? v.priceHTG;
// Pake ki disponib nan yon mòd (si mòd la pa bay, tout pake yo).
export const variantsFor = (p, mode) => p.variants.filter((v) => !mode || !v.modes || v.modes.includes(mode));

export function cheapestPriceHTG(p) {
  if (p.custom) return customPriceHTG(p.custom.minUSD);
  const prices = (v) => (v.priceByMode ? Object.values(v.priceByMode) : [v.priceHTG]);
  return Math.min(...p.variants.flatMap(prices));
}

// --- Moyens de recharge du solde -----------------------------------------
export const PAYMENT_METHODS = [
  {
    id: "moncash", name: "MonCash", sub: "Digicel", img: "moncash.jpg",
    number: "+509 00 00 0000",
  },
  {
    id: "natcash", name: "NatCash", sub: "Natcom", img: "natcash.png",
    number: "+509 43 88 2021",
  },
];

// --- Rendu du catalogue en grille -----------------------------------------
export function renderProducts(container, currencyCode, hrefFor) {
  container.innerHTML = PRODUCTS.map((p) => `
    <a class="product-card" href="${hrefFor(p)}">
      <span class="product-icon">${iconHTML(p)}</span>
      <span class="product-body">
        <span class="product-name">${p.name}</span>
        <span class="product-cat">${catLabel(p)}</span>
        <span class="product-price">${t("product.from")} ${formatPrice(cheapestPriceHTG(p), currencyCode)}</span>
      </span>
    </a>`).join("");
}

// --- Rendu des moyens de recharge -----------------------------------------
export function renderPaymentMethods(container, onSelect) {
  container.innerHTML = PAYMENT_METHODS.map((m) => `
    <button class="pay-card" data-id="${m.id}" type="button">
      <span class="pay-icon">${iconHTML(m, "wallet")}</span>
      <span class="pay-text">
        <span class="pay-name">${m.name}</span>
        <span class="pay-sub">${m.sub}</span>
      </span>
    </button>`).join("");
  container.querySelectorAll(".pay-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll(".pay-card").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      onSelect(PAYMENT_METHODS.find((m) => m.id === btn.dataset.id));
    });
  });
}

// --- Bouton "Kopye" ---------------------------------------------------------
export function wireCopy(btn, getText) {
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(getText()); } catch { return; }
    btn.textContent = t("common.copied");
    setTimeout(() => { btn.textContent = t("common.copy"); }, 1500);
  });
}