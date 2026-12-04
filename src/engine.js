// Motor de recomendación del Beauty Match. Función pura y determinista: no toca el DOM.
// Fuente de las reglas: THE-ROYAL-BEAUTY-EXPERIENCE.md §6 (debe validarlo la especialista).

export const RESULT = {
  MICROBLADING: "microblading_brows",
  NANO: "nano_brows",
  SOFT_POWDER: "soft_powder_brows",
  NANO_COMBO: "nano_combo_brows",
  POWDER: "powder_brows",
  LIP_NATURAL: "natural_lip_blush",
  LIP_VELVET: "velvet_lip_glow",
  LIP_NEUTRAL: "luminous_lips",
  LIP_REVITAL: "lip_revitalization",
  ASSESS: "in_person_assessment",
  CONSULT: "personalized_consultation",
};

export function browMatch(b) {
  if (!b) return null;
  if (b.previousWork && b.previousWork !== "no") return { result: RESULT.ASSESS, area: "brows" };
  if (b.skinType === "unknown" || b.desiredLook === "consultation" || !b.skinType || !b.desiredLook)
    return { result: RESULT.CONSULT, area: "brows" };
  const oily = b.skinType === "oily";
  const mixed = b.skinType === "combination";
  switch (b.desiredLook) {
    case "ultra_natural":
      // Pelo a pelo: microblading en piel normal o seca; nano en piel grasa o mixta (decisión del estudio, dic 2026).
      return { result: oily || mixed ? RESULT.NANO : RESULT.MICROBLADING, area: "brows" };
    case "soft_elegant":
      return { result: RESULT.SOFT_POWDER, area: "brows" };
    case "naturally_defined":
      return { result: RESULT.NANO_COMBO, area: "brows", skinNote: oily || mixed };
    case "makeup_effect":
      return { result: RESULT.POWDER, area: "brows" };
    default:
      return { result: RESULT.CONSULT, area: "brows" };
  }
}

export function lipMatch(l) {
  if (!l) return null;
  if (l.previousWork && l.previousWork !== "no") return { result: RESULT.ASSESS, area: "lips" };
  if (!l.naturalColor || !l.desiredLook) return { result: RESULT.CONSULT, area: "lips" };
  if (l.naturalColor === "dark_or_purple" || l.naturalColor === "uneven") return { result: RESULT.LIP_NEUTRAL, area: "lips" };
  if (l.desiredLook === "revitalized_lips") return { result: RESULT.LIP_REVITAL, area: "lips" };
  if (l.desiredLook === "velvet_lip_glow") return { result: RESULT.LIP_VELVET, area: "lips" };
  return { result: RESULT.LIP_NATURAL, area: "lips" };
}

export function beautyMatch(answers) {
  const t = answers.treatmentInterest;
  if (t === "consultation") return { matches: [{ result: RESULT.CONSULT, area: "general" }], inPersonAssessmentRequired: false };
  const matches = [];
  if (t === "brows" || t === "both") matches.push(browMatch(answers.brow || {}));
  if (t === "lips" || t === "both") matches.push(lipMatch(answers.lips || {}));
  return { matches, inPersonAssessmentRequired: matches.some((m) => m.result === RESULT.ASSESS) };
}

export function leadStage(intent) {
  return { ready_now: "high_intent", within_30_days: "active_lead", within_3_months: "future_lead", exploring: "nurture" }[intent] || "nurture";
}
