import { cases, TOTAL_SLOTS } from "../lib/cases";
import type { Source } from "../types";

interface Props {
  source: Source;
  pending: boolean;
  select: (source: Source) => void;
}

export default function CasePanel({ source, pending, select }: Props) {
  return (
    <section className="dg-cases custom-scrollbar bg-panel p-3" aria-labelledby="dg-cases-title">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-1 px-1">
        <h2 id="dg-cases-title" className="font-semibold">案例选择</h2>
        <span className="text-xs text-textSecondary">{cases.length}/{TOTAL_SLOTS} 可用</span>
      </header>
      <ul className="dg-case-list grid gap-1.5" aria-label="案例列表">
        {cases.map(record => (
          <li key={record.id} className="min-w-0">
            <button type="button" aria-pressed={source.kind === "case" && source.id === record.id}
              className="dg-case-button block min-h-14 w-full rounded-lg border border-border-dark border-l-[3px] bg-background px-2.5 py-1.5 text-left hover:bg-card aria-pressed:border-l-sky-400 aria-pressed:bg-sky-500/12"
              onClick={() => select({ kind: "case", id: record.id })}>
              <strong className="block text-sm font-semibold">{record.title}</strong>
              <span className="block text-xs text-textSecondary">{record.listSubtitle}</span>
            </button>
          </li>
        ))}
        {Array.from({ length: TOTAL_SLOTS - cases.length }, (_, index) => {
          const slot = String(cases.length + index + 1).padStart(2, "0");
          return <li key={`slot-${slot}`} className="dg-reserved flex min-h-9 cursor-default items-center rounded-lg border border-dashed border-border-dark px-3 py-2 text-xs text-textSecondary">案例 {slot} · 案例待补充</li>;
        })}
      </ul>
      {cases.length < TOTAL_SLOTS && <p className="dg-more mt-2 px-1 text-[13px] text-textSecondary">更多案例陆续补充</p>}
      <div className="mt-3 border-t border-border-dark pt-2">
        <button type="button" aria-pressed={source.kind === "free"} onClick={() => select({ kind: "free" })}
          className="min-h-11 w-full rounded-lg border border-border-dark border-l-[3px] px-2.5 py-1.5 text-left text-sm font-medium hover:bg-card aria-pressed:border-l-sky-400 aria-pressed:bg-sky-500/12">
          自定义体验{pending && " · 待接入"}
        </button>
      </div>
    </section>
  );
}
