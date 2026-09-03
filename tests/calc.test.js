import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { skillValueAtLevel, formatNum, weightToProb, expectedPulls, vitalityTotal, renderSkillDesc, sumCosts, parseRateString, sumField, cpFromAttrs, applyRatios } from '../src/lib/calc.js';

describe('calc', () => {
  it('skillValueAtLevel applies base + (lvl-1)*scale', () => {
    assert.equal(skillValueAtLevel(100, 10, 1), 100);
    assert.equal(skillValueAtLevel(100, 10, 5), 140);
  });

  it('formatNum handles null/NaN', () => {
    assert.equal(formatNum(null), '—');
    assert.equal(formatNum(1234567), '1,234,567');
  });

  it('weightToProb + expectedPulls', () => {
    assert.equal(weightToProb(25, 100), 0.25);
    assert.equal(expectedPulls(0.01), 100);
    assert.equal(expectedPulls(0), null);
  });

  it('vitalityTotal caps at 100', () => {
    const qs = [{ cfgQuestMustId: 1, vitality: 60 }, { cfgQuestMustId: 2, vitality: 60 }];
    assert.equal(vitalityTotal(qs, { 1: true, 2: true }), 100);
    assert.equal(vitalityTotal(qs, { 1: true }), 60);
  });

  it('renderSkillDesc escapes HTML and substitutes params', () => {
    const html = renderSkillDesc('Deal <b>{0}</b> dmg', [100], [10], 2);
    assert.ok(!html.includes('<b>'));
    assert.ok(html.includes('&lt;b&gt;'));
    assert.ok(html.includes('110'));
  });

  it('parseRateString handles client percent strings', () => {
    assert.equal(parseRateString('0.22%'), 0.0022);
    assert.equal(parseRateString('88.86%'), 0.8886);
    assert.equal(parseRateString(null), 0);
    assert.equal(parseRateString(0.5), 0.5);
  });

  it('sumField totals EXP-style columns', () => {
    const rows = [{ level: 1, expNeed: 100 }, { level: 2, expNeed: 200 }, { level: 3, expNeed: 300 }];
    assert.equal(sumField(rows, 'expNeed', (r) => r.level >= 2), 500);
  });

  it('cpFromAttrs follows the client formula', () => {
    // 1000 HP only -> 500 CP; 10 CRIT -> 450 CP
    assert.equal(cpFromAttrs([1000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), 500);
    assert.equal(cpFromAttrs([0, 0, 0, 0, 0, 0, 0, 0, 10, 0, 0, 0]), 450);
    assert.equal(cpFromAttrs(null), 0);
  });

  it('applyRatios scales base attrs by percent', () => {
    const [a, b] = applyRatios([100, 200], [10, 0]);
    assert.ok(Math.abs(a - 110) < 1e-9);
    assert.equal(b, 200);
  });

  it('sumCosts aggregates across levels', () => {
    const rows = [
      { level: 1, items: [101, 102], itemAmounts: [5, 1] },
      { level: 2, items: [101], itemAmounts: [7] },
    ];
    const totals = sumCosts(rows, { from: 1, to: 2 });
    assert.deepEqual(new Map(totals.map((t) => [t.id, t.amount])), new Map([[101, 12], [102, 1]]));
  });
});
