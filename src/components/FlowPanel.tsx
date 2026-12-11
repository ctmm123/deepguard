import { useEffect, useLayoutEffect, useRef } from "react";
import type { RunState } from "../hooks/useCaseRun";
import type { CaseRecord, Tone } from "../types";
import { riskPresentation } from "./ControlPanel";

const colors: Record<Tone, string> = { ok: "text-emerald-300", warn: "text-amber-300", high: "text-rose-300" };
const flags: Record<Tone, string> = { ok: "正常", warn: "关注", high: "异常" };
const card = "rounded-xl border border-border-dark bg-panel p-3 sm:p-4";
const stageLabels = ["取数", "分析", "结论"] as const;

function Skeleton({ active }: { active: boolean }) {
  return (
    <div aria-hidden="true" className="mt-3 grid gap-2">
      <span className={`dg-skeleton w-3/5 ${active ? "motion-safe:animate-pulse" : ""}`} />
      <span className="dg-skeleton w-2/5" />
    </div>
  );
}

function scrollToFlowIfBelow(anchor: HTMLElement | null, reducedMotion: boolean) {
  if (!anchor || !window.matchMedia("(max-width: 899px)").matches) return;
  let top = anchor.getBoundingClientRect().top;
  let height = window.innerHeight;
  if (window.parent !== window) {
    try {
      top += window.frameElement?.getBoundingClientRect().top ?? 0;
      height = window.parent.innerHeight;
    } catch {
      // A cross-origin parent has no readable viewport geometry.
    }
  }
  if (top > height * 0.7) anchor.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
}

interface Props {
  record?: CaseRecord;
  state: RunState;
  scrollStart: number;
  scrollAnchor: { current: HTMLElement | null };
}

