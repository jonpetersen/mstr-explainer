import { F } from "@/data";
import { formatFigure, tag } from "@/lib/figures.js";

/** One sourced figure: value, tag (source, as-of date, kind) linking to the source, and its limit in a native details. */
export function Fig({ k, showLabel = true }: { k: string; showLabel?: boolean }) {
  const f = F[k];
  if (!f) throw new Error(`Unknown figure ${k}`);
  return (
    <div className="py-1">
      {showLabel && <div className="text-sm text-muted-foreground">{f.label}</div>}
      <div className="text-xl font-semibold tabular-nums">{formatFigure(f)}</div>
      <a className="inline-block py-1 text-sm" href={f.source_url} target="_blank" rel="noreferrer">{tag(f)}</a>
      <p className="text-sm text-muted-foreground">Limit: {f.limit}</p>
      {f.quote && (
        <details className="text-sm">
          <summary className="flex min-h-[44px] items-center text-muted-foreground">Source text</summary>
          <p className="pb-2 text-muted-foreground break-all"><q>{f.quote}</q></p>
        </details>
      )}
    </div>
  );
}

/** A model output at the reader's slider setting; names its inputs. */
export function Out({ label, value, inputs }: { label: string; value: string; inputs: string[] }) {
  return (
    <div className="py-1">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="text-xl font-semibold tabular-nums" aria-live="polite">{value}</div>
      <details className="text-sm text-muted-foreground">
        <summary className="flex min-h-[44px] items-center">Model output at your setting (derived)</summary>
        <p className="pb-2">Inputs: {inputs.map((i) => F[i]?.label ?? i).join("; ")}.</p>
      </details>
    </div>
  );
}
