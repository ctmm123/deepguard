import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import type { RunState } from "../hooks/useCaseRun";
import type { CaseRecord, Tone } from "../types";
import { riskPresentation } from "./ControlPanel";

const colors: Record<Tone, string> = { ok: "text-emerald-300", warn: "text-amber-300", high: "text-rose-300" };
const flags: Record<Tone, string> = { ok: "正常", warn: "关注", high: "异常" };
const card = "rounded-xl border border-border-dark bg-panel p-3 sm:p-4";

function PhoneCall({ record, collapse }: { record: CaseRecord; collapse: boolean }) {
  const details = useRef<HTMLDetailsElement>(null);
  useLayoutEffect(() => {
    if (details.current) details.current.open = !collapse;
  }, [collapse, record.id]);

  return (
    <details ref={details} open={!collapse} className="rounded-xl border border-border-dark bg-panel">
      <summary className="min-h-11 cursor-pointer rounded-xl px-3 py-2.5 font-semibold sm:px-4">
        ① 原始通话 <span className="ml-1 text-xs font-normal text-textSecondary">{record.call.callId}</span>
      </summary>
      <div className="grid gap-3 border-t border-border-dark p-3 sm:p-4">
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <div className="flex flex-wrap gap-x-1.5"><dt className="text-textSecondary">通话 ID</dt><dd>{record.call.callId}</dd></div>
          <div className="flex flex-wrap gap-x-1.5"><dt className="text-textSecondary">主叫</dt><dd>{record.call.caller}</dd></div>
          <div className="flex flex-wrap gap-x-1.5"><dt className="text-textSecondary">被叫</dt><dd>{record.call.callee}</dd></div>
        </dl>
        <div className="grid gap-2 text-sm leading-relaxed">
          <p className="text-xs text-textSecondary">通话内容（ASR 转写）</p>
          {record.transcript.map(({ speaker, text }, index) => (
            <p key={index} className="rounded-lg bg-background px-2.5 py-1.5">
              <strong className="text-sky-300">{speaker === "agent" ? "坐席" : "客户"}：</strong>
              {text.split(/【([^】]+)】/g).map((part, position) => position % 2
                ? <mark key={position} className="rounded bg-amber-300/18 px-0.5 text-amber-200">{part}</mark>
                : <Fragment key={position}>{part}</Fragment>)}
            </p>
          ))}
        </div>
      </div>
    </details>
  );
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

  useLayoutEffect(() => {
    if (scrollStart === lastStart.current) return;
    lastStart.current = scrollStart;
    autoScroll.current = true;
    last.current = null;
    if (!window.matchMedia("(max-width: 899px)").matches || !scrollAnchor.current) return;
    let top = scrollAnchor.current.getBoundingClientRect().top;
    let height = window.innerHeight;
    if (window.parent !== window) {
      try {
        top += window.frameElement?.getBoundingClientRect().top ?? 0;
        height = window.parent.innerHeight;
      } catch {
        // A cross-origin parent has no readable viewport geometry.
      }
    }
    if (top > height * 0.7) scrollAnchor.current.scrollIntoView({ block: "start", behavior: reduce() ? "auto" : "smooth" });
  }, [scrollStart, scrollAnchor]);

  useEffect(() => {
    const wasRevealing = previousPhase.current === "revealing";
    previousPhase.current = phase;
    if (!autoScroll.current || !scroller.current || !showing) return;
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
  }, [showing, phase, profileCount, analysisCount, showAnalysis]);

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
  const disclaimer = "实际指标与阈值以接入方案为准，处置动作由业务系统决定";
  const footer = record ? `模拟演示数据，企业、号码与通话文本均为虚构，不构成真实风险判断；${disclaimer}` : disclaimer;

  return (
    <section ref={scrollAnchor} className="dg-flow" aria-labelledby="dg-flow-title">
      <div ref={scroller} className="dg-flow-scroll custom-scrollbar" onWheel={event => pauseIfAway(event.deltaY)}
        onTouchStart={event => { touchStart.current = event.touches[0].clientY; }}
        onTouchMove={event => { pauseIfAway(touchStart.current - event.touches[0].clientY); }}>
        <div className="dg-flow-content mx-auto grid gap-2 px-2 py-3 [overflow-wrap:anywhere]">
          <header className="flex flex-wrap items-baseline justify-between gap-1 px-1">
            <h2 id="dg-flow-title" className="font-semibold">分析结果</h2>
            <span className="text-xs text-textSecondary">{record ? "模拟演示" : phase === "pending_backend" ? "自定义体验" : "实时分析"}</span>
          </header>
          {record && <PhoneCall record={record} collapse={phase !== "idle" && !(state.phase === "verdict" && !state.announce)} />}
          {phase === "idle" && <p className={`${card} text-sm text-textSecondary`}>{record ? "点击中间的「判定」，依次查看取数、分析与结论。" : "提交语音地址或通话文本后，分析结果将显示在这里。"}</p>}
          {phase === "loading" && <p className={`${card} text-sm text-textSecondary`}>取数中…</p>}
          {phase === "error" && <p role="alert" className={`${card} text-sm text-rose-300`}>{state.message}</p>}
          {phase === "pending_backend" && <div className={card}>
            <h3 className="mb-2 font-semibold">待接入</h3>
            <p className="text-sm leading-relaxed text-textSecondary">自定义体验正在接入真实分析服务，当前输入不会被发送或保存。可先在左侧选择六个案例中的任一个查看完整流程。</p>
          </div>}
          {body && <section className={card} aria-labelledby="dg-profile-title">
            <h3 id="dg-profile-title" className="mb-2 font-semibold" data-flow-progress>② 取数{body.profile && ` · ${body.profile.length} 项画像指标`}</h3>
            {body.profile === null ? <p className="text-sm text-textSecondary">未提供号码，已跳过取数</p> : (
              <dl className="dg-metrics grid gap-1.5">
                {body.profile.slice(0, profileCount).map(({ label, value, tone }, index) => (
                  <div key={index} data-flow-progress className="rounded-lg border border-border-dark bg-background p-2 text-sm">
                    <dt className="text-xs text-textSecondary">{label}</dt>
                    <dd className="flex flex-wrap items-baseline gap-x-1.5"><strong>{value}</strong><span className={`text-xs ${colors[tone]}`}>{flags[tone]}</span></dd>
                  </div>
                ))}
              </dl>
            )}
          </section>}
          {body && showAnalysis && <section className={card} aria-labelledby="dg-analysis-title">
            <h3 id="dg-analysis-title" className="mb-2 font-semibold" data-flow-progress>③ 分析 · 类目识别与通话行为</h3>
            <div className="grid gap-1.5">
              {body.analysis.slice(0, analysisCount).map(({ name, conclusion, tone, evidence }, index) => (
                <article key={index} data-flow-progress className="rounded-lg border border-border-dark bg-background p-2.5 text-sm">
                  <h4 className="font-semibold">{name}</h4>
                  <p>{conclusion} <span className={`text-xs ${colors[tone]}`}>{flags[tone]}</span></p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-textSecondary">{evidence.map((item, position) => <li key={position}>{item}</li>)}</ul>
                </article>
              ))}
            </div>
          </section>}
          {state.phase === "verdict" && <section className={`${card} border-sky-700`} aria-labelledby="dg-verdict-title" data-flow-progress>
            <h3 id="dg-verdict-title" className="font-semibold">④ 判定结论</h3>
            <div className="my-1 flex flex-wrap items-baseline justify-between gap-x-2">
              <strong className={riskPresentation[state.body.verdict.level].color}>{state.body.verdict.level}</strong>
              <span><strong>{state.body.verdict.score}</strong> / 100 风险分</span>
            </div>
            {record && <p className="mb-1 text-sm font-medium">{record.tagline}</p>}
            <p className="text-sm leading-relaxed text-textSecondary">{state.body.verdict.summary}</p>
          </section>}
        </div>
      </div>
      <p className="dg-disclaimer border-t border-border-dark bg-background px-3 py-2 text-xs text-textSecondary">{footer}</p>
    </section>
  );
}
