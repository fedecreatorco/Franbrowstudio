// Vercel Serverless Function: recibe el lead y lo reenvía al destino configurado.
// LEADS_WEBHOOK_URL: URL del Google Apps Script (o del CRM / Zapier / Make). Sin ella, el lead solo queda en los logs de Vercel.
const LIMITS = { fullName: 120, phone: 40, email: 160 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  const b = typeof req.body === "string" ? safeParse(req.body) : req.body || {};
  const digits = String(b.phone || "").replace(/\D/g, "");
  if (!b.id || !b.fullName || digits.length < 10 || b.contactConsent !== true)
    return res.status(400).json({ error: "invalid_lead" });
  for (const [k, n] of Object.entries(LIMITS)) if (b[k] && String(b[k]).length > n) return res.status(400).json({ error: "too_long", field: k });

  const lead = { ...b, receivedAt: new Date().toISOString(), userAgent: (req.headers["user-agent"] || "").slice(0, 200),
    tags: tags(b) };
  const url = process.env.LEADS_WEBHOOK_URL;
  if (!url) { console.log("LEAD (sin LEADS_WEBHOOK_URL)", JSON.stringify(lead)); return res.status(202).json({ ok: true, stored: false }); }
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret: process.env.LEADS_WEBHOOK_SECRET || "", lead }), redirect: "follow" });
    if (!r.ok) throw new Error("webhook_" + r.status);
    // Apps Script responde 200 incluso cuando rechaza (clave incorrecta): hay que leer su respuesta.
    const out = await r.json().catch(() => ({}));
    if (out.ok !== true) throw new Error("webhook_rejected_" + (out.error || "unknown"));
    return res.status(200).json({ ok: true, stored: true });
  } catch (e) {
    console.error("LEAD_WEBHOOK_ERROR", e.message, JSON.stringify(lead));
    return res.status(502).json({ error: "store_failed" });
  }
}
function tags(b) {
  const t = ["royal_beauty_experience"];
  if (b.treatmentInterest) t.push(b.treatmentInterest);
  if (b.inPersonAssessmentRequired) t.push("previous_work_assessment");
  if (b.leadStage) t.push(b.leadStage);
  if (b.vipOfferClaimed) t.push("vip_offer_claimed");
  return t;
}
function safeParse(s) { try { return JSON.parse(s); } catch { return {}; } }
