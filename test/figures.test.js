import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { floorPrice, navPerShare, runwayYears, leverage } from "../src/model/model.js";
import { modelState, tag, formatFigure } from "../src/lib/figures.js";

const data = JSON.parse(readFileSync(new URL("../src/data/figures.json", import.meta.url), "utf8"));
const F = data.figures;
const v = (k) => F[k].value;

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const kind = z.enum(["filed", "company-published", "market", "derived", "press"]);
const figure = z.object({
  label: z.string().min(1), value: z.number(),
  unit: z.enum(["usd", "btc", "shares", "ratio", "pct", "usd_per_btc", "usd_per_share", "years"]),
  as_of: day, kind, source_label: z.string().min(1), source_url: z.string().url(),
  quote: z.string().min(1).optional(), limit: z.string().min(10),
  inputs: z.array(z.string()).optional(),
}).strict().superRefine((f, ctx) => {
  if (f.kind === "derived" && !(f.inputs && f.inputs.length)) ctx.addIssue({ code: "custom", message: "derived needs inputs" });
  if (f.kind !== "derived" && !f.quote) ctx.addIssue({ code: "custom", message: "non-derived needs a quote" });
});
const row = z.object({ date: day, value: z.number(), kind, source_url: z.string().url(), source_label: z.string().min(1) }).passthrough();
const schema = z.object({
  figures: z.record(figure), timeline_holdings: z.array(row).min(5),
  timeline_mnav: z.array(row.extend({ definition: z.enum(["old", "new"]) })).min(5),
}).passthrough();

test("figures.json matches the schema", () => { schema.parse(data); });

test("derived figures list inputs that exist", () => {
  for (const [k, f] of Object.entries(F)) for (const i of f.inputs ?? []) assert.ok(F[i], `${k} input ${i} missing`);
});

test("required keys exist", () => {
  for (const k of ["btc_held", "btc_avg_cost", "btc_cost_total", "debt", "preferred", "pref_strf", "pref_strc", "pref_stre", "pref_strk", "pref_strd",
    "usd_reserve", "usd_cash", "usd_assets", "share_price", "market_cap", "shares_basic", "shares_fdso", "shares_adso", "btc_price_4pm",
    "btc_price_snapshot", "net_btc_per_share_company", "mnav_company", "btc_floor_company", "annual_obligations", "monthly_obligations_press",
    "strc_price", "strc_buyback_shares", "strc_buyback_usd", "saylor_class_b_shares", "saylor_votes_pct", "strc_retail_pct"]) assert.ok(F[k], k);
  assert.ok(!("common_individuals_pct" in F), "unverified common ownership figure must not be present");
});

test("derived values recompute from their inputs", () => {
  const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
  near(v("usd_assets"), v("usd_reserve") + v("usd_cash"), 1, "usd_assets");
  near(v("monthly_obligations_derived"), v("annual_obligations") / 12, 1e5, "monthly");
  near(v("runway_years"), runwayYears(v("usd_reserve"), v("annual_obligations")), 0.01, "runway");
  near(v("strc_price"), v("strc_price_live") - v("strc_price_change"), 0.005, "strc_price");
  near(v("strc_buyback_avg"), v("strc_buyback_usd") / v("strc_buyback_shares"), 0.005, "avg");
  near(v("strc_claims_cut"), v("strc_buyback_shares") * v("strc_stated"), 1e3, "claims cut");
  near(v("strc_net_reduction"), v("strc_claims_cut") - v("strc_buyback_usd"), 1e3, "net");
  near(v("saylor_votes_pct_dec"), 100 * 10 * v("saylor_class_b_shares") / (v("class_a_shares") + 10 * v("class_b_shares_total")), 0.05, "votes");
  near(v("pref_strf") + v("pref_strc") + v("pref_stre") + v("pref_strk") + v("pref_strd"), v("preferred"), 1, "preferred sum");
});

test("derived floor discount and leverage recompute", () => {
  const st = modelState(F);
  assert.ok(Math.abs(v("floor_discount_pct") - 100 * (1 - v("btc_floor_company") / v("btc_price_4pm"))) < 0.05);
  assert.ok(Math.abs(v("leverage_now") - leverage(st, v("btc_price_4pm"))) < 0.005);
});

test("every timeline row has date, value, kind, source_url; mNAV rows carry their definition", () => {
  for (const r of [...data.timeline_holdings, ...data.timeline_mnav]) { assert.ok(r.date && r.value > 0 && r.kind && r.source_url); }
  for (const r of data.timeline_mnav) assert.equal(r.definition, r.date >= "2026-07-23" ? "new" : "old");
  assert.equal(data.timeline_mnav.find((r) => r.value === 3.89).kind, "press");
});

const s = modelState(F);

test("modelState uses reserve plus cash and fully diluted shares", () => {
  assert.equal(s.cash, v("usd_reserve") + v("usd_cash"));
  assert.equal(s.shares, v("shares_fdso"));
});

test("floor reproduces the company's $16,152", () => {
  assert.equal(Math.round(floorPrice(s)), v("btc_floor_company"));
});

test("net bitcoin per share: $55.09 on fully diluted shares at the 10:52pm ET price", () => {
  assert.equal(navPerShare(s, v("btc_price_snapshot")).toFixed(2), "55.09");
  // Basic shares would give 55.58. The gap is the share count, not an error: the company
  // uses fully diluted shares (443.749M) and the 10:52pm ET bitcoin price, not the 4pm close.
  assert.equal(navPerShare({ ...s, shares: v("shares_basic") }, v("btc_price_snapshot")).toFixed(2), "55.58");
});

test("share price / NAV per share at the 4pm price is within 0.001 of the company's mNAV 1.0102", () => {
  const m = v("share_price") / navPerShare(s, v("btc_price_4pm"));
  assert.ok(Math.abs(m - v("mnav_company")) < 0.001, String(m));
});

test("tag and formatFigure", () => {
  assert.equal(tag(F.btc_held), "8-K, 14 Dec 2026 · as of 13 Dec 2026 · filed");
  assert.equal(formatFigure(F.btc_held), "853,500 BTC");
  assert.equal(formatFigure(F.share_price), "$56.76");
  assert.equal(formatFigure(F.mnav_company), "1.01x");
  assert.equal(formatFigure(F.saylor_votes_pct), "32.8%");
  assert.equal(formatFigure(F.runway_years), "2.8 years");
  assert.equal(formatFigure(F.strc_buyback_shares), "3,341,810");
});
