import { Fig } from "@/components/Fig";
import { Section } from "@/components/Section";

export function Carry() {
  return (
    <Section id="carry" n={3} title="Carry and runway" intro={<>
      <p>The company owes interest on its <b>convertible notes</b> (loans the lender may swap for shares) and dividends on its preferred stock. Together these are fixed payments due whatever the bitcoin price does.</p>
      <p>It keeps a cash pile, the <b>USD Reserve</b>, which the company says is earmarked for these payments. Dividing the reserve by one year of payments gives the number of years the reserve alone would last.</p>
    </>}>
      <div className="grid grid-cols-2 gap-x-4">
        <Fig k="annual_obligations" /><Fig k="monthly_obligations_derived" /><Fig k="usd_reserve" /><Fig k="runway_years" />
      </div>
      <p className="mt-3">The reserve covers the number of years shown above, as arithmetic only. After the reserve is spent the same payments still fall due, and they would have to be met from other sources. This page does not model which.</p>
      <h3 className="mt-4 font-semibold">An older press figure</h3>
      <p className="text-sm">A press report gave a monthly figure for preferred dividends. It is stale: it was based on more preferred stock than the company has now, and it excludes interest.</p>
      <Fig k="monthly_obligations_press" />
    </Section>
  );
}
