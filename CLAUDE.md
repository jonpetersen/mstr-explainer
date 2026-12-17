# CLAUDE.md

Agent guide for mstr-explainer. `AGENTS.md` is a symlink to this file: edit only `CLAUDE.md`.

The human-facing overview is `README.md`. The original brief is `docs/brief.md`. The research record is `docs/research/verified-2026-12-16.json`.

## What this is

A static Vite and React (TypeScript) page, with a plain JavaScript model, that explains Strategy Inc (MSTR) as a leveraged bitcoin holding company. There is no backend. It deploys to GitHub Pages under `/mstr-explainer/` (see `vite.config.ts`, `base`).

## Layout

- `src/model/model.js`: pure model (stack, NAV, NAV per share, leverage, floor, waterfall, issuance, preferred buyback, runway). JSDoc-typed JS (`allowJs` in `tsconfig.app.json`) so `node --test` runs it with no transpiler.
- `src/lib/format.js`: number, date and bitcoin formatters. Tested.
- `src/lib/figures.js`: `modelState` (model input from the figures), `tag` (source, as-of, kind line) and `formatFigure`. Tested.
- `src/lib/explain.js`: view logic. Marker positions, loss prices (floor and debt-loss price), waterfall rows, the one-sentence "who is paid" text, and `issueAtPremium`. Tested.
- `src/data/figures.json`: the single data file. Every figure, plus `timeline_holdings`, `timeline_mnav` and `definitions`.
- `src/data.ts`: typed access to `figures.json` (`F`, `holdings`, `mnavRows`, `definitions`, `state`).
- `src/components/`: `Fig.tsx` (exports `Fig` and `Out`), `Slider.tsx`, `Section.tsx`.
- `src/sections/`: `Who`, `Issue`, `Carry`, `Buyback`, `Holders`, `Timeline`, `Readings`, `Footer`. `App.tsx` composes them in that order.
- `src/App.tsx`, `src/main.tsx`, `src/index.css`, `index.html`: app shell and styles.
- `test/*.test.js`: `format`, `figures` (schema and acceptance checks), `model`, `explain`, and `workflow` (deploy job ordering).
- `docs/brief.md`: the original brief. `docs/research/`: the verification record.
- `.github/workflows/deploy.yml`: CI and Pages deploy.

### Dependencies

Runtime: `react`, `react-dom` only. `zod` is a devDependency used only by `test/figures.test.js` to validate the data file. shadcn/ui, Lucide, clsx and tailwind-merge from the template were removed as unused (2026-12-16). `Out` (model output block) is exported from `src/components/Fig.tsx`.

## Commands

- `npm install`
- `npm run dev`: Vite dev server (served under `/mstr-explainer/`).
- `npm test`: `node --test` over `test/*.test.js`. Node 22 or later.
- `npm run build`: `tsc -b && vite build`, output to `dist/`.
- `npx vite preview`: serve `dist/` locally.

## Conventions

- Logic is test-first with `node:test`. Show the failing test, then the passing one, when adding model or lib logic.
- Components stay thin. Put logic in `src/model` or `src/lib` and test it there.
- No npm dependency without a reason. Charts are hand-written SVG. No Recharts or D3.
- Every figure is rendered through `<Fig k="...">`. It shows the value, the source tag (source, as-of date, kind), a link to the source, the limit, and the exact quote in a `<details>`.
- Slider outputs are rendered through `<Out>`, labelled as model output, with their inputs named.
- No em-dashes in copy. British English. Plain sentences, no hype.
- Readable at 375px with no horizontal scroll. The footer table reflows to stacked rows below `md`.
- Touch targets at least 44px high on controls and disclosure summaries.

## Content rules

- Sourced facts only. A figure that is not in `figures.json` with a source does not go on the page.
- No investment advice. No allegation of fraud or wrongdoing. The notice in `Footer.tsx` (`NOTICE`) and the header repeat this. Keep both.
- The supporters' and critics' readings stay neutral and tied to figures on the page.
- Say where the evidence stops beside each number: the `limit` field, plus the derived or press label where it applies.

## Template adaptations

Born from `jonpetersen/project-template-web`, adapted 2026-12-16. Decision recorded here so the next agent does not re-add them:

