import { test } from "node:test";
import assert from "node:assert/strict";
import { markerPct, lossPrices, waterfallRows, whoIsPaid, issueAtPremium } from "../src/lib/explain.js";
import { floorPrice, leverage, navPerShare } from "../src/model/model.js";

const s = Object.freeze({ btcHeld: 853500, debt: 6_714e6, preferred: 11_601e6, cash: 4_529.4e6, shares: 443.749e6 });

test("markerPct places a value on a range and drops values outside it", () => {
  assert.equal(markerPct(75, 0, 150), 50);
  assert.equal(markerPct(0, 0, 150), 0);
  assert.equal(markerPct(151, 0, 150), null);
  assert.equal(markerPct(Infinity, 0.5, 4), null);
});

test("lossPrices: floor is where preferred starts to lose, debtLoss where debt does", () => {
  const l = lossPrices(s);
  assert.equal(l.floor, floorPrice(s));
  assert.equal(Math.round(l.debtLoss), 2560);
});

test("waterfallRows: common is the remainder and has no claim", () => {
  const [d, p, c] = waterfallRows(s, 45364.33);
  assert.equal(d.paid, d.claim);
  assert.equal(p.paid, p.claim);
  assert.equal(c.claim, null);
  assert.ok(Math.abs(c.paid - (853500 * 45364.33 + s.cash - s.debt - s.preferred)) < 1);
});

test("whoIsPaid names who is paid and who loses", () => {
  assert.match(whoIsPaid(s, 45364.33), /Debt and preferred are paid in full/);
  assert.match(whoIsPaid(s, 12000), /Preferred is paid \d+(\.\d)?% of its claim/);
  assert.match(whoIsPaid(s, 12000), /Common holders receive nothing/);
  assert.match(whoIsPaid(s, 1000), /Debt is paid \d+(\.\d)?% of its claim/);
});

test("issueAtPremium: NAV per share rises above 1.0x, bitcoin per share only above leverage", () => {
  const p = 45364.33, lev = leverage(s, p);
  const at = (m) => issueAtPremium(s, p, 1e9, m);
  assert.ok(Math.abs(at(1).gainToExisting) < 1);
  assert.ok(at(1.2).navPerShareAfter > at(1.2).navPerShareBefore);
  assert.ok(at(1.2).btcPerShareAfter < at(1.2).btcPerShareBefore);
  assert.ok(at(lev + 0.1).btcPerShareAfter > at(lev + 0.1).btcPerShareBefore);
  assert.ok(Math.abs(at(1.5).gainToExisting - at(1.5).costToNewBuyer) < 1e3);
  assert.equal(at(2).issuePrice, 2 * navPerShare(s, p));
  assert.equal(issueAtPremium(s, 5000, 1e9, 1.5), null);
});
