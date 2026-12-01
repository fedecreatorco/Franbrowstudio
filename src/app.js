import { T } from "./i18n.js";
import { CONFIG } from "./config.js";
import { beautyMatch, leadStage, RESULT } from "./engine.js";

const STORE = "rbx_state_v1";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const params = new URLSearchParams(location.search);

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

// --- Analítica sin datos personales: dataLayer y, si existe, el píxel de Meta.
function track(event, data = {}) {
  const payload = { event, lang: S.lang, ...data };
  (window.dataLayer = window.dataLayer || []).push(payload);
  if (typeof window.fbq === "function") window.fbq("trackCustom", event, data);
}

// --- Flujo de pantallas según la elección.
function flow() {
  const t = S.treatmentInterest;
  const f = ["welcome", "register", "treatment"];
  if (t === "brows" || t === "both") f.push("browPrev", "browHair", "browSkin", "browLook");
  if (t === "lips" || t === "both") f.push("lipPrev", "lipColor", "lipLook");
  f.push("intent", "result");
  return f;
}
function go(screen, push = true) {
  if (push && S.screen !== screen) S.history.push(S.screen);
  S.screen = screen; save(); render();
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
function back() { const p = S.history.pop(); if (p) { S.screen = p; save(); render(); } }
function nextOf(screen) { const f = flow(); return f[f.indexOf(screen) + 1]; }

// --- Plantillas
const t = () => T[S.lang];
function masthead(page) {
  const f = flow(); const i = f.indexOf(S.screen); const total = f.length - 1;
  const pct = i > 0 ? Math.round((i / total) * 100) : 0;
  return `<header class="mast">
    <div class="mast-row">
      <img class="mast-logo" src="assets/logo-brown.png" alt="Fran Brows Studio" width="200" height="68">
      <div class="lang" role="group" aria-label="Language">
        <button type="button" data-lang="es" aria-pressed="${S.lang === "es"}">ES</button><span aria-hidden="true">/</span><button type="button" data-lang="en" aria-pressed="${S.lang === "en"}">EN</button>
      </div>
    </div>
    ${page ? `<div class="folio"><span>${esc(t().issueShort)}</span><span>${esc(t().step)} ${String(i).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span></div>
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(t().step)}"><span style="width:${pct}%"></span></div>` : ""}
  </header>`;
}
function nav(canNext, label) {
  return `<nav class="pager">
    <button type="button" class="ghost" data-act="back">← ${esc(t().back)}</button>
    <button type="button" class="primary" data-act="next" ${canNext ? "" : "disabled"}>${esc(label || t().next)}</button>
  </nav>`;
}
function question(key, field, opts, { body, note, rich } = {}) {
  const q = t()[key]; const val = field();
  const items = Object.entries(q.opts).map(([v, label], k) => {
    const [title, sub] = Array.isArray(label) ? label : [label, ""];
    return `<label class="opt ${rich ? "rich" : ""}">
      <input type="radio" name="${key}" value="${v}" ${val === v ? "checked" : ""}>
      <span class="num">${String(k + 1).padStart(2, "0")}</span>
      <span class="txt"><span class="otitle">${esc(title)}</span>${sub ? `<span class="osub">${esc(sub)}</span>` : ""}</span>
      <span class="tick" aria-hidden="true"></span>
    </label>`;
  }).join("");
  return `${masthead(true)}<main class="page">
    <p class="chapter">${esc(q.chapter)}</p>
    <h1 class="q">${esc(q.title)}</h1>
    ${(body || q.body) ? `<p class="dek">${esc(body || q.body)}</p>` : ""}
    <fieldset class="opts"><legend class="sr">${esc(q.title)}</legend>${items}</fieldset>
    ${note ? `<p class="note" role="status">${esc(note)}</p>` : ""}
  </main>${nav(!!val)}`;
}

const SCREENS = {
  welcome() {
    const w = t().welcome;
    return `${masthead(false)}<main class="cover">
      <p class="issue">${esc(t().issue)}</p>
      <h1 class="cover-title"><span>${esc(w.title1)}</span><em>${esc(w.title2)}</em><span>${esc(w.title3)}</span></h1>
      <p class="cover-deck">${esc(w.deck)}</p>
      <div class="cover-grid">
        <ol class="cover-lines">${w.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>
        <div class="cover-art" aria-hidden="true"><img src="assets/crown.png" alt=""><span>FB</span></div>
      </div>
      <p class="cover-body">${esc(w.body)}</p>
      <button type="button" class="primary wide" data-act="start">${esc(w.cta)}</button>
      <p class="micro">${esc(w.micro)}</p>
      <p class="place">${esc(t().place)}</p>
    </main>`;
  },
  register() {
    const r = t().register;
    return `${masthead(true)}<main class="page">
      <p class="chapter">${esc(r.chapter)}</p><h1 class="q">${esc(r.title)}</h1><p class="dek">${esc(r.body)}</p>
      <form id="reg" novalidate>
        <div class="field"><label for="fullName">${esc(r.name)}</label><input id="fullName" name="fullName" autocomplete="name" required value="${esc(S.fullName)}"><p class="err" id="e-fullName"></p></div>
        <div class="field"><label for="phone">${esc(r.phone)}</label><input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required value="${esc(S.phone)}" placeholder="+1 (404) 000-0000"><p class="err" id="e-phone"></p></div>
        <div class="field"><label for="email">${esc(r.email)}</label><input id="email" name="email" type="email" inputmode="email" autocomplete="email" value="${esc(S.email)}"><p class="err" id="e-email"></p></div>
        <label class="check"><input id="contactConsent" type="checkbox" ${S.contactConsent ? "checked" : ""}><span>${esc(r.consent)}</span></label>
        <p class="err" id="e-consent"></p>
        <label class="check"><input id="marketingConsent" type="checkbox" ${S.marketingConsent ? "checked" : ""}><span>${esc(r.marketing)}</span></label>
        <p class="legal"><a href="${CONFIG.PRIVACY_URL}" target="_blank" rel="noopener">${esc(r.privacy)}</a></p>
      </form>
    </main>${nav(true)}`;
  },
  treatment: () => question("treatment", () => S.treatmentInterest, null, { rich: true }),
  browPrev: () => question("browPrev", () => S.brow.previousWork, null, { note: S.brow.previousWork && S.brow.previousWork !== "no" ? t().browPrev.note : "" }),
  browHair: () => question("browHair", () => S.brow.naturalHair),
  browSkin: () => question("browSkin", () => S.brow.skinType, null, { rich: true }),
  browLook: () => question("browLook", () => S.brow.desiredLook, null, { rich: true }),
  lipPrev: () => question("lipPrev", () => S.lips.previousWork, null, { note: S.lips.previousWork && S.lips.previousWork !== "no" ? t().lipPrev.note : "" }),
  lipColor: () => question("lipColor", () => S.lips.naturalColor),
  lipLook: () => question("lipLook", () => S.lips.desiredLook, null, { rich: true }),
  intent: () => question("intent", () => S.purchaseIntent),
  computing() {
    const c = t().computing;
    return `${masthead(false)}<main class="page center"><div class="loader" aria-hidden="true"><img src="assets/crown.png" alt=""></div>
      <h1 class="q">${esc(c.title)}</h1><p class="dek">${esc(c.body)}</p><p class="err" id="saveErr"></p></main>`;
  },
  result() {
    const r = t().result; const M = beautyMatch(S);
    const cards = M.matches.map((m) => {
      const c = t().matches[m.result];
      const label = m.area === "lips" ? r.lipLabel : m.area === "brows" ? r.browLabel : r.chapter;
      return `<article class="match">
        <p class="chapter">${esc(label)}</p>
        <h2 class="match-name">${esc(c.name)}</h2>
        <p class="match-tag">${esc(c.tag)}</p>
        ${c.body.map((p, i) => `<p class="${i === 0 ? "dropcap" : ""}">${esc(p)}</p>`).join("")}
        ${c.list ? `<p class="list-title">${esc(c.listTitle)}</p><ul class="assess">${c.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        ${m.skinNote ? `<p class="note">${esc(r.oilyNote)}</p>` : ""}
        <p class="micro left">${esc(c.micro)}</p>
      </article>`;
    }).join('<hr class="rule">');
    const assess = M.inPersonAssessmentRequired;
    return `${masthead(true)}<main class="page">
      <p class="chapter">${esc(r.chapter)}</p>${cards}
      <p class="disclaimer">${esc(r.disclaimer)}</p>
      <a class="primary wide" href="${esc(CONFIG.BOOKING_URL)}" target="_blank" rel="noopener" data-act="book">${esc(assess ? r.ctaAssess : r.cta)}</a>
      <button type="button" class="ghost wide" data-act="after">${esc(CONFIG.OFFER_ENABLED ? r.continue : r.finish)}</button>
    </main>`;
  },
  vip() {
    const v = t().vip;
    return `${masthead(false)}<main class="page center invite">
      <p class="chapter">${esc(v.label)}</p><img class="crown" src="assets/crown.png" alt="">
      <h1 class="q big">${esc(v.title)}</h1><p class="match-tag">${esc(v.sub)}</p>
      <p class="value">${CONFIG.OFFER_VALUE ? `<s>$${esc(CONFIG.OFFER_VALUE)}</s> · ` : ""}${esc(v.value)}</p>
      <p class="dek">${esc(v.body)}</p>
      <a class="primary wide" href="${esc(CONFIG.BOOKING_URL)}" target="_blank" rel="noopener" data-act="vip">${esc(v.cta)}</a>
      <button type="button" class="ghost wide" data-act="thanks">${esc(v.skip)}</button>
      <p class="place">Fran Brows Studio · ${esc(CONFIG.STUDIO_LOCATION)}</p>
    </main>`;
  },
  thanks() {
    const k = t().thanks;
    return `${masthead(false)}<main class="page center thanks">
      <img class="crown" src="assets/crown.png" alt=""><h1 class="q big">${esc(k.title)}</h1>
      <p class="dek">${esc(k.body)}</p><p>${esc(k.desc)}</p>
      <blockquote>“${esc(k.quote)}”</blockquote>
      <a class="primary wide" href="${esc(CONFIG.BOOKING_URL)}" target="_blank" rel="noopener" data-act="book">${esc(k.cta)}</a>
      <p class="sig">FRAN BROWS STUDIO<br><span>Luxury Permanent Makeup Clinic</span></p>
      <button type="button" class="ghost" data-act="restart">${esc(k.restart)}</button>
    </main>`;
  },
};

