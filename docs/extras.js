// ======================================================================
// Èd pataje — nimewo WhatsApp, mesaj WhatsApp ak tèks notifikasyon yo.
// Itilize pa checkout.js, notifications.js ak admin.js.
// (Tèks nouvo yo isit la, pou nou pa bezwen manyen i18n.js.)
// ======================================================================
import { getLocale } from "./i18n.js";
import { getProduct } from "./catalog.js";

export const SITE_URL = "https://globalstoreht.onrender.com";
export const WA_REQUIRED = true; // false = nimewo WhatsApp lan vin opsyonèl nan paj achte a

// --- Lang aktyèl la ("fr" | "ht" | "en") ---------------------------------
export const currentLang = () => {
  let l = "";
  try { l = String(getLocale?.() || "").slice(0, 2).toLowerCase(); } catch {}
  if (!l) l = String(document.documentElement.lang || "fr").slice(0, 2).toLowerCase();
  return ["fr", "ht", "en"].includes(l) ? l : "fr";
};

// --- Tèks entèfas ----------------------------------------------------------
const UI = {
  fr: {
    "wa.label": "Numéro WhatsApp",
    "wa.optional": "facultatif",
    "wa.hint": "Pour vous prévenir quand votre commande est prête. Ex. : 43 88 20 21 ou +509 43 88 20 21",
    "wa.err": "Entrez un numéro WhatsApp valide (avec l'indicatif du pays si ce n'est pas Haïti).",
    "notif.title": "Notifications",
    "notif.empty": "Aucune notification pour le moment.",
    "notif.order": "votre commande",
    "notif.refund": "Le montant a été remis sur votre solde.",
    "notif.noLogin": "Inutile de vous connecter à l'application{app} avec le nom d'utilisateur et le mot de passe saisis à la commande.",
    "notif.paid.t": "Paiement confirmé",
    "notif.paid.x": "Votre paiement pour {name} est confirmé. Nous livrons votre commande très bientôt.",
    "notif.delivered.t": "Commande livrée ✓",
    "notif.delivered.x": "{name} : consultez les détails dans votre tableau de bord.",
    "notif.cancelled.t": "Commande annulée",
    "notif.cancelled.x": "{name} a été annulée.",
    "notif.payNo.t": "Paiement refusé",
    "notif.payNo.x": "Votre paiement pour {name} a été refusé. Vérifiez la référence et réessayez.",
    "notif.depOk.t": "Solde crédité ✓",
    "notif.depOk.x": "{amount} ajoutés à votre solde.",
    "notif.depNo.t": "Recharge refusée",
    "notif.depNo.x": "Votre recharge ({amount}) n'a pas pu être validée. Vérifiez les informations et réessayez.",
  },
  ht: {
    "wa.label": "Nimewo WhatsApp",
    "wa.optional": "opsyonèl",
    "wa.hint": "Pou nou ka avèti w lè kòmand lan pare. Egzanp : 43 88 20 21 oswa +509 43 88 20 21",
    "wa.err": "Mete yon nimewo WhatsApp ki valid (ak endikatif peyi a si se pa Ayiti).",
    "notif.title": "Notifikasyon",
    "notif.empty": "Pa gen notifikasyon pou kounye a.",
    "notif.order": "kòmand ou a",
    "notif.refund": "Lajan an remèt sou solde ou a.",
    "notif.noLogin": "Ou pa bezwen konekte sou aplikasyon an{app} ak non itilizatè ak modpas (oswa PIN) ou te mete nan kòmand lan.",
    "notif.paid.t": "Peman konfime",
    "notif.paid.x": "Peman pou {name} konfime. N ap livre kòmand lan talè.",
    "notif.delivered.t": "Kòmand livre ✓",
    "notif.delivered.x": "{name} : gade detay yo nan dashboard ou a.",
    "notif.cancelled.t": "Kòmand anile",
    "notif.cancelled.x": "{name} anile.",
    "notif.payNo.t": "Peman refize",
    "notif.payNo.x": "Peman pou {name} refize. Verifye referans lan epi eseye ankò.",
    "notif.depOk.t": "Solde kredite ✓",
    "notif.depOk.x": "{amount} ajoute sou solde ou a.",
    "notif.depNo.t": "Rechaj refize",
    "notif.depNo.x": "Rechaj la ({amount}) pa t ka valide. Verifye enfòmasyon yo epi eseye ankò.",
  },
  en: {
    "wa.label": "WhatsApp number",
    "wa.optional": "optional",
    "wa.hint": "So we can tell you when your order is ready. e.g. 43 88 20 21 or +509 43 88 20 21",
    "wa.err": "Enter a valid WhatsApp number (with the country code if outside Haiti).",
    "notif.title": "Notifications",
    "notif.empty": "No notifications yet.",
    "notif.order": "your order",
    "notif.refund": "The amount was returned to your balance.",
    "notif.noLogin": "No need to log in to the app{app} with the username and password (or PIN) you entered when ordering.",
    "notif.paid.t": "Payment confirmed",
    "notif.paid.x": "Your payment for {name} is confirmed. We'll deliver your order shortly.",
    "notif.delivered.t": "Order delivered ✓",
    "notif.delivered.x": "{name}: see the details in your dashboard.",
    "notif.cancelled.t": "Order cancelled",
    "notif.cancelled.x": "{name} was cancelled.",
    "notif.payNo.t": "Payment rejected",
    "notif.payNo.x": "Your payment for {name} was rejected. Check the reference and try again.",
    "notif.depOk.t": "Balance credited ✓",
    "notif.depOk.x": "{amount} added to your balance.",
    "notif.depNo.t": "Top-up rejected",
    "notif.depNo.x": "Your top-up ({amount}) could not be validated. Check the details and try again.",
  },
};

