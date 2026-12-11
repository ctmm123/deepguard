import { useCallback, useEffect, useRef, useState } from "react";
import type { AnalysisBody, FreeInput, Source } from "../types";
import { ProviderError, type AnalysisProvider } from "../lib/provider";

export const revealStages = ["asr", "profile", "category", "risk", "score"] as const;

export type RunState =
  | { phase: "idle" | "loading" | "pending_backend" }
  | { phase: "revealing"; body: AnalysisBody; stage: (typeof revealStages)[number]; profiles: number; analyses: number }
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
      setState({ phase: "revealing", body, stage: "asr", profiles: 0, analyses: 0 });
      const profileStart = 550;
      const profiles = body.profile?.length ?? 0;
      schedule(profileStart, () => update({ stage: "profile", profiles: Math.min(1, profiles) }));
      for (let index = 1; index < profiles; index++) {
        schedule(profileStart + index * 250, () => update({ profiles: index + 1 }));
      }
      const categoryStart = profileStart + Math.max(1, profiles) * 250;
      schedule(categoryStart, () => update({ stage: "category" }));
      body.analysis.forEach((_, index) => {
        schedule(categoryStart + 240 + index * 550, () => update({ analyses: index + 1 }));
      });
      const riskStart = categoryStart + Math.max(1, body.analysis.length) * 550 + 150;
      schedule(riskStart, () => update({ stage: "risk" }));
      const scoreStart = riskStart + 680;
      schedule(scoreStart, () => update({ stage: "score" }));
      schedule(scoreStart + 520, finish);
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
