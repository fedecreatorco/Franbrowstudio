import { T } from "./i18n.js";
import { CONFIG } from "./config.js";
import { beautyMatch, leadStage } from "./engine.js";

const STORE = "rbx_state_v2";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const params = new URLSearchParams(location.search);
const IMG_V = "20261205"; // Cambiar al reemplazar fotos: el navegador las guarda 7 días.
const IMG = (n) => `assets/img/${n}.jpg?v=${IMG_V}`;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let S = load() || fresh();
function fresh() {
  return { id: uid(), lang: (navigator.language || "en").toLowerCase().startsWith("es") ? "es" : "en", screen: "welcome", history: [],
    fullName: "", phone: "", email: "", contactConsent: false, marketingConsent: false,
    treatmentInterest: null, brow: {}, lips: {}, purchaseIntent: null, saved: false,
    eventSource: params.get("src") || CONFIG.DEFAULT_SOURCE };
}
function load() { try { return JSON.parse(sessionStorage.getItem(STORE)); } catch { return null; } }
function save() { try { sessionStorage.setItem(STORE, JSON.stringify(S)); } catch {} }
function clear() { try { sessionStorage.removeItem(STORE); } catch {} }

// Analítica sin datos personales: dataLayer y, si existe, el píxel de Meta.
function track(event, data = {}) {
  (window.dataLayer = window.dataLayer || []).push({ event, lang: S.lang, ...data });
  if (typeof window.fbq === "function") window.fbq("trackCustom", event, data);
}

// ---- Flujo. Con trabajo previo se salta directo al efecto deseado (luego evaluación presencial).
const hasPrev = (o) => o.previousWork && o.previousWork !== "no";
function browSteps() { return hasPrev(S.brow) ? ["browPrev", "browLook"] : ["browPrev", "browHair", "browSkin", "browLook"]; }
function lipSteps() { return hasPrev(S.lips) ? ["lipPrev", "lipLook"] : ["lipPrev", "lipColor", "lipLook"]; }
function flow() {
  const t = S.treatmentInterest; const f = ["welcome", "register", "treatment"];
  if (t === "brows" || t === "both") f.push(...browSteps());
  if (t === "lips" || t === "both") f.push(...lipSteps());
  f.push("intent", "result");
  return f;
}
function go(screen, push = true) {
  if (push && S.screen !== screen) S.history.push(S.screen);
  S.screen = screen; save(); render();
  window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
}
function back() { const p = S.history.pop(); if (p) { S.screen = p; save(); render(); } }
function nextOf(screen) { const f = flow(); return f[f.indexOf(screen) + 1]; }

