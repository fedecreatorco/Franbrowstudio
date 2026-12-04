import { test } from "node:test";
import assert from "node:assert/strict";
import { beautyMatch, browMatch, lipMatch, leadStage, RESULT } from "../src/engine.js";

const brow = (o) => ({ previousWork: "no", naturalHair: "gaps", skinType: "normal", desiredLook: "ultra_natural", ...o });
const lips = (o) => ({ previousWork: "no", naturalColor: "pale", desiredLook: "natural_glow", ...o });

test("cualquier trabajo previo en cejas obliga a evaluación presencial", () => {
  for (const p of ["faded", "visible", "correction_or_removal"])
    assert.equal(browMatch(brow({ previousWork: p, desiredLook: "makeup_effect" })).result, RESULT.ASSESS);
});
test("matriz de cejas", () => {
  assert.equal(browMatch(brow({ skinType: "dry" })).result, RESULT.MICROBLADING);
  assert.equal(browMatch(brow({ skinType: "normal" })).result, RESULT.MICROBLADING);
  assert.equal(browMatch(brow({ skinType: "oily" })).result, RESULT.NANO);
  assert.equal(browMatch(brow({ skinType: "combination" })).result, RESULT.NANO);
  assert.equal(browMatch(brow({ desiredLook: "soft_elegant", skinType: "oily" })).result, RESULT.SOFT_POWDER);
  assert.equal(browMatch(brow({ desiredLook: "naturally_defined" })).result, RESULT.NANO_COMBO);
  assert.equal(browMatch(brow({ desiredLook: "makeup_effect", skinType: "combination" })).result, RESULT.POWDER);
  assert.equal(browMatch(brow({ skinType: "unknown" })).result, RESULT.CONSULT);
  assert.equal(browMatch(brow({ desiredLook: "consultation" })).result, RESULT.CONSULT);
});
test("matriz de labios", () => {
  assert.equal(lipMatch(lips({ previousWork: "visible" })).result, RESULT.ASSESS);
  assert.equal(lipMatch(lips({ naturalColor: "dark_or_purple", desiredLook: "velvet_lip_glow" })).result, RESULT.LIP_NEUTRAL);
  assert.equal(lipMatch(lips({ naturalColor: "uneven" })).result, RESULT.LIP_NEUTRAL);
  assert.equal(lipMatch(lips({ desiredLook: "velvet_lip_glow", naturalColor: "rosy" })).result, RESULT.LIP_VELVET);
  assert.equal(lipMatch(lips({ desiredLook: "revitalized_lips" })).result, RESULT.LIP_REVITAL);
  assert.equal(lipMatch(lips({ desiredLook: "even_tone" })).result, RESULT.LIP_NATURAL);
});
test("ambos: cada zona por separado", () => {
  const r = beautyMatch({ treatmentInterest: "both", brow: brow({ previousWork: "visible" }), lips: lips() });
  assert.deepEqual(r.matches.map((m) => m.result), [RESULT.ASSESS, RESULT.LIP_NATURAL]);
  assert.equal(r.inPersonAssessmentRequired, true);
});
test("asesoría directa", () => {
  assert.equal(beautyMatch({ treatmentInterest: "consultation" }).matches[0].result, RESULT.CONSULT);
});
test("etapa del lead", () => {
  assert.equal(leadStage("ready_now"), "high_intent");
  assert.equal(leadStage("within_30_days"), "active_lead");
  assert.equal(leadStage("within_3_months"), "future_lead");
  assert.equal(leadStage("exploring"), "nurture");
});
