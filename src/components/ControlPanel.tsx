import MochiRobot from "./MochiRobot";
import FreeForm from "./FreeForm";
import type { RunState } from "../hooks/useCaseRun";
import { RiskLevel, type CaseRecord, type FreeInput, type Mood, type VerdictLevel } from "../types";

export const riskPresentation: Record<VerdictLevel, { risk: RiskLevel; mood: Mood; color: string }> = {
  正常: { risk: RiskLevel.LOW, mood: "happy", color: "text-emerald-300" },
  中风险: { risk: RiskLevel.MEDIUM, mood: "serious", color: "text-amber-300" },
  中高风险: { risk: RiskLevel.MEDIUM, mood: "serious", color: "text-amber-300" },
  高风险: { risk: RiskLevel.HIGH, mood: "danger", color: "text-rose-300" },
  极高风险: { risk: RiskLevel.HIGH, mood: "danger", color: "text-rose-300" },
};

interface Props {
  record?: CaseRecord;
  state: RunState;
  compact: boolean;
  pending: boolean;
  onAction: () => void;
  submit: (input: FreeInput) => void;
}

const actions = { loading: "取消", revealing: "跳过，直接看结果", verdict: "再次判定", error: "重试" };

export default function ControlPanel({ record, state, compact, pending, onAction, submit }: Props) {
  const verdict = state.phase === "verdict" ? state.body.verdict : undefined;
  const presentation = verdict && riskPresentation[verdict.level];
  const busy = state.phase === "loading" || state.phase === "revealing";
  const action = actions[state.phase] ?? (record ? "判定" : "开始分析");
  const status = state.phase === "loading" ? "取数中…" : state.phase === "revealing" ? "判定进行中…"
    : state.phase === "error" ? "判定遇到问题" : verdict ? "判定完成"
    : record ? "待判定通话" : pending ? "自定义体验待接入" : "输入通话后开始分析";
  const sourceName = record ? `案例${record.title.split(" · ")[0].slice(2)}` : "自定义体验";

  return (
    <section className="dg-control custom-scrollbar bg-background px-3 py-3" aria-labelledby="dg-control-title">
      <h2 id="dg-control-title" className="sr-only">判定</h2>
      <div className={`dg-control-content ${record ? "" : "dg-control-free"}`}>
        <MochiRobot compact={compact} state={busy ? "analyzing" : verdict ? "result" : "idle"} riskLevel={presentation?.risk} mood={presentation?.mood} />
        <div className="dg-source min-w-0">
          <p className="font-semibold">{record?.title ?? "自定义体验"}</p>
          <p className="text-xs leading-relaxed text-textSecondary">{status}</p>
          {verdict && <p aria-hidden="true" className={`dg-badge mt-1 text-sm font-semibold ${presentation.color}`}>{verdict.level} · {verdict.score} / 100</p>}
        </div>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {state.phase === "verdict" && state.announce
            ? `${sourceName} 判定完成：${state.body.verdict.level}，${state.body.verdict.score} 分`
            : state.phase === "idle" && record ? `已选择${sourceName}，点击「判定」开始`
            : busy || state.phase === "pending_backend" ? status : ""}
        </div>
        {record ? <button type="button" className="dg-primary" onClick={onAction}>{action}</button>
          : <FreeForm action={action} busy={busy} submit={submit} resume={onAction} />}
      </div>
    </section>
  );
}
