import type { ReactNode } from "react";

export function Section({ id, n, title, intro, children }: { id: string; n: number; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="border-t border-border py-8">
      <h2 id={`${id}-h`} className="text-2xl font-semibold">{n}. {title}</h2>
      <div className="mt-2 space-y-2 text-base">{intro}</div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
