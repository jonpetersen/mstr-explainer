// View logic for the page: marker positions, waterfall rows, plain-English sentences.
import { waterfall, floorPrice, issue, navPerShare } from "../model/model.js";
import { fmtUsd, fmtPct } from "./format.js";

/** Position of v on [min,max] as 0..100, or null when outside. @param {number} v @param {number} min @param {number} max */
export const markerPct = (v, min, max) => (Number.isFinite(v) && v >= min && v <= max ? ((v - min) / (max - min)) * 100 : null);

/** floor: preferred starts to lose below it (common is zero). debtLoss: below it preferred gets nothing and debt starts to lose. @param {import("../model/model.js").State} s */
export const lossPrices = (s) => ({ floor: floorPrice(s), debtLoss: (s.debt - s.cash) / s.btcHeld });

/** @param {import("../model/model.js").State} s @param {number} p */
export function waterfallRows(s, p) {
  const w = waterfall(s, p);
  return [
    { key: "debt", label: "Debt", claim: w.debt.claim, paid: w.debt.paid },
    { key: "preferred", label: "Preferred", claim: w.preferred.claim, paid: w.preferred.paid },
    { key: "common", label: "Common", claim: null, paid: w.common.paid },
  ];
}

/** One sentence: who is paid in full, who loses. @param {import("../model/model.js").State} s @param {number} p */
export function whoIsPaid(s, p) {
  const [d, pr, c] = waterfallRows(s, p);
  if (d.paid < d.claim)
    return `Debt is paid ${fmtPct((100 * d.paid) / d.claim)} of its claim and loses ${fmtUsd(d.claim - d.paid)}. Preferred and common holders receive nothing.`;
  if (pr.paid < pr.claim)
    return `Debt is paid in full. Preferred is paid ${fmtPct((100 * pr.paid) / pr.claim)} of its claim and loses ${fmtUsd(pr.claim - pr.paid)}. Common holders receive nothing.`;
  return `Debt and preferred are paid in full. Common holders receive the remainder, ${fmtUsd(c.paid)}.`;
}

/** Issue new shares at a multiple of NAV per share; null when NAV per share is not positive.
 * @param {import("../model/model.js").State} s @param {number} p @param {number} raiseUsd @param {number} multiple */
export function issueAtPremium(s, p, raiseUsd, multiple) {
  const nps = navPerShare(s, p);
  if (!(nps > 0)) return null;
  const issuePrice = multiple * nps;
  return { issuePrice, ...issue(s, p, raiseUsd, issuePrice) };
}
