import { F, holdings, mnavRows, type Row } from "@/data";
import { Section } from "@/components/Section";
import { markerPct } from "@/lib/explain.js";
import { fmtBtc, fmtDate, fmtX } from "@/lib/format.js";

const W = 360, L = 42, R = 10, T = 14, B = 22;
const t0 = Date.parse("2020-08-01"), t1 = Date.parse("2026-12-31");
const BREAK = "2026-07-23";
const px = (d: string) => L + ((markerPct(Date.parse(d), t0, t1) ?? 0) / 100) * (W - L - R);
const YEARS = [2021, 2022, 2023, 2024, 2025, 2026];

function XAxis({ h }: { h: number }) {
  return (
    <g>
      <line x1={px("2020-08-10")} x2={px("2026-12-13")} y1={h - B} y2={h - B} stroke="#9ca3af" />
      {YEARS.map((y) => (
        <g key={y}>
          <line x1={px(`${y}-01-01`)} x2={px(`${y}-01-01`)} y1={h - B} y2={h - B + 4} stroke="#9ca3af" />
          <text x={px(`${y}-01-01`)} y={h - 4} fontSize="12" textAnchor="middle" fill="#4b5563">{y}</text>
        </g>
      ))}
    </g>
  );
}

function Holdings() {
  const H = 190, MAX = 900000;
  const y = (v: number) => T + (1 - v / MAX) * (H - T - B);
  const last = holdings[holdings.length - 1];
  const pts = holdings.map((r) => `${px(r.date)},${y(r.value)}`).join(" ");
  const sale = holdings.find((r) => r.date === "2026-08-09")!;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby="th-t th-d" className="block">
      <title id="th-t">Bitcoin held by Strategy, 2020 to December 2026</title>
      <desc id="th-d">Holdings rose from {fmtBtc(holdings[0].value)} in August 2020 to {fmtBtc(last.value)} on 13 December 2026, with a dip to {fmtBtc(sale.value)} in August 2026 after bitcoin sales.</desc>
      <line x1={L - 6} x2={L - 6} y1={y(last.value)} y2={y(0)} stroke="#9ca3af" />
      {[0, 400000, 800000].map((v) => (
        <text key={v} x={L - 10} y={y(v) + 4} fontSize="12" textAnchor="end" fill="#4b5563">{v === 0 ? "0" : `${v / 1000}k`}</text>
      ))}
      <polyline points={pts} fill="none" stroke="#6b7280" strokeWidth="1.5" />
      {holdings.slice(0, -1).map((r) => <circle key={r.date} cx={px(r.date)} cy={y(r.value)} r="2.5" fill="#6b7280"><title>{`${fmtDate(r.date)}: ${fmtBtc(r.value)}`}</title></circle>)}
      <circle cx={px(last.date)} cy={y(last.value)} r="4.5" fill="#1d4ed8"><title>{`${fmtDate(last.date)}: ${fmtBtc(last.value)}`}</title></circle>
      <text x={px(last.date) - 6} y={y(last.value) - 8} fontSize="13" fontWeight="600" textAnchor="end" fill="#1d4ed8">{fmtBtc(last.value)}</text>
      <line x1={px(sale.date)} x2={px(sale.date)} y1={y(sale.value) + 6} y2={y(330000)} stroke="#111827" strokeWidth="0.75" />
      <text x={W - R} y={y(330000) + 10} fontSize="12" textAnchor="end" fill="#111827">Jun to Aug 2026:</text>
      <text x={W - R} y={y(330000) + 24} fontSize="12" textAnchor="end" fill="#111827">bitcoin sold,</text>
      <text x={W - R} y={y(330000) + 38} fontSize="12" textAnchor="end" fill="#111827">{`${F.btc_held_jun_2026.value.toLocaleString("en-GB")} to ${F.btc_low_aug_2026.value.toLocaleString("en-GB")}`}</text>
      <XAxis h={H} />
    </svg>
  );
}