function render() {
  document.documentElement.lang = S.lang;
  document.title = S.lang === "es" ? "The Royal Beauty Experience · Fran Brows Studio" : "The Royal Beauty Experience · Fran Brows Studio";
  $("#app").innerHTML = `<div class="screen" data-screen="${S.screen}">${SCREENS[S.screen]()}</div>`;
  const h = $("#app h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  if (S.screen === "thanks") clear(); // los datos temporales se borran al completar
  if (S.screen === "result" && !S._viewed) { S._viewed = true; track("beauty_match_viewed", { matches: beautyMatch(S).matches.map((m) => m.result).join(",") }); save(); }
}

// --- Registro y validación
function readReg() {
  S.fullName = $("#fullName").value.trim(); S.phone = $("#phone").value.trim(); S.email = $("#email").value.trim();
  S.contactConsent = $("#contactConsent").checked; S.marketingConsent = $("#marketingConsent").checked; save();
}
function validReg() {
  const r = t().register; let ok = true;
  const set = (id, msg) => { $("#e-" + id).textContent = msg || ""; if (msg) ok = false; };
  set("fullName", S.fullName.split(/\s+/).filter(Boolean).length >= 2 ? "" : r.errName);
  set("phone", S.phone.replace(/\D/g, "").length >= 10 ? "" : r.errPhone);
  set("email", !S.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.email) ? "" : r.errEmail);
  set("consent", S.contactConsent ? "" : r.errConsent);
  if (!ok) $(".err:not(:empty)")?.previousElementSibling?.focus?.();
  return ok;
}

