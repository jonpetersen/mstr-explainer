// Number and date formatters. Pure; British day-month-year dates.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const group = (n, dp = 0) => n.toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });
const trimZero = (s) => s.replace(/\.0$/, "");

/** $1.23B, $412M, $307.2M, $45,364; pass {dp:2} for per-share prices. @param {number} v @param {{dp?:number}} [o] */
export function fmtUsd(v, { dp = 0 } = {}) {
  const a = Math.abs(v), sign = v < 0 ? "-" : "";
  if (a >= 1e9) return `${sign}$${(a / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${sign}$${trimZero((a / 1e6).toFixed(1))}M`;
  return `${sign}$${group(a, dp)}`;
}
/** @param {number} v */
export const fmtBtc = (v) => `${group(v)} BTC`;
/** Counts of 100M or more are shown as 443.7M; smaller counts in full. @param {number} v */
export const fmtShares = (v) => (Math.abs(v) >= 1e8 ? `${(v / 1e6).toFixed(1)}M` : group(v));
/** Bitcoin amount shown as satoshis (1 BTC = 100,000,000). @param {number} btc */
export const fmtSats = (btc) => `${group(btc * 1e8)} sats`;
/** @param {number} v @param {number} [dp] */
export const fmtX = (v, dp = 2) => (Number.isFinite(v) ? `${v.toFixed(dp)}x` : "n/a");
/** @param {number} v @param {number} [dp] */
export const fmtPct = (v, dp = 1) => `${v.toFixed(dp)}%`;
/** "2026-12-13" to "13 Dec 2026". @param {string} iso */
export function fmtDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
