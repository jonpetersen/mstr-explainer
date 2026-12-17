// Helpers over src/data/figures.json: model state, source tag, display string.
import { fmtUsd, fmtBtc, fmtShares, fmtX, fmtPct, fmtDate } from "./format.js";

/** @typedef {{label:string,value:number,unit:string,as_of:string,kind:string,source_label:string,source_url:string,quote?:string,limit:string,inputs?:string[]}} Figure */

/** Model state for the page. Cash = USD Reserve + USD cash; shares = fully diluted, the company's convention for mNAV and net bitcoin per share.
 * @param {Record<string, Figure>} F */
export const modelState = (F) => ({
  btcHeld: F.btc_held.value, debt: F.debt.value, preferred: F.preferred.value,
  cash: F.usd_reserve.value + F.usd_cash.value, shares: F.shares_fdso.value,
});

/** "8-K, 14 Dec 2026 · as of 13 Dec 2026 · filed" @param {Figure} f */
export const tag = (f) => `${f.source_label} · as of ${fmtDate(f.as_of)} · ${f.kind}`;

/** @param {Figure} f */
export function formatFigure(f) {
  const v = f.value;
  switch (f.unit) {
    case "usd": case "usd_per_btc": return fmtUsd(v);
    case "usd_per_share": return fmtUsd(v, { dp: 2 });
    case "btc": return fmtBtc(v);
    case "shares": return fmtShares(v);
    case "ratio": return fmtX(v);
    case "pct": return fmtPct(v);
    case "years": return `${v.toFixed(1)} years`;
    default: return String(v);
  }
}
