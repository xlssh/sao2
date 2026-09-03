// Pure calculators (unit-tested with node --test). No React imports.

/** Skill description formula: base + (level-1) * scale, formatted to 2dp. */
export function skillValueAtLevel(base, scale, level) {
  const b = Number(base) || 0;
  const s = Number(scale) || 0;
  const l = Math.max(1, Number(level) || 1);
  return b + (l - 1) * s;
}

export function formatNum(n) {
  if (n == null || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString('en-US');
}

/** Sum forge/upgrade material costs across a level range. */
export function sumCosts(rows, { from = 0, to = Infinity, qty = (r) => r.itemAmounts || [] } = {}) {
  const totals = new Map();
  for (const r of rows || []) {
    const lvl = r.level ?? r.skillLevel ?? r.grade ?? 0;
    if (lvl < from || lvl > to) continue;
    const items = r.items || r.costItems || [];
    const amounts = qty(r);
    items.forEach((id, i) => {
      totals.set(id, (totals.get(id) || 0) + (Number(amounts[i]) || 0));
    });
  }
  return [...totals.entries()].map(([id, amount]) => ({ id, amount }));
}

/** Gacha expected pulls for a rate-up hero given per-pull probability p. */
export function expectedPulls(p) {
  if (!p || p <= 0 || p >= 1) return null;
  return 1 / p;
}

/** Drop weight -> probability. */
export function weightToProb(weight, totalWeight) {
  if (!totalWeight) return 0;
  return weight / totalWeight;
}

/** Parse client rate strings like "0.22%" or "88.86%" into 0..1 fractions. */
export function parseRateString(s) {
  if (s == null) return 0;
  if (typeof s === 'number') return s > 1 ? s / 100 : s;
  const m = String(s).trim().match(/^([\d.]+)\s*%?$/);
  if (!m) return 0;
  return Number(m[1]) / 100;
}

/** Sum a numeric field over rows matching a predicate (e.g. EXP curves). */
export function sumField(rows, field, match) {
  let total = 0;
  for (const r of rows || []) {
    if (match && !match(r)) continue;
    total += Number(r[field]) || 0;
  }
  return total;
}

/**
 * Client CP formula (game_client_immutable/game/CPCalculator.js:7).
 * attrs12 order: [HP, PHY_ATK, MAG_ATK, PHY_DEF, MAG_DEF, SPEED,
 *   PEN, PARRY, CRIT, CRIT_DMG, HIT, DODGE].
 * Simplified planner: no suit/master/talent/shrine stacking — label ESTIMATE.
 */
export function cpFromAttrs(attrs12) {
  const a = Array.from({ length: 12 }, (_, i) => Number(attrs12?.[i]) || 0);
  return Math.floor(
    a[0] * 0.5 + a[1] + a[2] + a[3] * 1.4 + a[4] * 1.4 + a[5] * 2 +
    a[6] * 30 + a[7] * 30 + a[8] * 45 + a[9] * 8 + a[10] * 30 + a[11] * 30
  );
}

/** Apply a totalAttrRatios-style percentage bonus array to base attrs. */
export function applyRatios(base12, ratios12) {
  return base12.map((v, i) => v * (1 + (Number(ratios12?.[i]) || 0) / 100));
}

/** Vitality total capped at 100. */
export function vitalityTotal(questVitality, checked) {
  let score = 0;
  for (const q of questVitality || []) {
    if (checked[q.cfgQuestMustId]) score += q.vitality || 0;
  }
  return Math.min(100, score);
}

/** Escape HTML then apply {i} param substitution with highlight spans. */
export function renderSkillDesc(desc, params = [], levelParams = [], level = 1) {
  if (!desc) return 'No specification code registered.';
  const esc = desc
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  let out = esc;
  for (let i = 0; i < params.length; i++) {
    const v = skillValueAtLevel(params[i], levelParams[i], level);
    const f = Number(v.toFixed(2)).toString();
    out = out.split(`{${i}}`).join(`<span class="text-sao-blue font-black underline decoration-dashed">${f}</span>`);
  }
  return out;
}
