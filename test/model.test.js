import { test } from "node:test";
import assert from "node:assert/strict";
import {
  stack, nav, navPerShare, leverage, floorPrice, priceToNav, waterfall,
  issue, retirePreferred, sellCommonToRetirePreferred, runwayYears,
} from "../src/model/model.js";

const seed = Object.freeze({
  btcHeld: 853500, debt: 6_714e6, preferred: 11_601e6, cash: 3_682e6 + 847e6, shares: 439.8e6,
});
const close = (a, b, rel = 1e-6) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1);

test("floorPrice reproduces the published $16,152", () => {
  assert.equal(Math.round(floorPrice(seed)), 16152);
});

test("at $43,000: nav ~ $22.9B, leverage ~ 1.60", () => {
  const n = nav(seed, 43000);
  console.log("nav@43000 =", n, "leverage =", leverage(seed, 43000));
  assert.ok(Math.abs(n - 22.9e9) < 0.05e9);
  assert.ok(Math.abs(leverage(seed, 43000) - 1.6) < 0.01);
  assert.equal(stack(seed, 43000), 853500 * 43000);
  assert.equal(navPerShare(seed, 43000), n / seed.shares);
});

test("leverage and priceToNav are Infinity when the denominator is not positive", () => {
  assert.equal(leverage(seed, 10000), Infinity);
  assert.equal(priceToNav(50, seed, 10000), Infinity);
  assert.ok(close(priceToNav(56.76, seed, 43000), 56.76 / navPerShare(seed, 43000)));
});

test("waterfall pays debt, then preferred, then common", () => {
  const f = floorPrice(seed);
  const sum = (w) => w.debt.paid + w.preferred.paid + w.common.paid;
  const above = waterfall(seed, 100000);
  assert.equal(above.common.paid, nav(seed, 100000));
  assert.ok(close(sum(above), above.assets));
  assert.ok(Math.abs(waterfall(seed, f).common.paid) < 1);
  const below = waterfall(seed, 12000);
  assert.equal(below.common.paid, 0);
  assert.ok(below.preferred.paid < below.preferred.claim);
  assert.equal(below.debt.paid, below.debt.claim);
  assert.ok(close(sum(below), below.assets));
  const far = waterfall(seed, 1000);
  assert.ok(far.debt.paid < far.debt.claim);
  assert.equal(far.preferred.paid, 0);
  assert.ok(close(sum(far), far.assets));
});

test("issue: transfer identity and sign", () => {
  const p = 43000, nps = navPerShare(seed, p);
  for (const ip of [nps * 1.5, nps * 0.6]) {
    const r = issue(seed, p, 1e9, ip);
    assert.ok(close(r.gainToExisting, r.costToNewBuyer), `${r.gainToExisting} vs ${r.costToNewBuyer}`);
    assert.equal(r.gainToExisting > 0, ip > nps);
    assert.equal(r.gainToExisting < 0, ip < nps);
  }
  const r = issue(seed, p, 1e9, nps);
  assert.ok(Math.abs(r.gainToExisting) < 1);
});

test("issue: bitcoin-per-share threshold is stack-per-share, not nav-per-share", () => {
  const p = 43000, nps = navPerShare(seed, p), sps = stack(seed, p) / seed.shares;
  assert.ok(sps > nps);
  const mid = (nps + sps) / 2;
  const r = issue(seed, p, 1e9, mid);
  assert.ok(r.navPerShareAfter > r.navPerShareBefore);
  assert.ok(r.btcPerShareAfter < r.btcPerShareBefore);
  const hi = issue(seed, p, 1e9, sps * 1.2);
  assert.ok(hi.btcPerShareAfter > hi.btcPerShareBefore);
});

test("retirePreferred: STRC buyback", () => {
  const r = retirePreferred(seed, 307.2e6, 91.93);
  assert.ok(Math.abs(r.unitsRetired - 3.3418e6) < 1e3);
  assert.ok(r.claimsCut > 307.2e6);
  assert.ok(Math.abs(r.netClaimReduction - 27e6) < 0.5e6);
  assert.equal(r.after.cash, seed.cash - 307.2e6);
  assert.equal(r.after.preferred, seed.preferred - r.claimsCut);
  assert.equal(retirePreferred(seed, 100e6, 100).netClaimReduction, 0);
  assert.throws(() => retirePreferred(seed, seed.cash + 1, 91.93), RangeError);
  assert.throws(() => retirePreferred(seed, 1e9, 0.01), RangeError);
});

test("sellCommonToRetirePreferred: nav rises by claimsCut, shares by spend/price", () => {
  const spend = 300e6, ip = 56.76, p = 43000;
  const r = sellCommonToRetirePreferred(seed, p, spend, ip, 91.93);
  assert.equal(r.after.cash, seed.cash);
  assert.ok(close(nav(r.after, p) - nav(seed, p), r.claimsCut));
  assert.ok(close(r.newShares, spend / ip));
  assert.ok(close(r.after.shares, seed.shares + spend / ip));
  assert.ok(close(r.after.preferred, seed.preferred - r.claimsCut));
});

test("runwayYears", () => {
  assert.ok(Math.abs(runwayYears(3_682e6, 1_344e6) - 2.74) < 0.01);
  assert.equal(runwayYears(1e9, 0), Infinity);
});

test("purity: no function mutates its input", () => {
  const before = structuredClone(seed);
  const p = 43000;
  stack(seed, p); nav(seed, p); navPerShare(seed, p); leverage(seed, p); floorPrice(seed);
  priceToNav(50, seed, p); waterfall(seed, p); issue(seed, p, 1e9, 50);
  retirePreferred(seed, 1e8, 90); sellCommonToRetirePreferred(seed, p, 1e8, 50, 90);
  assert.deepEqual(seed, before);
  assert.ok(Object.isFrozen(seed));
});