export default function FlowPanel({ record, state, scrollStart, scrollAnchor }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const autoScroll = useRef(false);
  const touchStart = useRef(0);
  const last = useRef<Element | null>(null);
  const lastStart = useRef(0);
  const previousPhase = useRef<RunState["phase"]>("idle");
  const phase = state.phase;
  const showing = state.phase === "revealing" || state.phase === "verdict";
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const profileCount = state.phase === "revealing" ? state.profiles : undefined;
  const analysisCount = state.phase === "revealing" ? state.analyses : undefined;
  const showAnalysis = state.phase === "verdict" || (state.phase === "revealing" && state.showAnalysis);

  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
    autoScroll.current = false;
    last.current = null;
  }, [record?.id]);

  useEffect(() => {
    if (scrollStart === lastStart.current) return;
    lastStart.current = scrollStart;
    autoScroll.current = true;
    last.current = null;
    const frame = requestAnimationFrame(() => scrollToFlowIfBelow(scrollAnchor.current, reduce()));
    return () => cancelAnimationFrame(frame);
  }, [scrollStart, scrollAnchor]);

  useEffect(() => {
    const wasRevealing = previousPhase.current === "revealing";
    previousPhase.current = phase;
    if (!autoScroll.current || !scroller.current || !showing) return;
    if (phase === "verdict" && !wasRevealing) {
      // A direct verdict can create scroll space the placeholder did not have.
      scrollToFlowIfBelow(scrollAnchor.current, reduce());
    }
    const card = scroller.current.querySelectorAll("[data-flow-progress]");
    const newest = card[card.length - 1];
    if (!newest || last.current === newest) return;
    last.current = newest;
    const pane = scroller.current;
    if (pane.scrollHeight > pane.clientHeight + 1) {
      const panelBounds = pane.getBoundingClientRect();
      const bounds = newest.getBoundingClientRect();
      const delta = bounds.height > panelBounds.height || bounds.top < panelBounds.top
        ? bounds.top - panelBounds.top : Math.max(0, bounds.bottom - panelBounds.bottom);
      if (delta) pane.scrollBy({ top: delta, behavior: reduce() ? "auto" : "smooth" });
    } else if (phase === "revealing" || wasRevealing) {
      newest.scrollIntoView({ block: "nearest", behavior: reduce() ? "auto" : "smooth" });
    }
  }, [showing, phase, profileCount, analysisCount, showAnalysis, scrollAnchor]);

  function pauseIfAway(delta: number) {
    const pane = scroller.current;
    if (!pane || delta >= 0) return;
    const scrollArea = pane.scrollHeight > pane.clientHeight ? pane
      : pane.closest(".dg-legacy-embed") || document.scrollingElement;
    if (scrollArea && scrollArea.scrollHeight - scrollArea.clientHeight - scrollArea.scrollTop - delta > 24) {
      autoScroll.current = false;
      if (scrollArea === pane) pane.scrollTo({ top: pane.scrollTop, behavior: "instant" });
    }
  }

  const body = state.phase === "revealing" || state.phase === "verdict" ? state.body : undefined;
  const activeStage = phase === "loading" ? 0 : phase === "revealing"
    ? !state.showAnalysis ? 0 : state.analyses < state.body.analysis.length ? 1 : 2
    : phase === "verdict" ? 3 : -1;
  const showStages = Boolean(record) || phase === "loading" || showing;
  const disclaimer = "实际指标与阈值以接入方案为准，处置动作由业务系统决定";
  const footer = record ? `模拟演示数据，企业、号码与通话文本均为虚构，不构成真实风险判断；${disclaimer}` : disclaimer;

  return (
    <section ref={scrollAnchor} className="dg-flow" aria-labelledby="dg-flow-title">
      <div ref={scroller} className="dg-flow-scroll custom-scrollbar" onWheel={event => pauseIfAway(event.deltaY)}
        onTouchStart={event => { touchStart.current = event.touches[0].clientY; }}
        onTouchMove={event => { pauseIfAway(touchStart.current - event.touches[0].clientY); }}>
        <div className="dg-flow-content mx-auto grid gap-2 px-3 pb-3 pt-2">
          <header className="dg-column-heading">
            <h2 id="dg-flow-title"><span aria-hidden="true" className="dg-step">03</span>分析结果</h2>
            <span className="text-xs text-textSecondary">{record ? "模拟演示" : phase === "pending_backend" ? "自定义体验" : "实时分析"}</span>
          </header>
          {showStages && (
            <ol aria-label="分析进度" className="dg-flow-steps mb-1 text-xs text-textSecondary">
              {stageLabels.map((label, index) => (
                <li key={label} aria-current={index === activeStage ? "step" : undefined}
                  data-status={index < activeStage ? "done" : index === activeStage ? "active" : "waiting"}>
                  <span aria-hidden="true" className="mr-1 font-mono">0{index + 1}</span>{label}
                </li>
              ))}
            </ol>
          )}
          {phase === "idle" && <p className="px-1 text-sm text-textSecondary">{record ? "点击「判定」后开始分析。" : "提交语音地址或通话文本后，分析结果将显示在这里。"}</p>}
          {phase === "error" && <p role="alert" className={`${card} text-sm text-rose-300`}>{state.message}</p>}
          {phase === "pending_backend" && <div className={card}>
            <h3 className="mb-2 font-semibold">待接入</h3>
            <p className="text-sm leading-relaxed text-textSecondary">自定义体验正在接入真实分析服务，当前输入不会被发送或保存。可先在左侧选择六个案例中的任一个查看完整流程。</p>
          </div>}
          {showStages && (
            <>
              <section className={`${card} dg-flow-stage`} aria-labelledby="dg-profile-title">
                <h3 id="dg-profile-title" className="mb-2 text-sm font-semibold" data-flow-progress={body ? true : undefined}>
                  通话画像{body?.profile && ` · ${body.profile.length} 项指标`}
                </h3>
                {!body ? <Skeleton active={phase === "loading"} /> : body.profile === null ? (
                  <p className="text-sm text-textSecondary">未提供号码，已跳过取数</p>
                ) : (
                  <dl className="dg-metrics grid gap-1.5">
                    {body.profile.map(({ label, value, tone }, index) => {
                      const visible = profileCount === undefined || index < profileCount;
                      return (
                        <div key={index} data-flow-progress={visible ? true : undefined} data-waiting={visible ? undefined : true}
                          className="dg-flow-item rounded-lg border border-border-dark bg-background p-2 text-sm">
                          <dt className="text-xs text-textSecondary">{label}</dt>
                          <dd className="flex flex-wrap items-baseline gap-x-1.5"><strong>{value}</strong><span className={`text-xs ${colors[tone]}`}>{flags[tone]}</span></dd>
                        </div>
                      );
                    })}
                  </dl>
                )}
              </section>
              <section className={`${card} dg-flow-stage`} aria-labelledby="dg-analysis-title">
                <h3 id="dg-analysis-title" className="mb-2 text-sm font-semibold" data-flow-progress={showAnalysis ? true : undefined}>类目识别与通话行为</h3>
                {!body ? <Skeleton active={false} /> : (
                  <div className="grid gap-1.5">
                    {body.analysis.map(({ name, conclusion, tone, evidence }, index) => {
                      const visible = showAnalysis && (analysisCount === undefined || index < analysisCount);
                      return (
                        <article key={index} data-flow-progress={visible ? true : undefined} data-waiting={visible ? undefined : true}
                          className="dg-flow-item rounded-lg border border-border-dark bg-background p-2.5 text-sm">
                          <h4 className="font-semibold">{name}</h4>
                          <p>{conclusion} <span className={`text-xs ${colors[tone]}`}>{flags[tone]}</span></p>
                          <ul className="mt-1 list-disc space-y-1 pl-5 text-textSecondary">{evidence.map((item, position) => <li key={position}>{item}</li>)}</ul>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
              <section className={`${card} dg-flow-stage ${phase === "verdict" ? "border-primary" : ""}`} aria-labelledby="dg-verdict-title"
                data-flow-progress={phase === "verdict" ? true : undefined}>
                <h3 id="dg-verdict-title" className="text-sm font-semibold">判定结论</h3>
                {body ? (
                  <div className="dg-flow-item" data-waiting={phase === "verdict" ? undefined : true}>
                    <div className="my-1 flex flex-wrap items-baseline justify-between gap-x-2">
                      <strong className={riskPresentation[body.verdict.level].color}>{body.verdict.level}</strong>
                      <span><strong className="font-mono">{body.verdict.score} / 100</strong> 风险分</span>
                    </div>
                    {record && <p className="mb-1 text-sm font-medium">{record.tagline}</p>}
                    <p className="text-sm leading-relaxed text-textSecondary">{body.verdict.summary}</p>
                  </div>
                ) : <Skeleton active={false} />}
              </section>
            </>
          )}
        </div>
      </div>
      <p className="dg-disclaimer border-t border-border-dark bg-background px-3 py-2 text-xs text-textSecondary">{footer}</p>
    </section>
  );
}
