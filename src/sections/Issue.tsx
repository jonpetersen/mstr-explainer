import { useState } from "react";
import { F, state } from "@/data";
import { Fig, Out } from "@/components/Fig";
import { Slider } from "@/components/Slider";
import { Section } from "@/components/Section";
import { fmtUsd, fmtX, fmtSats, fmtShares } from "@/lib/format.js";
import { issueAtPremium } from "@/lib/explain.js";
import { leverage } from "@/model/model.js";

const RAISE = 1e9;

export function Issue({ price }: { price: number }) {
  const [m, setM] = useState(F.mnav_company.value);
  const r = issueAtPremium(state, price, RAISE, m);
  const lev = leverage(state, price);
  const inputs = ["Premium slider", "Bitcoin price slider", "btc_held", "debt", "preferred", "usd_assets", "shares_fdso"];
  return (
    <Section id="issue" n={2} title="Selling new shares" intro={<>
      <p>The company raises money by selling new shares and buying bitcoin with the proceeds. The <b>premium</b> (also called mNAV) is the share price as a multiple of NAV per share. At 1.0x a buyer pays exactly the NAV per share. At 2.0x a buyer pays twice it.</p>
      <p>Set the premium below. The model sells a fixed $1B of new shares (an assumption, not a company figure) and buys bitcoin at the price you chose in section 1.</p>
    </>}>
      <Slider id="premium" label="Premium: share price / NAV per share" min={0.5} max={4} step={0.01} value={m} onChange={setM} format={(v) => fmtX(v)}
        marks={[{ value: 1, label: "1.0x: NAV per share rises above" }, { value: F.mnav_company.value, label: `${fmtX(F.mnav_company.value)}: today (company mNAV)` }, { value: lev, label: `${fmtX(lev)}: bitcoin per share rises above` }]} />
      {!r ? (
        <p className="font-medium">NAV per share is zero or negative at this bitcoin price, so a premium to it is not defined. Move the price in section 1 higher.</p>
      ) : (
        <>
          <p className="font-medium" aria-live="polite">
            {r.gainToExisting >= 0 ? "Existing holders gain" : "Existing holders lose"} {fmtUsd(Math.abs(r.gainToExisting))} and the new buyer {r.costToNewBuyer >= 0 ? "loses" : "gains"} {fmtUsd(Math.abs(r.costToNewBuyer))}. The two amounts are equal and opposite: what one side gains the other pays.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-x-4">
            <Out label="Gain to existing holders" value={fmtUsd(r.gainToExisting)} inputs={inputs} />
            <Out label="Cost to the new buyer" value={fmtUsd(r.costToNewBuyer)} inputs={inputs} />
            <Out label="NAV per share, before" value={fmtUsd(r.navPerShareBefore, { dp: 2 })} inputs={inputs} />
            <Out label="NAV per share, after" value={fmtUsd(r.navPerShareAfter, { dp: 2 })} inputs={inputs} />
            <Out label="Bitcoin per share, before" value={fmtSats(r.btcPerShareBefore)} inputs={inputs} />
            <Out label="Bitcoin per share, after" value={fmtSats(r.btcPerShareAfter)} inputs={inputs} />
            <Out label="New shares issued" value={fmtShares(r.newShares)} inputs={["Premium slider", "Bitcoin price slider", "$1B raise (assumption)"]} />
            <Out label="Issue price" value={fmtUsd(r.issuePrice, { dp: 2 })} inputs={["Premium slider", "NAV per share"]} />
          </div>
        </>
      )}
      <p className="mt-3 text-sm">Bitcoin per share is gross: bitcoin held divided by shares, in satoshis (1 satoshi is one hundred-millionth of a bitcoin). It differs from NAV per share, which subtracts what the company owes.</p>
      <p className="mt-2 text-sm">Why two thresholds: NAV per share rises whenever new shares are sold above 1.0x. Gross bitcoin per share rises only above the leverage multiple ({fmtX(lev)} at this bitcoin price), because debt and preferred sit ahead of common. A company with no debt or preferred would have a leverage of 1.0x and the two thresholds would coincide.</p>
      <div className="mt-2 grid grid-cols-2 gap-x-4"><Fig k="mnav_company" /><Fig k="shares_fdso" /></div>
    </Section>
  );
}
