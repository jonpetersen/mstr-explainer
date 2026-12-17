# How Strategy (MSTR) works

An interactive, static explainer of how Strategy Inc (MSTR) works as a leveraged bitcoin holding company. It answers three questions: who is paid first at each bitcoin price, who loses at each price, and what the company has to pay each year.

The page covers:

- who is paid first at a chosen bitcoin price (debt, then preferred, then common), and where common is worth zero;
- what selling new shares does to bitcoin per share and NAV per share, and who gains and who pays;
- the yearly obligations against the cash reserve, and how many years the reserve covers;
- the current selling of common stock to retire preferred stock;
- who holds each layer of the capital structure;
- a timeline from 2020 to date of holdings and of the premium to NAV;
- the supporters' and the critics' readings, each set beside the figures on the page.

Every figure is sourced: SEC filings, company-published data (strategy.com), a labelled market price or, where marked, a press report. Derived numbers are marked as derived. Slider outputs are labelled as model output, not forecasts.

This is not investment advice. It makes no allegation of fraud or wrongdoing.

**Live URL:** https://jonpetersen.github.io/mstr-explainer/ (not deployed yet. This goes live once the repo is public and GitHub Pages is enabled.)

## Run

```bash
npm install
npm run dev         # Vite dev server, usually http://localhost:5173/mstr-explainer/
npm test            # node:test suite
npm run build       # tsc -b && vite build, output in dist/
npx vite preview    # serve dist/ locally after a build
```

Requires Node 22 or later.

## Data

Every figure lives in `src/data/figures.json`. Each entry has:

- `value`, `as_of` (the date the figure describes), `kind` (`filed`, `company-published`, `market`, `derived` or `press`);
- `source_label` and `source_url`;
- `quote`, the exact source text where there is one;
- `limit`, one sentence on what the figure does not measure.

The research record behind the figures is `docs/research/verified-2026-12-16.json`.

### Refreshing figures

1. Re-verify each figure against its source: SEC EDGAR for 8-K and 10-Q filings, strategy.com for live dashboard figures.
2. Update `value`, `as_of`, `quote` and `limit` in `src/data/figures.json`.
3. Run `npm test`. The acceptance checks in `test/figures.test.js` fail if the floor ($16,152), the net bitcoin per share ($55.09) or the mNAV (1.0102) no longer reconcile with the inputs.

## Deploy

Pushing to `master` runs `.github/workflows/deploy.yml`:

- **test job:** `npm ci`, `npm run build`, `npm test`, then uploads the Pages artifact from `dist/`.
- **deploy job:** needs `test`, and runs only when the repository variable `PAGES_ENABLED` is `true`. It publishes with `actions/deploy-pages`.

No servers and no secrets are involved.

## Secrets

None. The app has no backend and reads no credentials.
