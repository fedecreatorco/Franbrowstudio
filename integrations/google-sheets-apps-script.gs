/**
 * Guarda cada lead de The Royal Beauty Experience en una Google Sheet.
 * 1. Crea una hoja de cálculo → Extensiones → Apps Script → pega este código.
 * 2. En «Configuración del proyecto» → Propiedades del script, agrega SECRET con una clave larga.
 * 3. Implementar → Nueva implementación → Aplicación web · Ejecutar como: yo · Acceso: cualquier usuario.
 * 4. Copia la URL /exec y ponla en Vercel como LEADS_WEBHOOK_URL, y la misma clave como LEADS_WEBHOOK_SECRET.
 */
const COLS = ["receivedAt", "id", "language", "fullName", "phone", "email", "treatmentInterest", "recommendation",
  "inPersonAssessmentRequired", "purchaseIntent", "leadStage", "vipOfferClaimed", "contactConsent", "marketingConsent",
  "consentTimestamp", "consentVersion", "eventSource", "tags", "brow", "lips"];

function doPost(e) {
  const body = JSON.parse(e.postData.contents || "{}");
  const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
  if (secret && body.secret !== secret) return out({ ok: false, error: "unauthorized" });
  const lead = body.lead || {};
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Leads") || SpreadsheetApp.getActiveSpreadsheet().insertSheet("Leads");
  if (sh.getLastRow() === 0) sh.appendRow(COLS);
  const row = COLS.map((c) => {
    const v = lead[c];
    if (v === undefined || v === null) return "";
    if (typeof v === "object") return JSON.stringify(v);
    // Texto que empieza con + = - @ (teléfonos, o algo escrito a propósito) se guarda como texto, no como fórmula.
    if (typeof v === "string" && /^[+=\-@]/.test(v)) return "'" + v;
    return v;
  });
  sh.appendRow(row);
  return out({ ok: true });
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