const fill = (s, p = {}) => s.replace(/\{(\w+)\}/g, (_, k) => (p[k] ?? ""));
export const X = (key, params, lang = currentLang()) => fill(UI[lang]?.[key] ?? UI.fr[key] ?? key, params);

// --- Non pake a (pa depann de i18n.js) ---------------------------------
const MONTH = { fr: ["mois", "mois"], ht: ["mwa", "mwa"], en: ["month", "months"] };
export function packLabel(v, lang = currentLang()) {
  if (!v) return "";
  if (v.type === "months") {
    const m = MONTH[lang] || MONTH.fr;
    return `${v.n} ${v.n === 1 ? m[0] : m[1]}`;
  }
  if (v.type === "usd") return `${v.amount} $`;
  return v.label || "";
}

// "Netflix — 1 mwa" nan lang yo bay la.
export function itemName(o, lang = currentLang()) {
  if (!o) return "";
  const v = getProduct(o.productId)?.variants.find((x) => x.id === o.variantId);
  const label = v ? packLabel(v, lang) : (o.amountUSD ? `${o.amountUSD} $` : (o.variantLabel || ""));
  return [o.product, label].filter(Boolean).join(" — ");
}

// --- Nòt "pa bezwen konekte" (abònman Netflix, Disney+...) ----------------------
// Kliyan an mete yon non itilizatè ak yon modpas/PIN nan kòmand lan : yo pa sèvi pou
// konekte sou aplikasyon an, kidonk nou ajoute yon nòt nan notifikasyon an ak nan mesaj WhatsApp la.
export const needsNoLoginNote = (o) =>
  !!o && o.kind === "subscription" && ["username", "password", "pin"].some((k) => o.fields?.[k]);
export const noLoginText = (product, lang = currentLang()) =>
  X("notif.noLogin", { app: product ? ` (${product})` : "" }, lang);

// --- Nimewo WhatsApp ----------------------------------------------------------
// Retounen sèlman chif yo ak kòd peyi a (egzanp "50943882021"), oswa null si li pa valid.
export function normalizeWhatsApp(input) {
  const raw = String(input ?? "").trim();
  if (!raw) return null;
  const hasPlus = raw.startsWith("+");
  let d = raw.replace(/\D/g, "");
  if (!d) return null;
  if (d.startsWith("00")) d = d.slice(2);            // 00509… → 509…
  else if (!hasPlus && d.length === 8) d = `509${d}`; // nimewo lokal ayisyen (8 chif)
  if (d.length < 8 || d.length > 15) return null;
  return d;
}

