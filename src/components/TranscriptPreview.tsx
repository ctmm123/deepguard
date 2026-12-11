import type { CaseRecord } from "../types";

interface Props {
  transcript?: CaseRecord["transcript"];
}

export default function TranscriptPreview({ transcript }: Props) {
  return (
    <section className="mt-3 w-full text-left" aria-labelledby="transcript-preview-title">
      <h2 id="transcript-preview-title" className="mb-2 text-[10px] font-bold uppercase tracking-widest text-textMuted">ASR 转写 · 只读</h2>
      <div className="custom-scrollbar max-h-32 space-y-2 overflow-y-auto rounded-xl border border-white/5 bg-background/50 p-3" aria-live="polite">
        {transcript?.length ? transcript.map((line, index) => (
          <p key={`${line.speaker}-${index}`} className="text-[11px] leading-relaxed text-textSecondary">
            <span className={`mr-1 font-bold ${line.speaker === "agent" ? "text-secondary" : "text-danger"}`}>{line.speaker === "agent" ? "主叫" : "被叫"}：</span>
            {line.text}
          </p>
        )) : <p className="text-[11px] text-textMuted">选择案例后显示转写内容</p>}
      </div>
    </section>
  );
}
