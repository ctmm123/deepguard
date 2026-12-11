interface Props {
  caller?: string;
  callee?: string;
}

export default function CallNumbers({ caller, callee }: Props) {
  return (
    <dl className="mt-5 grid w-full grid-cols-2 gap-2 rounded-xl border border-white/5 bg-background/50 p-3 text-left">
      <div>
        <dt className="text-[9px] font-bold uppercase tracking-widest text-textMuted">主叫号码</dt>
        <dd className="mt-1 truncate font-mono text-xs text-textSecondary">{caller ?? "—"}</dd>
      </div>
      <div>
        <dt className="text-[9px] font-bold uppercase tracking-widest text-textMuted">被叫号码</dt>
        <dd className="mt-1 truncate font-mono text-xs text-textSecondary">{callee ?? "—"}</dd>
      </div>
    </dl>
  );
}
