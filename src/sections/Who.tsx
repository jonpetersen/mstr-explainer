import { F, state } from "@/data";
import { Fig, Out } from "@/components/Fig";
import { Slider } from "@/components/Slider";
import { Section } from "@/components/Section";
import { fmtUsd } from "@/lib/format.js";
import { lossPrices, waterfallRows, whoIsPaid } from "@/lib/explain.js";
import { stack, nav, navPerShare, leverage } from "@/model/model.js";
import { fmtX } from "@/lib/format.js";

const W = 360, MAX_PRICE = 150000;

function Waterfall({ price }: { price: number }) {
  const rows = waterfallRows(state, price);
  const max = Math.max(1, ...rows.map((r) => Math.max(r.claim ?? 0, r.paid)));
  const x = (v: number) => (v / max) * W;
  const desc = rows.map((r) => `${r.label}: ${r.claim === null ? "no fixed claim" : `claim ${fmtUsd(r.claim)}`}, paid ${fmtUsd(r.paid)}`).join(". ");
  return (
    <svg viewBox={`0 0 ${W} 200`} width="100%" role="img" aria-labelledby="wf-t wf-d" className="block">
      <title id="wf-t">Claims and payments by layer at the chosen bitcoin price</title>
      <desc id="wf-d">{desc}</desc>
      {rows.map((r, i) => {
        const y = i * 58;
        return (
          <g key={r.key} transform={`translate(0 ${y})`}>
            <text x="0" y="14" fontSize="14" fontWeight="600" fill="#111827">{r.label}</text>
            <text x={W} y="14" fontSize="13" textAnchor="end" fill="#374151">
              {r.claim === null ? `paid ${fmtUsd(r.paid)} (no fixed claim)` : `paid ${fmtUsd(r.paid)} of ${fmtUsd(r.claim)}`}
            </text>
            {r.claim !== null && <rect x="0.5" y="22.5" width={Math.max(x(r.claim) - 1, 0)} height="24" fill="none" stroke="#9ca3af" />}
            <rect x="0" y="23" width={x(r.paid)} height="23" fill="#1d4ed8" />
          </g>
        );
      })}
      <line x1="0" x2={W} y1="180" y2="180" stroke="#9ca3af" />
      <text x="0" y="196" fontSize="12" fill="#4b5563">$0</text>
      <text x={W} y="196" fontSize="12" textAnchor="end" fill="#4b5563">{fmtUsd(max)} (shared scale for all three rows)</text>
    </svg>
  );
}

export function Who({ price, setPrice }: { price: number; setPrice: (v: number) => void }) {
  const l = lossPrices(state);
  const lev = leverage(state, price);
  return (
    <Section id="who" n={1} title="Who gets paid first" intro={<>
      <p>Strategy owns bitcoin and has borrowed against it. Its <b>stack</b> is the bitcoin it holds, at the market price. Its <b>NAV</b> (net asset value) is the stack plus cash, minus what it owes to lenders and to <b>preferred</b> holders (investors who are promised a fixed dividend and are paid before ordinary shareholders).</p>
      <p>If the company had to settle up, debt would be paid first, preferred second, and common shareholders would get whatever is left. Drag the slider to change the bitcoin price and see who is paid in full and who loses.</p>
    </>}>
      <Slider id="btc-price" label="Bitcoin price" min={0} max={MAX_PRICE} step={1} value={price} onChange={setPrice} format={(v) => fmtUsd(v)}
        marks={[{ value: l.debtLoss, label: `${fmtUsd(l.debtLoss)}: below it debt loses` }, { value: l.floor, label: `${fmtUsd(l.floor)}: floor (common worth zero)` }]} />
      <button type="button" className="mb-3 min-h-[44px] rounded border border-border px-3 text-sm" onClick={() => setPrice(F.btc_price_4pm.value)}>
        Reset to the 15 Dec 4pm ET price
      </button>
      <Waterfall price={price} />
      <p className="mt-3 font-medium" aria-live="polite">{whoIsPaid(state, price)}</p>
      <p className="text-sm text-muted-foreground">Light outline: what each layer is owed. Solid fill: what it is paid at this price. Common shareholders have no fixed claim, only the remainder.</p>
      <div className="mt-3 grid grid-cols-2 gap-x-4">
        <Out label="Stack" value={fmtUsd(stack(state, price))} inputs={["btc_held", "Bitcoin price slider"]} />
        <Out label="NAV" value={fmtUsd(nav(state, price))} inputs={["btc_held", "Bitcoin price slider", "debt", "preferred", "usd_assets"]} />
        <Out label="NAV per share" value={fmtUsd(navPerShare(state, price), { dp: 2 })} inputs={["NAV", "shares_fdso"]} />
        <Out label="Leverage (stack / NAV)" value={fmtX(lev)} inputs={["Stack", "NAV"]} />
      </div>
      <h3 className="mt-4 font-semibold">What the model starts from</h3>
      <p className="text-sm">Cash is the USD Reserve plus USD cash. Shares are the fully diluted count, because that is the company's own convention for mNAV and net bitcoin per share.</p>
      <div className="grid grid-cols-2 gap-x-4">
        <Fig k="btc_held" /><Fig k="debt" /><Fig k="preferred" /><Fig k="usd_assets" /><Fig k="shares_fdso" /><Fig k="btc_price_4pm" />
      </div>
      <h3 className="mt-4 font-semibold">The company's own floor</h3>
      <p className="text-sm">The company publishes a "BTC Floor". Our arithmetic reproduces it from the figures above, which is the check that the model matches the company's.</p>
      <Fig k="btc_floor_company" />
    </Section>
  );
}