export function formatWhatsApp(d) {
  if (!d) return "";
  if (d.startsWith("509") && d.length === 11) return `+509 ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7, 9)} ${d.slice(9)}`;
  return `+${d}`;
}

export const waLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

// --- Mesaj WhatsApp admin lan voye bay kliyan an --------------------------------
// {order} = "votre commande Netflix — 1 mois" / "kòmand ou a (Netflix — 1 mwa)" / "your order …"
const ORDER_WORD = {
  fr: (i) => (i ? `votre commande ${i}` : "votre commande"),
  ht: (i) => (i ? `kòmand ou a (${i})` : "kòmand ou a"),
  en: (i) => (i ? `your order ${i}` : "your order"),
};
const HELLO = { fr: "Bonjour", ht: "Bonjou", en: "Hello" };
const MSG = {
  fr: {
    order_done: "{order} est livrée ✓. {note}Retrouvez les détails sur Global Store : {site}",
    order_paid: "votre paiement est confirmé ✓. Nous livrons {order} très bientôt. {note}Suivez-la ici : {site}",
    order_verif: "nous avons bien reçu votre paiement pour {order}. Nous le vérifions et revenons vers vous. Suivi : {site}",
    order_unpaid: "{order} est créée mais pas encore payée. Terminez le paiement ici : {site}",
    order_cancel: "{order} a été annulée. Détails : {site}",
    pay_no: "nous n'avons pas pu valider votre paiement pour {order}. Vérifiez la référence et réessayez ici : {site}",
    dep_ok: "votre recharge de {amount} est créditée sur votre solde ✓. Connectez-vous : {site}",
    dep_wait: "nous avons reçu votre demande de recharge de {amount}. Vérification en cours. Suivi : {site}",
    dep_no: "votre recharge de {amount} n'a pas pu être validée. Vérifiez les informations et réessayez : {site}",
  },
  ht: {
    order_done: "{order} livre ✓. {note}Wè detay yo sou Global Store : {site}",
    order_paid: "peman ou a konfime ✓. N ap livre {order} talè. {note}Swiv li la : {site}",
    order_verif: "nou resevwa peman ou a pou {order}. N ap verifye l epi n ap tounen sou ou. Swiv li la : {site}",
    order_unpaid: "{order} kreye, men li poko peye. Fini peman an isit la : {site}",
    order_cancel: "{order} anile. Detay yo : {site}",
    pay_no: "nou pa t ka valide peman ou a pou {order}. Verifye referans lan epi eseye ankò isit la : {site}",
    dep_ok: "rechaj la ({amount}) kredite sou solde ou a ✓. Konekte isit la : {site}",
    dep_wait: "nou resevwa demann rechaj la ({amount}). N ap verifye l. Swiv li isit la : {site}",
    dep_no: "nou pa t ka valide rechaj la ({amount}). Verifye enfòmasyon yo epi eseye ankò : {site}",
  },
  en: {
    order_done: "{order} has been delivered ✓. {note}See the details on Global Store: {site}",
    order_paid: "your payment is confirmed ✓. We'll deliver {order} shortly. {note}Follow it here: {site}",
    order_verif: "we received your payment for {order}. We're verifying it and will get back to you. Track it here: {site}",
    order_unpaid: "{order} is created but not paid yet. Complete the payment here: {site}",
    order_cancel: "{order} has been cancelled. Details: {site}",
    pay_no: "we couldn't validate your payment for {order}. Check the reference and try again here: {site}",
    dep_ok: "your top-up of {amount} has been credited to your balance ✓. Log in: {site}",
    dep_wait: "we received your top-up request of {amount}. Verification in progress. Track it here: {site}",
    dep_no: "we couldn't validate your top-up of {amount}. Check the details and try again: {site}",
  },
};

export function buildMessage(kind, lang, { name, item, amount, site = SITE_URL, product, noLogin } = {}) {
  const l = MSG[lang] ? lang : "ht";
  const greet = name ? `${HELLO[l]} ${name},` : `${HELLO[l]},`;
  const note = noLogin ? `${noLoginText(product, l)} ` : "";
  const body = fill(MSG[l][kind] || MSG[l].order_paid, { order: ORDER_WORD[l](item), amount, site, note });
  return `${greet} ${body}`;
}