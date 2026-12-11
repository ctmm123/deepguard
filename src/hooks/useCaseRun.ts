import { useCallback, useEffect, useRef, useState } from "react";
import type { AnalysisBody, FreeInput, Source } from "../types";
import { ProviderError, type AnalysisProvider } from "../lib/provider";

export type RunState =
  | { phase: "idle" | "loading" | "pending_backend" }
  | { phase: "revealing"; body: AnalysisBody; profiles: number; analyses: number; showAnalysis: boolean }
  | { phase: "verdict"; body: AnalysisBody; announce: boolean }
  | { phase: "error"; message: string };

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

export function useCaseRun(provider: AnalysisProvider, initialId: number) {
  const [source, setSource] = useState<Source>({ kind: "case", id: initialId });
  const [state, setState] = useState<RunState>({ phase: "idle" });
  const judged = useRef(new Map<number, AnalysisBody>());
  const runId = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const timers = useRef<number[]>([]);
  const finishReveal = useRef<(() => void) | null>(null);
  const retryInput = useRef<FreeInput | undefined>(undefined);

  const clearTimers = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    finishReveal.current = null;
  }, []);

  const interrupt = useCallback(() => {
    runId.current++;
    controller.current?.abort();
    controller.current = null;
    clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    const onMotionChange = () => {
      if (motionPreference.matches) finishReveal.current?.();
    };
    motionPreference.addEventListener("change", onMotionChange);
    return () => {
      motionPreference.removeEventListener("change", onMotionChange);
      interrupt();
    };
  }, [interrupt]);

  const select = useCallback((next: Source) => {
    if (next.kind === "case" && source.kind === "case" && next.id === source.id) return;
    if (next.kind === "free" && source.kind === "free") return;
    interrupt();
    retryInput.current = undefined;
    setSource(next);
    const cached = next.kind === "case" ? judged.current.get(next.id) : undefined;
    if (cached) setState({ phase: "verdict", body: cached, announce: false });
    else setState({ phase: next.kind === "free" && provider.kind === "mock" ? "pending_backend" : "idle" });
  }, [interrupt, provider.kind, source]);

  async function start(input?: FreeInput) {
    interrupt();
    const id = runId.current;
    const active = new AbortController();
    controller.current = active;
    retryInput.current = input;
    if (source.kind === "case" || provider.kind === "remote") setState({ phase: "loading" });

    try {
      let body: AnalysisBody;
      if (source.kind === "case") {
        body = await provider.analyzeCase(source.id, active.signal);
      } else {
        if (!input) throw new ProviderError("invalid_input", "请先输入待分析内容");
        const outcome = await provider.analyzeFree(input, active.signal);
        if (id !== runId.current) return;
        if (outcome.status === "pending_backend") {
          setState({ phase: "pending_backend" });
          retryInput.current = undefined;
          return;
        }
        body = outcome.body;
      }
      if (id !== runId.current) return;

      const finish = () => {
        if (id !== runId.current) return;
        clearTimers();
        if (source.kind === "case") judged.current.set(source.id, body);
        setState({ phase: "verdict", body, announce: true });
      };
      if (motionPreference.matches) {
        finish();
        return;
      }

      finishReveal.current = finish;
      const schedule = (delay: number, callback: () => void) => {
        timers.current.push(window.setTimeout(() => {
          if (id === runId.current) callback();
        }, delay));
      };
      const update = (progress: Partial<Extract<RunState, { phase: "revealing" }>>) => {
        setState(previous => previous.phase === "revealing" ? { ...previous, ...progress } : previous);
      };
      setState({ phase: "revealing", body, profiles: 0, analyses: 0, showAnalysis: false });
      const profiles = body.profile?.length ?? 0;
      for (let index = 0; index < profiles; index++) {
        schedule(250 + index * 300, () => update({ profiles: index + 1 }));
      }
      const analysisStart = 250 + profiles * 300;
      schedule(analysisStart, () => update({ showAnalysis: true }));
      body.analysis.forEach((_, index) => {
        schedule(analysisStart + 300 + index * 800, () => update({ analyses: index + 1 }));
      });
      schedule(analysisStart + 600 + body.analysis.length * 800, finish);
    } catch (error) {
      if (id !== runId.current || active.signal.aborted) return;
      setState(error instanceof ProviderError && error.code === "aborted"
        ? { phase: "idle" }
        : { phase: "error", message: error instanceof ProviderError ? error.message : "分析服务暂不可用，请稍后重试" });
    } finally {
      if (id === runId.current) controller.current = null;
    }
  }

  function resume() {
    if (state.phase === "revealing") finishReveal.current?.();
    else if (state.phase === "loading") {
      interrupt();
      setState({ phase: "idle" });
    } else void start(retryInput.current);
  }

  return { source, state, select, start, resume };
}
