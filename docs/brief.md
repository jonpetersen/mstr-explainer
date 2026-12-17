New project: ~/dev/mstr-explainer

WHAT
Build an interactive explainer of how Strategy Inc (MSTR, Michael Saylor)
works as a leveraged bitcoin holding company. A reader with no finance
background should come away able to answer: where does the money come
from, who is first in the queue, and who loses at each bitcoin price.

HOW
Follow House Standards (vault: Dev Projects/Guidelines/House Standards.md)
and scaffold from project-template-web. Query the QMD vault index before
designing. Technical picks are yours; record them in CLAUDE.md/AGENTS.md.
Push back before building if anything here conflicts with the standards
or established patterns. No backend is needed. Propose the simplest
hosting and ask me before adding a service to any host.

THE MODEL (pure functions, TDD, failing-then-passing shown)
  stack      = btc_held * btc_price
  nav        = stack + cash - debt - preferred
  nav_share  = nav / shares
  leverage   = stack / nav
  floor      = (debt + preferred - cash) / btc_held   # common worth zero
  price_nav  = share_price / nav_share
Issuance: selling $X of new shares at price P and buying bitcoin with it
raises bitcoin-per-share only when P > nav_share. Show the gain to
existing holders and the equal cost to the new buyer.
Buyback: spending $X to retire preferred at a market price below its
$100 stated amount cuts claims by more than $X.

SEED DATA (as of 15 Dec 2026 close; re-verify every figure against the
primary source before use, and keep source URL + as-of date per figure
in one data file)
  btc_held 853,500 | cost $64.35B | avg cost $75,392   (8-K, 14 Dec 2026)
  debt $6,714M | preferred $11,601M                    (strategy.com)
  USD reserve $3,682M | USD cash $847M                 (strategy.com)
  share price $56.76 | market cap $24,965M             (strategy.com)
  shares ~439.8M basic: DERIVED (cap / price), not filed
  preferred dividends ~ $112M/month: press figure from 3 Dec, now stale
  STRC ~ $92 vs $100 stated; last buyback 3,341,810 shares for $307.2M
  Saylor: 19,616,680 Class B, 10 votes each, 32.8% of votes (10-Q, 30 Sep)
  premium to NAV: 3.89x in Nov 2024, about 1.0x now
  holders: common ~40% individuals; STRC ~71% individuals (company data)

ACCEPTANCE CHECKS
  floor reproduces the company's published $16,152 from the seed data
  at btc_price 43,000: nav ~ $22.9B, leverage ~ 1.60
  company states $55.09 net bitcoin per share at the 15 Dec close;
  reconcile to it and explain any gap (basic vs diluted share count)

THE PAGE
  1 Bitcoin price slider driving a claims waterfall: debt, then
    preferred, then common. Mark the floor.
  2 Issuance simulator: premium slider from 0.5x to 4x showing who
    gains and who pays.
  3 Carry and runway: dividends against cash, years remaining.
  4 What the company is doing now: selling common to retire preferred.
  5 Who holds each layer.
  6 Timeline: holdings and premium, 2020 to date.
  7 Two readings side by side: the supporters' case and the critics'
    case, each stated in the terms its holders would accept.

RULES
  Every figure on the page shows its as-of date and whether it is
  filed or derived. State the limit of the evidence beside the number.
  This concerns a real company and a named person: sourced facts only,
  no allegation of fraud, no investment advice, and say so on the page.
  Readable on a phone.
  Every step you report ends with "here's how you can check".
  At close: README, CLAUDE.md/AGENTS.md in parity, and a vault note
  under Dev Projects/ with frontmatter, stamped updated.
