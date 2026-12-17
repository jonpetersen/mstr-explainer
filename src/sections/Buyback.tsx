import { useState } from "react";
import { F, state } from "@/data";
import { Fig, Out } from "@/components/Fig";
import { Slider } from "@/components/Slider";
import { Section } from "@/components/Section";
import { fmtUsd, fmtShares } from "@/lib/format.js";
import { sellCommonToRetirePreferred } from "@/model/model.js";

export function Buyback({ price }: { price: number }) {
  const [spend, setSpend] = useState(300e6);
  const [strc, setStrc] = useState(F.strc_price.value);
  const r = sellCommonToRetirePreferred(state, price, spend, F.share_price.value, strc, F.strc_stated.value);
  const inputs = ["Amount slider", "STRC price slider", "share_price", "Bitcoin price slider", "debt", "preferred", "usd_assets", "shares_fdso"];
  return (
    <Section id="now" n={4} title="What the company is doing now" intro={<>
      <p>Strategy is selling new common shares and using the cash to buy back its own preferred stock. One preferred series, <b>STRC</b>, is meant to trade near its $100 <b>stated amount</b> (the face value that sets the claim). It now trades below that.</p>
      <p>Buying a $100 claim for less than $100 removes more in claims than the cash spent. New shares, though, add to the share count. The figures below are last week's filed numbers.</p>
    </>}>
      <div className="grid grid-cols-2 gap-x-4">
        <Fig k="strc_buyback_shares" /><Fig k="strc_buyback_usd" /><Fig k="strc_buyback_avg" /><Fig k="strc_stated" />
        <Fig k="strc_claims_cut" /><Fig k="strc_net_reduction" /><Fig k="mstr_shares_sold_week" /><Fig k="strc_price" />
      </div>
      <p className="mt-2 text-sm">The 8-K states the repurchase was funded with net proceeds from MSTR share sales.</p>
      <h3 className="mt-4 font-semibold">Try it</h3>
      <p className="text-sm">The model sells common stock at the 15 Dec MSTR price and spends all proceeds retiring STRC at the price you set. It uses the bitcoin price from section 1.</p>
      <Slider id="spend" label="Amount raised and spent" min={0} max={1e9} step={1e6} value={spend} onChange={setSpend} format={(v) => fmtUsd(v)} />
      <Slider id="strc" label="STRC price" min={80} max={100} step={0.01} value={strc} onChange={setStrc} format={(v) => fmtUsd(v, { dp: 2 })} />
      <div className="grid grid-cols-2 gap-x-4">
        <Out label="Claims cut" value={fmtUsd(r.claimsCut)} inputs={inputs} />
        <Out label="New shares issued" value={fmtShares(r.newShares)} inputs={inputs} />
        <Out label="NAV per share, before" value={fmtUsd(r.navPerShareBefore, { dp: 2 })} inputs={inputs} />
        <Out label="NAV per share, after" value={fmtUsd(r.navPerShareAfter, { dp: 2 })} inputs={inputs} />
      </div>
    </Section>
  );
}
