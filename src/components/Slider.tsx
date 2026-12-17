import { markerPct } from "@/lib/explain.js";

export type Mark = { value: number; label: string };

/** Native range input with a visible value, aria-valuetext and labelled marks on the track. Marks must be sorted by value. */
export function Slider({ id, label, min, max, step, value, onChange, format, marks = [] }: {
  id: string; label: string; min: number; max: number; step: number; value: number;
  onChange: (v: number) => void; format: (v: number) => string; marks?: Mark[];
}) {
  const shown = marks.map((m) => ({ ...m, pct: markerPct(m.value, min, max) })).filter((m) => m.pct !== null) as (Mark & { pct: number })[];
  return (
    <div className="my-3">
      <label htmlFor={id} className="flex items-baseline justify-between gap-3">
        <span className="font-medium">{label}</span>
        <output htmlFor={id} className="text-lg font-semibold tabular-nums">{format(value)}</output>
      </label>
      <div className="relative">
        <input id={id} type="range" min={min} max={max} step={step} value={value}
          aria-valuetext={format(value)} onChange={(e) => onChange(Number(e.target.value))} />
        <div className="pointer-events-none absolute inset-x-3 top-0 h-11" aria-hidden="true">
          {shown.map((m) => <span key={m.label} className="absolute top-[14px] h-4 w-0.5 bg-foreground" style={{ left: `${m.pct}%` }} />)}
        </div>
      </div>
      <div className="relative mx-3" style={{ height: shown.length * 20 + 4 }}>
        {shown.map((m, i) => (
          <span key={m.label} className="absolute whitespace-nowrap text-xs" style={{
            left: `${m.pct}%`, top: i * 20,
            // Start each label at its tick (end it there on the right half) so label and tick line up.
            transform: m.pct < 50 ? "none" : "translateX(-100%)",
          }}>{m.label}</span>
        ))}
      </div>
    </div>
  );
}
