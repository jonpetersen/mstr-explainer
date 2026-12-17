import { F } from "@/data";
import { Fig } from "@/components/Fig";
import { Section } from "@/components/Section";
import { formatFigure, tag } from "@/lib/figures.js";

const SERIES = ["pref_strf", "pref_strc", "pref_stre", "pref_strk", "pref_strd"].sort((a, b) => F[b].value - F[a].value);

export function Holders() {
  const max = F[SERIES[0]].value;
  return (
    <Section id="holders" n={5} title="Who holds each layer" intro={<>
      <p>Each layer of the company is owned by a different group. This section shows what the company and its filings say about who they are, and where they say nothing it says so.</p>
      <p>Common stock is what the share price refers to. Preferred stock comes in five series, with the letters STRF, STRC, STRE, STRK and STRD.</p>
    </>}>
      <h3 className="font-semibold">Preferred, by series (sorted by amount)</h3>
      <ul className="mt-1">
        {SERIES.map((k) => (
          <li key={k} className="border-b border-border py-2">
            <div className="flex items-baseline justify-between"><b>{F[k].label.split(" ")[0]}</b><span className="tabular-nums font-semibold">{formatFigure(F[k])}</span></div>
            <svg viewBox="0 0 100 5" preserveAspectRatio="none" width="100%" height="10" role="img" aria-label={`${F[k].label}: ${formatFigure(F[k])}`}>
              <rect x="0" y="0" width={(F[k].value / max) * 100} height="5" fill="#1d4ed8" />
            </svg>
            <a className="inline-block py-1 text-sm" href={F[k].source_url} target="_blank" rel="noreferrer">{tag(F[k])}</a>
            <p className="text-sm text-muted-foreground">Limit: {F[k].limit}</p>
          </li>
        ))}
      </ul>
      <h3 className="mt-5 font-semibold">Debt</h3>
      <p className="text-sm">The debt is six convertible notes. No holder breakdown for the notes was found in the sources used here.</p>
      <Fig k="debt" />
      <h3 className="mt-5 font-semibold">STRC</h3>
      <p className="text-sm">In the company's own words, the split is Retail and Institutional. The company's deck gives the retail share of the STRC amount outstanding.</p>
      <Fig k="strc_retail_pct" />
      <h3 className="mt-5 font-semibold">Common stock</h3>
      <p>No company figure found for individual ownership of the common stock.</p>
      <h3 className="mt-5 font-semibold">Michael Saylor</h3>
      <p className="text-sm">Class B shares carry ten votes each; class A shares carry one. Mr Saylor, the Executive Chairman, is reported in the 10-Q as holding class B shares.</p>
      <div className="grid grid-cols-2 gap-x-4"><Fig k="saylor_class_b_shares" /><Fig k="saylor_votes_pct" /></div>
      <p className="mt-2 text-sm">His share of votes falls as more class A shares are issued. An estimate for December, on our arithmetic:</p>
      <Fig k="saylor_votes_pct_dec" />
    </Section>
  );
}
