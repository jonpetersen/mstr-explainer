import { useState } from "react";
import { F } from "@/data";
import { Who } from "@/sections/Who";
import { Issue } from "@/sections/Issue";
import { Carry } from "@/sections/Carry";
import { Buyback } from "@/sections/Buyback";
import { Holders } from "@/sections/Holders";
import { TimelineSection } from "@/sections/Timeline";
import { Readings } from "@/sections/Readings";
import { Footer, NOTICE } from "@/sections/Footer";

export function App() {
  const [price, setPrice] = useState(F.btc_price_4pm.value);
  return (
    <main className="mx-auto max-w-[720px] px-4 py-6">
      <header className="pb-6">
        <h1 className="text-3xl font-bold">How Strategy (MSTR) works</h1>
        <p className="mt-2 text-lg">An interactive explainer of a company that holds bitcoin with borrowed money: who is paid first, what new shares do, and what it owes each year.</p>
        <p className="mt-2 text-sm text-muted-foreground">Data as of the 15 Dec 2026 close. Holdings and cash are as of 13 Dec 2026. Each figure carries its own date, source and limit.</p>
        <p role="note" className="mt-3 rounded border border-border bg-secondary p-3 text-sm font-medium">{NOTICE}</p>
      </header>
      <Who price={price} setPrice={setPrice} />
      <Issue price={price} />
      <Carry />
      <Buyback price={price} />
      <Holders />
      <TimelineSection />
      <Readings />
      <Footer />
    </main>
  );
}