// --- Guardado del lead (sin datos personales en analítica)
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
  const wait = new Promise((r) => setTimeout(r, 1600));
  try { await postLead(); S.saved = true; save(); await wait; S.history = S.history.filter((x) => x !== "computing"); S.screen = "result"; save(); render(); }
  catch { await wait; $("#saveErr").innerHTML = `${esc(t().saveError)} <button type="button" class="ghost" data-act="retry">${esc(t().retry)}</button>`; }
}

// --- Eventos
const SETTERS = {
  treatment: (v) => { S.treatmentInterest = v; },
  browPrev: (v) => { S.brow.previousWork = v; }, browHair: (v) => { S.brow.naturalHair = v; },
  browSkin: (v) => { S.brow.skinType = v; }, browLook: (v) => { S.brow.desiredLook = v; },
  lipPrev: (v) => { S.lips.previousWork = v; }, lipColor: (v) => { S.lips.naturalColor = v; }, lipLook: (v) => { S.lips.desiredLook = v; },
  intent: (v) => { S.purchaseIntent = v; },
};
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.type === "radio" && SETTERS[el.name]) {
    SETTERS[el.name](el.value); save();
    $('[data-act="next"]')?.removeAttribute("disabled");
    if (el.name === "browPrev" || el.name === "lipPrev") render();
  }
});
document.addEventListener("click", (e) => {
  const lang = e.target.closest("[data-lang]");
  if (lang) { if (S.screen === "register") readReg(); S.lang = lang.dataset.lang; save(); render(); track("language_selected"); return; }
  const a = e.target.closest("[data-act]"); if (!a) return;
  const act = a.dataset.act;
  if (act === "start") { track("landing_cta"); track("registration_started"); go("register"); }
  else if (act === "back") back();
  else if (act === "retry") computeAndSave();
  else if (act === "book") track("booking_clicked");
  else if (act === "vip") { track("vip_offer_clicked"); postLead({ vipOfferClaimed: true }).catch(() => {}); setTimeout(() => go("thanks"), 300); }
  else if (act === "after") go(CONFIG.OFFER_ENABLED ? "vip" : "thanks");
  else if (act === "thanks") go("thanks");
  else if (act === "restart") { clear(); S = fresh(); render(); }
  else if (act === "next") {
    if (S.screen === "register") {
      readReg(); if (!validReg()) return;
      if (!S.consentTimestamp) S.consentTimestamp = new Date().toISOString();
      track("registration_completed");
    }
    if (S.screen === "treatment") track("treatment_selected", { treatment: S.treatmentInterest });
    if (S.screen === "browLook") track("brow_quiz_completed");
    if (S.screen === "lipLook") track("lip_quiz_completed");
    if (S.screen === "intent") { track("purchase_intent_selected", { intent: S.purchaseIntent }); return computeAndSave(); }
    go(nextOf(S.screen));
  }
});
window.addEventListener("pagehide", () => { if (!S.saved && S.screen !== "welcome") track("quiz_abandoned", { screen: S.screen }); });
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && S.screen === "register" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") { e.preventDefault(); $('[data-act="next"]').click(); } });

if (S.screen === "computing") S.screen = "intent";
if (S.screen === "thanks") { clear(); S = fresh(); }
track("landing_view", { source: S.eventSource });
render();
