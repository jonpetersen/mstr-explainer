import { F, definitions } from "@/data";
import { formatFigure } from "@/lib/figures.js";
import { fmtDate } from "@/lib/format.js";

export const NOTICE = "Sourced facts only. Not investment advice. No allegation of wrongdoing is made or implied. Figures from SEC filings and strategy.com; strategy.com figures are live and change.";

export function Footer() {
  return (
    <footer className="border-t border-border py-8 text-sm">
      <h2 className="text-xl font-semibold">Sources and method</h2>
      <h3 className="mt-4 font-semibold">How mNAV is defined</h3>
      {Object.values(definitions).map((d) => (
        <blockquote key={d.label} className="mt-2 border-l-2 border-border pl-3">
          <b>{d.label}.</b> {d.text} <a href={d.source_url} target="_blank" rel="noreferrer">Source</a>
        </blockquote>
      ))}
      <h3 className="mt-4 font-semibold">Method</h3>
      <p>The model is arithmetic on the figures above. It ignores taxes, fees, conversion of notes, and market impact. Slider outputs are labelled as model output and are not forecasts.</p>
      <h3 className="mt-4 font-semibold">Every figure</h3>
      <table className="mt-2 block w-full md:table">
        <thead className="sr-only md:not-sr-only md:table-header-group"><tr className="text-left"><th>Figure</th><th>Value</th><th>As of</th><th>Kind</th><th>Source</th><th>Limit</th></tr></thead>
        <tbody className="block md:table-row-group">
          {Object.entries(F).map(([k, f]) => (
            <tr key={k} className="block border-b border-border py-2 md:table-row">
              <th scope="row" className="block text-left font-semibold md:table-cell md:py-2 md:pr-2">{f.label}</th>
              <td className="block tabular-nums md:table-cell md:pr-2">{formatFigure(f)}</td>
              <td className="block md:table-cell md:pr-2">as of {fmtDate(f.as_of)}</td>
              <td className="block md:table-cell md:pr-2">{f.kind}</td>
              <td className="block md:table-cell md:pr-2"><a href={f.source_url} target="_blank" rel="noreferrer">{f.source_label}</a></td>
              <td className="block text-muted-foreground md:table-cell">{f.limit}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 font-medium">{NOTICE}</p>
    </footer>
  );
}