// ---- Piezas comunes
const t = () => T[S.lang];
function topbar() {
  const f = flow(); const i = Math.max(0, f.indexOf(S.screen)); const pct = Math.round((i / (f.length - 1)) * 100);
  const showBack = S.history.length && !["welcome", "computing", "thanks"].includes(S.screen);
  return `<header class="top">
    <div class="top-row">
      ${showBack ? `<button type="button" class="icon-btn" data-act="back" aria-label="${esc(t().back)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : `<span class="icon-btn" aria-hidden="true"></span>`}
      <img class="top-logo" src="assets/logo-brown.png" alt="Fran Brows Studio" width="132" height="45">
      <div class="lang" role="group" aria-label="Language"><button type="button" data-lang="es" aria-pressed="${S.lang === "es"}">ES</button><button type="button" data-lang="en" aria-pressed="${S.lang === "en"}">EN</button></div>
    </div>
    ${S.screen !== "welcome" ? `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>` : ""}
  </header>`;
}
function counter(key) {
  const groups = [browSteps(), lipSteps()];
  for (const g of groups) { const k = g.indexOf(key); if (k >= 0) return t().qOf(k + 1, g.length); }
  return "";
}
const check = `<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M7 12.5l3.2 3.2L17 9"/></svg>`;

// layout: "grid" = tarjetas con foto 2×2 · "rows" = fila con miniatura · "list" = lista simple
function question(key, value, { layout = "list", imgs = {}, lead = "", note = "", btn } = {}) {
  const q = t()[key];
  const items = Object.entries(q.opts).map(([v, label]) => {
    const [title, sub] = Array.isArray(label) ? label : [label, ""];
    const img = imgs[v];
    return `<label class="opt ${layout}${img ? "" : " noimg"}">
      <input type="radio" name="${key}" value="${v}" ${value === v ? "checked" : ""}>
      ${img ? `<span class="ph"><img src="${IMG(img)}" alt="" loading="lazy"></span>` : ""}
      <span class="txt"><span class="otitle">${esc(title)}</span>${sub ? `<span class="osub">${esc(sub)}</span>` : ""}</span>
      ${check}
    </label>`;
  }).join("");
  return `${topbar()}<main class="step">
    ${lead ? `<p class="kicker">${esc(lead)}</p>` : ""}
    <h1 class="q">${esc(q.title)}</h1>
    ${q.body ? `<p class="sub">${esc(q.body)}</p>` : ""}
    <fieldset class="opts ${layout}"><legend class="sr">${esc(q.title)}</legend>${items}</fieldset>
    ${note ? `<p class="note">${esc(note)}</p>` : ""}
    ${btn ? `<button type="button" class="cta" data-act="next" ${value ? "" : "disabled"}>${esc(btn)}</button>` : ""}
  </main>`;
}

const SCREENS = {
  welcome() {
    const w = t().welcome;
    return `${topbar()}<main class="welcome">
      <div class="hero"><img src="${IMG("hero")}" alt="" fetchpriority="high"></div>
      <div class="hero-card">
        <img class="crown" src="assets/crown.png" alt="" width="40" height="27">
        <p class="eyebrow">${esc(w.kicker)}</p>
        <h1 class="display">The Royal Beauty Experience</h1>
        <p class="tag">${esc(w.deck)}</p>
        <ol class="howto">${w.steps.map((s, i) => `<li><span>${i + 1}</span>${esc(s)}</li>`).join("")}</ol>
        <button type="button" class="cta" data-act="start">${esc(w.cta)}</button>
        <p class="micro"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>${esc(w.micro)}</p>
      </div>
    </main>`;
  },
  register() {
    const r = t().register;
    return `${topbar()}<main class="step">
      <h1 class="q">${esc(r.title)}</h1><p class="sub">${esc(r.body)}</p>
      <form id="reg" novalidate>
        <label class="field" for="fullName"><span>${esc(r.name)}</span><input id="fullName" autocomplete="name" value="${esc(S.fullName)}" placeholder="${S.lang === "es" ? "Tu nombre completo" : "Your full name"}"></label><p class="err" id="e-fullName"></p>
        <label class="field" for="phone"><span>${esc(r.phone)}</span><input id="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(S.phone)}" placeholder="(000) 000-0000"></label><p class="err" id="e-phone"></p>
        <label class="field" for="email"><span>${esc(r.email)}</span><input id="email" type="email" inputmode="email" autocomplete="email" value="${esc(S.email)}" placeholder="email@example.com"></label><p class="err" id="e-email"></p>
        <label class="check"><input id="contactConsent" type="checkbox" ${S.contactConsent ? "checked" : ""}><span>${esc(r.consent)}</span></label><p class="err" id="e-consent"></p>
        <label class="check"><input id="marketingConsent" type="checkbox" ${S.marketingConsent ? "checked" : ""}><span>${esc(r.marketing)}</span></label>
        <button type="submit" class="cta">${esc(t().next)}</button>
        <p class="legal"><a href="${CONFIG.PRIVACY_URL}" target="_blank" rel="noopener">${esc(r.privacy)}</a></p>
      </form>
    </main>`;
  },
  treatment: () => question("treatment", S.treatmentInterest, { layout: "grid", imgs: { brows: "t-brows", lips: "t-lips", both: "t-both", consultation: "t-consult" } }),
  browPrev: () => question("browPrev", S.brow.previousWork, { lead: counter("browPrev") }),
  browHair: () => question("browHair", S.brow.naturalHair, { lead: counter("browHair") }),
  browSkin: () => question("browSkin", S.brow.skinType, { lead: counter("browSkin") }),
  browLook: () => question("browLook", S.brow.desiredLook, { layout: "rows", lead: counter("browLook"), imgs: { ultra_natural: "l-ultra", soft_elegant: "l-soft", naturally_defined: "l-defined", makeup_effect: "l-makeup" } }),
  lipPrev: () => question("lipPrev", S.lips.previousWork, { lead: counter("lipPrev") }),
  lipColor: () => question("lipColor", S.lips.naturalColor, { lead: counter("lipColor") }),
  lipLook: () => question("lipLook", S.lips.desiredLook, { layout: "rows", lead: counter("lipLook"), imgs: { natural_glow: "lp-natural", even_tone: "lp-even", velvet_lip_glow: "lp-velvet", revitalized_lips: "lp-revital" } }),
  intent: () => question("intent", S.purchaseIntent, { lead: t().almost, btn: t().reveal }),
  computing() {
    const c = t().computing;
    return `${topbar()}<main class="step center"><div class="loader" aria-hidden="true"><img src="assets/crown.png" alt=""></div>
      <h1 class="q">${esc(c.title)}</h1><p class="sub">${esc(c.body)}</p><div id="saveErr" class="err" role="alert"></div></main>`;
  },
  result() {
    const r = t().result; const M = beautyMatch(S);
    const IM = { microblading_brows: "r-microblading", nano_brows: "r-nano", soft_powder_brows: "r-soft", nano_combo_brows: "r-combo", powder_brows: "r-powder", natural_lip_blush: "r-blush", velvet_lip_glow: "r-velvet", luminous_lips: "r-luminous", lip_revitalization: "r-revital", in_person_assessment: "r-assess", personalized_consultation: "r-consult" };
    const cards = M.matches.map((m) => {
      const c = t().matches[m.result];
      const area = m.area === "lips" ? r.lipLabel : m.area === "brows" ? r.browLabel : "";
      return `<article class="match">
        <div class="match-ph"><img src="${IMG(CONFIG.MATCH_PHOTO || (m.area === "lips" && !["in_person_assessment", "personalized_consultation"].includes(m.result) ? "r-lips" : IM[m.result]))}" alt="" loading="lazy">${area ? `<span class="area">${esc(area)}</span>` : ""}</div>
        <div class="match-body">
          <p class="eyebrow"><img src="assets/crown.png" alt="" width="18" height="12"> ${esc(t().matchLabel)}</p>
          <h2 class="display">${esc(c.name)}</h2>
          <p class="tag">${esc(c.tag)}</p>
          ${c.body.map((p) => `<p>${esc(p)}</p>`).join("")}
          ${c.list ? `<p class="list-title">${esc(c.listTitle)}</p><ul class="ticks">${c.list.map((x) => `<li>${check}<span>${esc(x)}</span></li>`).join("")}</ul>` : ""}
          ${m.skinNote ? `<p class="note">${esc(r.oilyNote)}</p>` : ""}
          ${CONFIG.PRICES[m.area] ? `<div class="price"><span>${esc(r.priceLabel)}</span><strong>${esc(CONFIG.PRICES[m.area])}</strong><small>${esc(r.priceNote)}</small></div>` : ""}
          <p class="fine">${esc(c.micro)}</p>
          ${directBookingUrl(m.result) ? `<a class="cta inline" href="${esc(directBookingUrl(m.result))}" target="_blank" rel="noopener" data-act="book_direct" data-result="${esc(m.result)}">${esc(r.ctaDirect.replace("{name}", c.name))}</a>` : ""}
        </div>
      </article>`;
    }).join("");
    const direct = M.matches.some((m) => directBookingUrl(m.result));
    // Crown Brows: solo si el match de cejas es una técnica (no valoración ni asesoría).
    const browTech = M.matches.find((m) => m.area === "brows" && CONFIG.SERVICE_BOOKING[m.result] !== undefined);
    const crownDirect = browTech && directBookingUrl(browTech.result);
    const cr = r.crown;
    const crown = browTech ? `<section class="crown-card">
        <img class="crown" src="assets/crown.png" alt="" width="40" height="27">
        <p class="eyebrow">${esc(cr.label)}</p>
        <h2 class="display">Crown Brows</h2>
        <p class="tag">${esc(cr.tag)}</p>
        ${cr.body.map((p) => `<p>${esc(p)}</p>`).join("")}
        <p class="crown-price"><span>${esc(r.priceLabel)}</span> ${esc(CONFIG.CROWN_BROWS.price)}</p>
        <a class="cta light" href="${esc(crownDirect ? CONFIG.BOOKING_URL.replace(/\/services\/[^/]+$/, "/services/" + CONFIG.CROWN_BROWS.id) : CONFIG.BOOKING_URL)}" target="_blank" rel="noopener" data-act="book_crown">${esc(crownDirect ? cr.cta : cr.ctaConsult)}</a>
      </section>` : "";
    return `${topbar()}<main class="step results">${cards}${crown}
      <p class="fine center">${esc(r.disclaimer)}</p>
      ${direct ? `<p class="fine center">${esc(r.orConsult)}</p>` : ""}
      <a class="cta${direct ? " ghost" : ""}" href="${esc(CONFIG.BOOKING_URL)}" target="_blank" rel="noopener" data-act="book">${esc(M.inPersonAssessmentRequired ? r.ctaAssess : r.cta)}</a>
      <button type="button" class="link" data-act="after">${esc(CONFIG.OFFER_ENABLED ? r.continue : r.finish)} →</button>
    </main>`;
  },
  vip() {
    const v = t().vip;
    return `${topbar()}<main class="step"><section class="invite">
      <img class="crown" src="assets/crown.png" alt="" width="40" height="27">
      <p class="eyebrow">${esc(v.label)}</p>
      <h1 class="display">${esc(v.title)}</h1>
      <div class="diamond" aria-hidden="true"><span></span><i></i><span></span></div>
      <h2 class="invite-sub">${esc(v.sub)}</h2>
      <p class="value">${CONFIG.OFFER_VALUE ? `<s>$${esc(CONFIG.OFFER_VALUE)}</s> · ` : ""}${esc(v.value)}</p>
      <p>${esc(v.body)}</p>
      <a class="cta" href="${esc(CONFIG.BOOKING_URL)}" target="_blank" rel="noopener" data-act="vip">${esc(v.cta)}</a>
      <p class="fine center">Fran Brows Studio · ${esc(CONFIG.STUDIO_LOCATION)}</p>
    </section><button type="button" class="link" data-act="thanks">${esc(v.skip)} →</button></main>`;
  },
  thanks() {
    const k = t().thanks;
    return `${topbar()}<main class="step"><div class="final-ph"><img src="${IMG("studio")}" alt="Fran Brows Studio" loading="lazy"></div><section class="invite">
      <svg class="done" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M15 24.5l6 6L33.5 18"/></svg>
      <h1 class="display">${esc(k.title)}</h1>
      <p>${esc(k.body)}</p><p>${esc(k.desc)}</p>
      <p class="tag">${esc(k.quote)}</p>
      <a class="cta" href="${esc(CONFIG.BOOKING_URL)}" target="_blank" rel="noopener" data-act="book">${esc(k.cta)}</a>
      <hr><p class="sig"><img src="assets/crown.png" alt="" width="20" height="14"> FRAN BROWS STUDIO</p><p class="fine center">Luxury Permanent Makeup Clinic</p>
    </section><button type="button" class="link" data-act="restart">${esc(k.restart)}</button></main>`;
  },
};

function render() {
  document.documentElement.lang = S.lang;
  $("#app").innerHTML = `<div class="screen" data-screen="${S.screen}">${SCREENS[S.screen]()}</div>`;
  const h = $("#app h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  if (S.screen === "thanks") clear();
  if (S.screen === "result" && !S._viewed) { S._viewed = true; track("beauty_match_viewed", { matches: beautyMatch(S).matches.map((m) => m.result).join(",") }); save(); }
}

// ---- Registro
function readReg() {
  S.fullName = $("#fullName").value.trim(); S.phone = $("#phone").value.trim(); S.email = $("#email").value.trim();
  S.contactConsent = $("#contactConsent").checked; S.marketingConsent = $("#marketingConsent").checked; save();
}
function validReg() {
  const r = t().register; let ok = true; let first = null;
  const set = (id, msg, field) => { $("#e-" + id).textContent = msg || ""; if (msg) { ok = false; first = first || field; } };
  set("fullName", S.fullName.split(/\s+/).filter(Boolean).length >= 2 ? "" : r.errName, "#fullName");
  set("phone", S.phone.replace(/\D/g, "").length >= 10 ? "" : r.errPhone, "#phone");
  set("email", !S.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.email) ? "" : r.errEmail, "#email");
  set("consent", S.contactConsent ? "" : r.errConsent, "#contactConsent");
  if (first) $(first).focus();
  return ok;
}

// ---- Guardado del lead
// Enlace directo al servicio del match: solo sin trabajo previo (los resultados de valoración/consulta no tienen servicio) e intención inmediata.
function directBookingUrl(result) {
  const id = CONFIG.SERVICE_BOOKING[result];
  if (!id || !CONFIG.DIRECT_BOOKING_INTENTS.includes(S.purchaseIntent)) return null;
  return CONFIG.BOOKING_URL.replace(/\/services\/[^/]+$/, "/services/" + id);
}
function leadPayload(extra = {}) {
  const M = beautyMatch(S);
  return { id: S.id, createdAt: new Date().toISOString(), language: S.lang, fullName: S.fullName, phone: S.phone, email: S.email || undefined,
    contactConsent: S.contactConsent, marketingConsent: S.marketingConsent, consentTimestamp: S.consentTimestamp, consentVersion: CONFIG.CONSENT_VERSION,
    treatmentInterest: S.treatmentInterest,
    brow: ["brows", "both"].includes(S.treatmentInterest) ? S.brow : undefined,
    lips: ["lips", "both"].includes(S.treatmentInterest) ? S.lips : undefined,
    purchaseIntent: S.purchaseIntent, leadStage: leadStage(S.purchaseIntent),
    inPersonAssessmentRequired: M.inPersonAssessmentRequired, recommendation: M.matches.map((m) => `${m.area}:${m.result}`).join(" | "),
    eventSource: S.eventSource, ...extra };
}
async function postLead(extra) {
  const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(leadPayload(extra)) });
  if (!res.ok) throw new Error("save_failed");
}
async function computeAndSave() {
  go("computing");
  const wait = new Promise((r) => setTimeout(r, 1800));
  try { await postLead(); S.saved = true; await wait; S.history = S.history.filter((x) => x !== "computing"); S.screen = "result"; save(); render(); }
  catch { await wait; $("#saveErr").innerHTML = `${esc(t().saveError)} <button type="button" class="link" data-act="retry">${esc(t().retry)}</button>`; }
}