function Mnav() {
  const H = 170, MAX = 4;
  const y = (v: number) => T + (1 - v / MAX) * (H - T - B);
  const bx = px(BREAK);
  const last = mnavRows[mnavRows.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby="tm-t tm-d" className="block">
      <title id="tm-t">Strategy mNAV, November 2024 to December 2026, with a break where the definition changed</title>
      <desc id="tm-d">Points before 23 July 2026 use an older definition and cannot be compared with points after it. The 3.89x point is a press report. Latest company value {fmtX(last.value)}.</desc>
      <line x1={L - 6} x2={L - 6} y1={y(4)} y2={y(1)} stroke="#9ca3af" />
      {[1, 2, 3, 4].map((v) => <text key={v} x={L - 10} y={y(v) + 4} fontSize="12" textAnchor="end" fill="#4b5563">{v}x</text>)}
      <line x1={bx} x2={bx} y1={T} y2={y(1) + 10} stroke="#111827" strokeDasharray="3 3" />
      <text x={bx - 5} y={T + 24} fontSize="12" textAnchor="end" fill="#111827">definition changed:</text>
      <text x={bx - 5} y={T + 38} fontSize="12" textAnchor="end" fill="#111827">not comparable</text>
      {mnavRows.map((r) => {
        const press = r.kind === "press", isNew = r.definition === "new", isLast = r === last;
        return (
          <circle key={r.date} cx={px(r.date)} cy={y(r.value)} r={isLast ? 4.5 : 3.5}
            fill={press ? "#fff" : isNew ? "#1d4ed8" : "#9ca3af"} stroke={press ? "#6b7280" : "none"} strokeWidth="1.5">
            <title>{`${fmtDate(r.date)}: ${fmtX(r.value, 2)} (${r.kind}, ${isNew ? "new" : "old"} definition)`}</title>
          </circle>
        );
      })}
      <text x={px("2024-11-20") - 8} y={y(3.89) + 4} fontSize="12" textAnchor="end" fill="#374151">3.89x press, old definition</text>
      <text x={W - 2} y={y(1) + 28} fontSize="13" fontWeight="600" textAnchor="end" fill="#1d4ed8">{fmtX(last.value)} now</text>
      <XAxis h={H} />
    </svg>
  );
}

function DataTable({ rows, unit, mnav }: { rows: Row[]; unit: (v: number) => string; mnav?: boolean }) {
  return (
    <details className="mt-1 text-sm">
      <summary className="flex min-h-[44px] items-center text-muted-foreground">Data table with sources</summary>
      <ul className="pb-2">
        {rows.map((r) => (
          <li key={r.date} className="border-b border-border py-1">
            <b className="tabular-nums">{unit(r.value)}</b>, as of {fmtDate(r.date)}, {r.kind}{mnav ? `, ${r.definition} definition` : ""}. <a href={r.source_url} target="_blank" rel="noreferrer">{r.source_label}</a>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function TimelineSection() {
  return (
    <Section id="timeline" n={6} title="Timeline, 2020 to date" intro={<>
      <p>Two charts share one time axis. The first shows how much bitcoin the company has held. The second shows the mNAV, the share price as a multiple of NAV per share.</p>
      <p>The company changed what it calls mNAV on 23 July 2026. Points before and after are not comparable, so the chart breaks there.</p>
    </>}>
      <h3 className="font-semibold">Bitcoin held</h3>
      <Holdings />
      <p className="text-sm text-muted-foreground">Each dot is a filed or company-published holding. Grey dots are older, the blue dot is the latest (13 Dec 2026, 8-K).</p>
      <DataTable rows={holdings} unit={fmtBtc} />
      <h3 className="mt-5 font-semibold">mNAV</h3>
      <Mnav />
      <p className="text-sm text-muted-foreground">Grey: old definition (enterprise value / bitcoin value). Blue: new definition (share price / net bitcoin per share, fully diluted). Hollow: press report, not company-published.</p>
      <DataTable rows={mnavRows} unit={(v) => fmtX(v)} mnav />
    </Section>
  );
}
