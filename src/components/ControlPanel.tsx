import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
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
  const actionStyle = state.phase === "error" ? "dg-action-secondary dg-action-retry"
    : busy || verdict ? "dg-action-secondary" : "dg-primary";
  const status = state.phase === "loading" ? "取数中…" : state.phase === "revealing" ? "判定进行中…"
    : state.phase === "error" ? "判定遇到问题" : verdict ? "判定完成"
    : record ? "待判定通话" : pending ? "自定义体验待接入" : "输入通话后开始分析";
  const markedTurns = record?.transcript.filter(({ text }) => /【[^】]+】/.test(text)).length ?? 0;
  const allEvidenceVisible = state.phase === "verdict"
    || (state.phase === "revealing" && (state.stage === "risk" || state.stage === "score"));
  const visibleTurns = allEvidenceVisible ? markedTurns
    : state.phase === "revealing" && state.stage === "category"
      ? Math.ceil(markedTurns * (state.analyses + 1) / (state.body.analysis.length + 2)) : 0;
  let markedTurn = 0;
  const sourceName = record ? `案例${record.title.split(" · ")[0].slice(2)}` : "自定义体验";

  const actionBar = (
    <div className="dg-action-bar">
      {busy && <span className="dg-action-status">{status}</span>}
      <button type={record || busy ? "button" : "submit"} className={actionStyle}
        onClick={record || busy ? onAction : undefined}>{action}</button>
    </div>
  );

  return (
    <section className="dg-control bg-background px-3 pb-3 pt-2" aria-labelledby="dg-control-title">
      <header className="dg-column-heading">
        <h2 id="dg-control-title"><span aria-hidden="true" className="dg-step">02</span>通话与判定</h2>
      </header>
      <div className={`dg-control-content ${record ? "" : "dg-control-free custom-scrollbar"}`}>
        <div className="dg-core">
          <MochiRobot compact={compact} state={busy ? "analyzing" : verdict ? "result" : "idle"} riskLevel={presentation?.risk} mood={presentation?.mood} />
          <div className="min-w-0">
            <p className="text-sm font-semibold">{record?.title ?? "自定义体验"}</p>
            <p className="mt-1 text-xs leading-relaxed text-textSecondary">{status}</p>
            {verdict && <p aria-hidden="true" className={`dg-badge mt-1 text-sm font-semibold ${presentation.color}`}>{verdict.level} · <span className="font-mono">{verdict.score} / 100</span></p>}
          </div>
        </div>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {state.phase === "verdict" && state.announce
            ? `${sourceName} 判定完成：${state.body.verdict.level}，${state.body.verdict.score} 分`
            : state.phase === "idle" && record ? `已选择${sourceName}，点击「判定」开始`
            : busy || state.phase === "pending_backend" ? status : ""}
        </div>
        {record && (
          <section key={record.id} className="dg-call rounded-xl border border-border-dark bg-panel" aria-labelledby="dg-call-title">
            <div className="grid gap-2 p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <h3 id="dg-call-title" className="text-sm font-semibold">原始通话</h3>
                <p className="text-xs text-textSecondary">通话 ID <span className="font-mono">{record.call.callId}</span></p>
              </div>
              <dl className="dg-call-route text-sm">
                <div>
                  <dt className="text-xs text-textSecondary">主叫</dt>
                  <dd className="font-mono text-xs sm:text-sm">{record.call.caller}</dd>
                </div>
                <ArrowRight size={16} aria-hidden="true" className="text-secondary" />
                <div>
                  <dt className="text-xs text-textSecondary">被叫</dt>
                  <dd className="font-mono text-xs sm:text-sm">{record.call.callee}</dd>
                </div>
              </dl>
              <p id="dg-transcript-title" className="text-xs text-textSecondary">通话内容（ASR 转写）</p>
            </div>
            <div className="dg-call-transcript custom-scrollbar grid gap-2 px-3 pb-3 text-sm leading-relaxed"
              role="region" aria-labelledby="dg-transcript-title" tabIndex={0}>
              {record.transcript.map(({ speaker, text }, index) => {
                const parts = text.split(/【([^】]+)】/g);
                const highlighted = parts.length > 1 && ++markedTurn <= visibleTurns;
                return (
                  <p key={index} className="rounded-lg bg-background px-2.5 py-1.5">
                    <strong className="text-secondary">{speaker === "agent" ? "坐席" : "客户"}：</strong>
                    {parts.map((part, position) => position % 2 && highlighted
                      ? <mark key={position} className="dg-evidence">{part}</mark>
                      : <Fragment key={position}>{part}</Fragment>)}
                  </p>
                );
              })}
            </div>
          </section>
        )}
        {record ? actionBar : <FreeForm busy={busy} submit={submit}>{actionBar}</FreeForm>}
      </div>
    </section>
  );
}