- Removed the Express server, the systemd units, the `.env.tpl` and secrets scripts, and the Tailscale and SSH deploy. There is no backend.
- Deploys to GitHub Pages instead (the `hvsweb` precedent).
- The deploy job is gated on `vars.PAGES_ENABLED == 'true'`. Free-plan Pages needs a public repo. The repo went public on 2026-12-17 with history squashed to one commit (the template's first commit carried fleet scripts); `PAGES_ENABLED` is `true` since then. Tests and build always run.
- The model is plain JS with JSDoc (`allowJs`), so `node:test` runs it on Node 22 with no transpiler.

## Modelling decisions and gotchas

1. **Share count.** The page uses fully diluted shares (FDSO, 443.749M, company-published, `strategy.com/shares`). The company's net bitcoin per share and mNAV use FDSO. Basic shares are 439.828M.
2. **Reconciling $55.09.** The company's $55.09 net bitcoin per share was computed at 10:52pm ET on 15 Dec, with BTC at $44,793.44 and FDSO. The model reproduces it to the cent (`test/figures.test.js`). Basic shares would give $55.58. The page's default bitcoin price is the Coinbase 4pm ET close ($45,364.33, kind `market`), to match MSTR's 4pm share price. mNAV 1.0102 reconciles at that price.
3. **Correction to the brief (issuance).** Issuing above NAV per share raises NAV per share. Gross bitcoin per share rises only when the issue price beats stack per share, that is, when the premium beats leverage (stack divided by NAV, about 1.55x now). Tested in `test/model.test.js`.
4. **Correction to the brief (loss points).** `(debt - cash) / btc_held` (about $2,560) is the price where debt starts to lose. The floor, `(debt + preferred - cash) / btc_held` ($16,152), is where common is worth zero and preferred starts to lose. Cash here is USD Reserve plus USD cash. Tested in `test/explain.test.js` and `test/figures.test.js`.
5. **mNAV definition changed on 23 Jul 2026.** The old definition was enterprise value divided by bitcoin value. The new one is share price divided by net bitcoin per share, fully diluted. The company says the two are not comparable, so the timeline breaks at that date. The 3.89x (Nov 2024) figure is press-only (`kind: press`).
6. **Not shown as numbers, because unverified.** Common-stock ownership by individuals (about 40% in the brief) and the holder mix of the convertible notes. `figures.test.js` asserts that no `common_individuals_pct` figure exists. The STRC retail share (71%, Q2 2026 earnings deck) is in the data and is sourced.
7. **strategy.com is live.** Its figures change daily. `meta.retrieved` in `figures.json` is 16 Dec 2026 (about 17:45 UTC). Each figure's `as_of` is the date it describes (for example 15 Dec close, or 13 Dec for the 8-K), not the fetch date.

Other facts that matter when editing the data:

- Holdings and cash are as of 13 Dec 2026 (8-K, 14 Dec). Debt, preferred and the share price are as of the 15 Dec close.
- The 8-K holdings figure is the 13 Dec period end, so it is not the 15 Dec position. The company sold some bitcoin between June and August 2026.
- Preferred stock is at stated amount ($100 a share), not liquidation preference.
- `monthly_obligations_press` ($112M a month, 3 Dec) is stale press. The page's annual figure comes from strategy.com.

## Commands and CI

Commands are in the section above. CI is `.github/workflows/deploy.yml`:

- The test job runs `npm ci`, `npm run build`, `npm test`, then uploads the Pages artifact. This runs on every push to `master`.
- The deploy job needs `test`, and runs only when the repo variable `PAGES_ENABLED` is `true`.
- No secrets are used.

## Refreshing data

Follow the steps in `README.md` under Refreshing figures. In short: re-verify against SEC EDGAR or strategy.com, update `value`, `as_of`, `quote` and `limit`, then run `npm test`. If the floor, net bitcoin per share or mNAV tests fail, the inputs no longer reconcile. Investigate before changing the test expectations.

## Vault note

`~/vault/Dev Projects/mstr-explainer.md`. Keep it in step with changes that affect architecture, deploy or the data. Set its `updated:` property when editing it.
