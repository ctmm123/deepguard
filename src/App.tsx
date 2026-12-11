import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import CasePanel from "./components/CasePanel";
import ControlPanel from "./components/ControlPanel";
import FlowPanel from "./components/FlowPanel";
import { useCaseRun } from "./hooks/useCaseRun";
import { cases } from "./lib/cases";
import { embed, initialCaseId, parentOrigin } from "./lib/config";
import { provider } from "./lib/provider";
import type { FreeInput } from "./types";

const compactQuery = window.matchMedia("(max-width: 1119px)");
const mobileQuery = window.matchMedia("(max-width: 899px)");
const bridgeOrigin = window.parent !== window ? parentOrigin : null;
const defaultCase = cases.find(({ id }) => id === initialCaseId) ?? cases[0];

// The same grid drives both the independent page and the embedded experience.
const layout = `
  html, body, #root { height: 100%; }
  .dg-shell { display: flex; flex-direction: column; min-height: 720px; height: 100%; }
  .dg-shell > header { padding-block: 8px; }
  .dg-shell.dg-embed { min-height: 0; }
  .dg-grid {
    display: grid;
    width: 100%;
    max-width: 1600px;
    min-height: 0;
    flex: 1;
    margin-inline: auto;
    grid-template: "cases control flow" minmax(0, 1fr) / clamp(216px, 20%, 260px) clamp(248px, 24%, 320px) minmax(0, 1fr);
  }
  .dg-cases { grid-area: cases; border-inline-end: 1px solid var(--color-border-dark); }
  .dg-control { grid-area: control; border-inline-end: 1px solid var(--color-border-dark); }
  .dg-cases, .dg-control, .dg-flow-scroll { min-width: 0; min-height: 0; overflow: auto; overflow-wrap: anywhere; }
  .dg-case-list { grid-template-columns: minmax(0, 1fr); }
  .dg-more { display: none; }
  .dg-control-content { display: grid; align-content: start; gap: 12px; text-align: center; }
  .dg-control-case {
    height: 100%;
    grid-template-columns: 64px minmax(0, 1fr);
    grid-template-rows: auto minmax(0, max-content) auto;
    align-items: center;
    text-align: start;
  }
  .dg-control-case > :is(.dg-call, .dg-primary) { grid-column: 1 / -1; }
  .dg-call { display: flex; flex-direction: column; min-height: 0; max-height: 100%; align-self: start; }
  .dg-call-transcript { overflow: auto; }
  .dg-call-transcript:focus-visible { outline: 2px solid #7dd3fc; outline-offset: -2px; }
  .dg-control-free { gap: 8px; }
  .dg-free-form { text-align: start; }
  .dg-primary {
    min-height: 44px;
    min-width: 0;
    padding: 8px 12px;
    border-radius: 8px;
    background: #38bdf8;
    color: #060d1c;
    font-size: 14px;
    font-weight: 700;
  }
  .dg-primary:hover { background: #7dd3fc; }
  .dg-shell :is(button, input, textarea, summary):focus-visible { outline: 2px solid #7dd3fc; outline-offset: 2px; }
  .dg-shell button { cursor: pointer; }
  .dg-flow { grid-area: flow; container-type: inline-size; display: flex; flex-direction: column; min-height: 0; min-width: 0; }
  .dg-flow-scroll { flex: 1; overflow-anchor: none; }
  .dg-flow-content { max-width: 880px; }
  .dg-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @container (min-width: 600px) { .dg-metrics { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 1119px) {
    .dg-grid { grid-template: "cases control" auto "cases flow" minmax(0, 1fr) / 220px minmax(0, 1fr); }
    .dg-control { border-inline-end: 0; border-block-end: 1px solid var(--color-border-dark); }
    .dg-control-content { grid-template-columns: 64px minmax(0, 1fr) minmax(0, auto); align-items: center; text-align: start; }
    .dg-control-case { height: auto; grid-template-columns: 64px minmax(0, 1fr); grid-template-rows: auto; }
    .dg-call-transcript { max-height: min(24vh, 15rem); }
    .dg-control-free { grid-template-columns: 64px minmax(0, 1fr); }
    .dg-free-form { grid-column: 1 / -1; }
  }
  @media (max-width: 899px) {
    .dg-shell { height: auto; min-height: 0; }
    .dg-shell.dg-legacy-embed { height: 100%; overflow: auto; }
    .dg-grid { flex: none; grid-template: "cases" auto "control" auto "flow" auto / minmax(0, 1fr); }
    .dg-cases, .dg-control, .dg-flow-scroll { overflow: visible; }
    .dg-cases { border-inline-end: 0; border-block-end: 1px solid var(--color-border-dark); }
    .dg-case-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .dg-case-button { min-height: 56px; height: 100%; }
    .dg-reserved { display: none; }
    .dg-more { display: block; }
    .dg-call-transcript { max-height: none; overflow: visible; }
    .dg-flow { scroll-margin-top: 12px; }
  }
`;

export default function App() {
  const shell = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(compactQuery.matches);
  const [scrollStart, setScrollStart] = useState(0);
  const { source, state, select, start, resume } = useCaseRun(provider, defaultCase.id);
  const record = source.kind === "case" ? cases.find(({ id }) => id === source.id) : undefined;
  const pending = provider.kind === "mock";

  useEffect(() => {
    const setLayout = () => setCompact(compactQuery.matches);
    compactQuery.addEventListener("change", setLayout);
    return () => compactQuery.removeEventListener("change", setLayout);
  }, []);

  useEffect(() => {
    if (!bridgeOrigin) return;
    const origin = bridgeOrigin;
    function receive(event: MessageEvent) {
      if (event.source !== window.parent || event.origin !== origin || event.data?.type !== "dg:select-case") return;
      if (event.data.source === "free") select({ kind: "free" });
      else if (cases.some(({ id }) => id === event.data.caseId)) select({ kind: "case", id: event.data.caseId });
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [select]);

  useEffect(() => {
    const element = shell.current;
    if (!bridgeOrigin || !element) return;
    const origin = bridgeOrigin;
    let frame = 0;
    let previous: number | null | undefined;
    const report = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const height = mobileQuery.matches ? Math.ceil(element.getBoundingClientRect().height) : null;
        if (height === previous) return;
        previous = height;
        window.parent.postMessage({ type: "dg:height", height }, origin);
      });
    };
    const observer = new ResizeObserver(report);
    observer.observe(element);
    mobileQuery.addEventListener("change", report);
    window.parent.postMessage({ type: "dg:ready", version: 1 }, origin);
    report();
    return () => {
      observer.disconnect();
      mobileQuery.removeEventListener("change", report);
      cancelAnimationFrame(frame);
    };
  }, []);

  function onAction() {
    if (state.phase !== "revealing" && state.phase !== "loading") setScrollStart(previous => previous + 1);
    resume();
  }

  function submit(input: FreeInput) {
    if (!pending) setScrollStart(previous => previous + 1);
    void start(input);
  }

  return (
    <div ref={shell} className={`dg-shell ${embed ? "dg-embed" : ""} ${embed && !bridgeOrigin ? "dg-legacy-embed" : ""}`}>
      <style>{layout}</style>
      {!embed && <Header />}
      <main className="dg-grid">
        <CasePanel source={source} pending={pending} select={select} />
        <ControlPanel record={record} state={state} compact={compact} pending={pending} onAction={onAction} submit={submit} />
        <FlowPanel record={record} state={state} scrollStart={scrollStart} scrollAnchor={flow} />
      </main>
    </div>
  );
}
