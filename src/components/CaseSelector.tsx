import { cases, TOTAL_SLOTS } from "../lib/cases";

interface Props {
  selectedCaseId: number | null;
  onSelect: (caseId: number) => void;
}

export default function CaseSelector({ selectedCaseId, onSelect }: Props) {
  return (
    <section className="w-full" aria-labelledby="case-selector-title">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id="case-selector-title" className="text-xs font-bold uppercase tracking-widest text-textSecondary">案例选择</h2>
        <span className="text-[10px] text-textMuted">{cases.length}/{TOTAL_SLOTS} 可用</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {cases.map((record) => (
          <button
            key={record.id}
            type="button"
            aria-pressed={selectedCaseId === record.id}
            onClick={() => onSelect(record.id)}
            className={`min-h-12 rounded-lg border px-2 py-1.5 text-left transition-colors ${selectedCaseId === record.id ? "border-primary/50 bg-primary/10 text-text" : "border-white/10 bg-white/[0.02] text-textSecondary hover:border-primary/30 hover:bg-primary/5"}`}
          >
            <span className="block truncate text-[11px] font-semibold">{record.title}</span>
            <span className="block truncate text-[9px] text-textMuted">{record.listSubtitle}</span>
          </button>
        ))}
        {Array.from({ length: TOTAL_SLOTS - cases.length }, (_, index) => (
          <button key={`reserved-${index}`} type="button" disabled className="min-h-12 cursor-not-allowed rounded-lg border border-dashed border-white/10 px-2 py-1.5 text-left text-[10px] text-textMuted opacity-60">
            案例待补充
          </button>
        ))}
      </div>
    </section>
  );
}
