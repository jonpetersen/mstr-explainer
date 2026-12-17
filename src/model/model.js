// Pure model of a leveraged bitcoin holding company. All USD in plain dollars.

/** @typedef {{btcHeld:number, debt:number, preferred:number, cash:number, shares:number}} State */

/** @param {State} s @param {number} p */
export const stack = (s, p) => s.btcHeld * p;
/** @param {State} s @param {number} p */
export const nav = (s, p) => stack(s, p) + s.cash - s.debt - s.preferred;
/** @param {State} s @param {number} p */
export const navPerShare = (s, p) => nav(s, p) / s.shares;
/** Stack / nav; Infinity when nav <= 0. @param {State} s @param {number} p */
export const leverage = (s, p) => (nav(s, p) <= 0 ? Infinity : stack(s, p) / nav(s, p));
/** BTC price at which common is worth zero. @param {State} s */
export const floorPrice = (s) => (s.debt + s.preferred - s.cash) / s.btcHeld;
/** @param {number} sharePrice @param {State} s @param {number} p */
export const priceToNav = (sharePrice, s, p) => {
  const n = navPerShare(s, p);
  return n <= 0 ? Infinity : sharePrice / n;
};

/**
 * Claims waterfall: debt first, then preferred, then common gets the remainder.
 * @param {State} s @param {number} p
 */
export function waterfall(s, p) {
  const assets = stack(s, p) + s.cash;
  const debtPaid = Math.max(0, Math.min(assets, s.debt));
  const prefPaid = Math.max(0, Math.min(assets - debtPaid, s.preferred));
  return {
    assets,
    debt: { claim: s.debt, paid: debtPaid },
    preferred: { claim: s.preferred, paid: prefPaid },
    common: { paid: Math.max(0, assets - debtPaid - prefPaid) },
  };
}

/**
 * Sell raiseUsd of new common at issuePrice and buy bitcoin with all of it.
 * @param {State} s @param {number} btcPrice @param {number} raiseUsd @param {number} issuePrice
 */
export function issue(s, btcPrice, raiseUsd, issuePrice) {
  const newShares = raiseUsd / issuePrice;
  const btcBought = raiseUsd / btcPrice;
  const after = { ...s, btcHeld: s.btcHeld + btcBought, shares: s.shares + newShares };
  const navPerShareBefore = navPerShare(s, btcPrice);
  const navPerShareAfter = navPerShare(after, btcPrice);
  return {
    after, newShares, btcBought, navPerShareBefore, navPerShareAfter,
    btcPerShareBefore: s.btcHeld / s.shares,
    btcPerShareAfter: after.btcHeld / after.shares,
    gainToExisting: s.shares * (navPerShareAfter - navPerShareBefore),
    costToNewBuyer: raiseUsd - newShares * navPerShareAfter,
  };
}

/**
 * Spend cash buying back preferred at marketPrice per unit.
 * @param {State} s @param {number} spendUsd @param {number} marketPrice @param {number} [statedAmount]
 */
export function retirePreferred(s, spendUsd, marketPrice, statedAmount = 100) {
  const unitsRetired = spendUsd / marketPrice;
  const claimsCut = unitsRetired * statedAmount;
  if (spendUsd > s.cash) throw new RangeError("spend exceeds cash");
  if (claimsCut > s.preferred) throw new RangeError("claims cut exceeds preferred outstanding");
  return {
    after: { ...s, cash: s.cash - spendUsd, preferred: s.preferred - claimsCut },
    unitsRetired, claimsCut, netClaimReduction: claimsCut - spendUsd,
  };
}

/**
 * Issue spendUsd of common (no bitcoin bought) and use the proceeds to retire preferred.
 * @param {State} s @param {number} btcPrice @param {number} spendUsd @param {number} issuePrice
 * @param {number} prefMarketPrice @param {number} [statedAmount]
 */
export function sellCommonToRetirePreferred(s, btcPrice, spendUsd, issuePrice, prefMarketPrice, statedAmount = 100) {
  const newShares = spendUsd / issuePrice;
  const funded = { ...s, cash: s.cash + spendUsd, shares: s.shares + newShares };
  const { after, claimsCut } = retirePreferred(funded, spendUsd, prefMarketPrice, statedAmount);
  return {
    after, newShares, claimsCut,
    navPerShareBefore: navPerShare(s, btcPrice),
    navPerShareAfter: navPerShare(after, btcPrice),
  };
}

/** Years of cash at the annual obligation; Infinity when annual <= 0. @param {number} cashUsd @param {number} annualObligationsUsd */
export const runwayYears = (cashUsd, annualObligationsUsd) =>
  annualObligationsUsd <= 0 ? Infinity : cashUsd / annualObligationsUsd;
