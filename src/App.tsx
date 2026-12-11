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
      {!embed && <Header />}
      <main className="dg-grid">
        <CasePanel source={source} pending={pending} select={select} />
        <ControlPanel record={record} state={state} compact={compact} pending={pending} onAction={onAction} submit={submit} />
        <FlowPanel record={record} state={state} scrollStart={scrollStart} scrollAnchor={flow} />
      </main>
    </div>
  );
}
