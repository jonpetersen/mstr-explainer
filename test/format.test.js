import { test } from "node:test";
import assert from "node:assert/strict";
import { fmtUsd, fmtBtc, fmtShares, fmtX, fmtDate, fmtPct, fmtSats } from "../src/lib/format.js";

test("fmtUsd scales to B, M or plain dollars", () => {
  assert.equal(fmtUsd(1.23e9), "$1.23B");
  assert.equal(fmtUsd(18315e6), "$18.32B");
  assert.equal(fmtUsd(412e6), "$412M");
  assert.equal(fmtUsd(307.2e6), "$307.2M");
  assert.equal(fmtUsd(27e6), "$27M");
  assert.equal(fmtUsd(45364.33), "$45,364");
  assert.equal(fmtUsd(56.76, { dp: 2 }), "$56.76");
  assert.equal(fmtUsd(0), "$0");
  assert.equal(fmtUsd(-1.5e9), "-$1.50B");
});

test("fmtBtc, fmtShares, fmtX, fmtPct", () => {
  assert.equal(fmtBtc(853500), "853,500 BTC");
  assert.equal(fmtShares(443.749e6), "443.7M");
  assert.equal(fmtShares(3341810), "3,341,810");
  assert.equal(fmtShares(19616680), "19,616,680");
  assert.equal(fmtX(1.0102), "1.01x");
  assert.equal(fmtX(Infinity), "n/a");
  assert.equal(fmtPct(32.8), "32.8%");
});

test("fmtDate renders day, short month, year", () => {
  assert.equal(fmtDate("2026-12-13"), "13 Dec 2026");
  assert.equal(fmtDate("2020-08-10"), "10 Aug 2020");
});

test("fmtSats shows bitcoin as satoshis (1 BTC = 100,000,000 sats)", () => {
  assert.equal(fmtSats(0.00192), "192,000 sats");
});