// ---- Selección: guarda y avanza sola (salvo la pantalla final de intención, que tiene botón).
const SETTERS = {
  treatment: (v) => { S.treatmentInterest = v; },
  browPrev: (v) => { S.brow.previousWork = v; }, browHair: (v) => { S.brow.naturalHair = v; },
  browSkin: (v) => { S.brow.skinType = v; }, browLook: (v) => { S.brow.desiredLook = v; },
  lipPrev: (v) => { S.lips.previousWork = v; }, lipColor: (v) => { S.lips.naturalColor = v; }, lipLook: (v) => { S.lips.desiredLook = v; },
  intent: (v) => { S.purchaseIntent = v; },
};
let advancing = false;
function advanceFrom(screen) {
  if (screen === "treatment") track("treatment_selected", { treatment: S.treatmentInterest });
  if (screen === "browLook") track("brow_quiz_completed");
  if (screen === "lipLook") track("lip_quiz_completed");
  go(nextOf(screen));
}
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.type !== "radio" || !SETTERS[el.name]) return;
  SETTERS[el.name](el.value); save();
  if (el.name === "intent") { $('[data-act="next"]')?.removeAttribute("disabled"); return; }
  if (advancing) return; advancing = true;
  const from = S.screen;
  setTimeout(() => { advancing = false; if (S.screen === from) advanceFrom(from); }, reduced() ? 60 : 380);
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "reg") return;
  e.preventDefault(); readReg(); if (!validReg()) return;
  if (!S.consentTimestamp) S.consentTimestamp = new Date().toISOString();
  track("registration_completed"); go("treatment");
});
document.addEventListener("click", (e) => {
  const lang = e.target.closest("[data-lang]");
  if (lang) { if (S.screen === "register") readReg(); S.lang = lang.dataset.lang; save(); render(); track("language_selected"); return; }
  const a = e.target.closest("[data-act]"); if (!a) return;
  const act = a.dataset.act;
  if (act === "start") { track("registration_started"); go("register"); }
  else if (act === "back") back();
  else if (act === "retry") computeAndSave();
  else if (act === "book") track("booking_clicked");
  else if (act === "book_crown") track("crown_brows_clicked");
  else if (act === "book_direct") track("direct_booking_clicked", { result: a.dataset.result });
  else if (act === "vip") { track("vip_offer_clicked"); postLead({ vipOfferClaimed: true }).catch(() => {}); setTimeout(() => go("thanks"), 300); }
  else if (act === "after") go(CONFIG.OFFER_ENABLED ? "vip" : "thanks");
  else if (act === "thanks") go("thanks");
  else if (act === "restart") { clear(); S = fresh(); render(); }
  else if (act === "next" && S.screen === "intent" && S.purchaseIntent) { track("purchase_intent_selected", { intent: S.purchaseIntent }); computeAndSave(); }
});
window.addEventListener("pagehide", () => { if (!S.saved && S.screen !== "welcome") track("quiz_abandoned", { screen: S.screen }); });

if (S.screen === "computing") S.screen = "intent";
if (S.screen === "thanks") { clear(); S = fresh(); }
track("landing_view", { source: S.eventSource });
render();
