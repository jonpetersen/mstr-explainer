import { Fig } from "@/components/Fig";
import { Section } from "@/components/Section";
import type { ReactNode } from "react";

type Point = { text: string; figs?: string[]; see?: ReactNode };

const SUPPORTERS: Point[] = [
  { text: "Supporters regard bitcoin as a scarce asset to hold for the long term. The company holds the amount below, bought at the average price below.", figs: ["btc_held", "btc_avg_cost"] },
  { text: "They note that the borrowing is in fixed amounts: convertible notes and perpetual preferred stock. The size of these claims does not change with the bitcoin price (section 1).", figs: ["debt", "preferred"] },
  { text: "They point to the floor: the company's own measure puts it far below the bitcoin price used here.", figs: ["btc_floor_company", "floor_discount_pct"] },
  { text: "They say shares sold above NAV per share raise NAV per share for existing holders (section 2). The press-reported premium was far above 1.0x in November 2024, on the old definition.", see: <a href="#timeline">Section 6, mNAV chart</a> },
  { text: "They note the company is retiring preferred stock below its stated amount, which removes more in claims than the cash spent.", figs: ["strc_claims_cut", "strc_buyback_usd", "strc_net_reduction"] },
];
const CRITICS: Point[] = [
  { text: "Critics note the premium is close to 1.0x, so new shares add little to NAV per share (section 2).", figs: ["mnav_company"] },
  { text: "They compare the yearly fixed payments with the cash set aside for them: at today's obligation the reserve covers the number of years shown.", figs: ["annual_obligations", "runway_years"] },
  { text: "They note the company sold bitcoin between June and August 2026, so holdings fell before rising again.", figs: ["btc_held_jun_2026", "btc_low_aug_2026"] },
  { text: "They note that leverage magnifies falls in the bitcoin price: at this ratio, each 1% fall in the stack cuts NAV by more than 1%.", figs: ["leverage_now"] },
  { text: "They note that dual-class shares give one holder about a third of the votes.", figs: ["saylor_votes_pct"] },
  { text: "They note that most STRC is held by retail investors rather than institutions.", figs: ["strc_retail_pct"] },
];

function Column({ title, intro, points }: { title: string; intro: string; points: Point[] }) {
  return (
    <div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{intro}</p>
      <ul className="mt-2 space-y-4">
        {points.map((p) => (
          <li key={p.text} className="border-t border-border pt-2">
            <p>{p.text}</p>
            {p.see && <p className="text-sm">See {p.see}.</p>}
            {p.figs && <div className="mt-1 grid grid-cols-2 gap-x-4">{p.figs.map((k) => <Fig key={k} k={k} />)}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Readings() {
  return (
    <Section id="readings" n={7} title="Two readings" intro={<>
      <p>People who hold or follow the company read the same figures differently. Each column below states a reading in terms its holders would accept, and ties each point to a figure on this page.</p>
      <p>Neither column is a forecast or a recommendation. The page takes no side.</p>
    </>}>
      <div className="grid gap-8 md:grid-cols-2">
        <Column title="The supporters' case" intro="As its holders would put it." points={SUPPORTERS} />
        <Column title="The critics' case" intro="As its critics would put it." points={CRITICS} />
      </div>
    </Section>
  );
}
