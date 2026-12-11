import { useState, useCallback, useRef } from "react";
import { AnalysisInput, AppStatus, AnalysisResult, Mood, RiskLevel, StepThought } from "../types";
import { cases } from "../lib/cases";
import { toAnalysisResult } from "../lib/case-to-result";
import { stepThoughts } from "../lib/mock-data";

export interface StepOutput {
  phase: AppStatus;
  thought: string;
  content: string | null;
  done: boolean;
}

export function useAnalysis() {
  const [phase, setPhase] = useState<AppStatus>(AppStatus.IDLE);
  const [mood, setMood] = useState<Mood>("thinking");
  const [statusText, setStatusText] = useState("等待输入...");
  const [steps, setSteps] = useState<StepOutput[]>([]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [showModal, setShowModal] = useState(false);
  const abortRef = useRef(false);

  const reset = useCallback(() => {
    abortRef.current = true;
    setPhase(AppStatus.IDLE);
    setMood("thinking");
    setStatusText("等待输入...");
    setSteps([]);
    setResult(null);
    setShowModal(false);
  }, []);

  const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

  const startAnalysis = useCallback(async (caseId: number) => {
    const record = cases.find(({ id }) => id === caseId);
    if (!record) return;

    abortRef.current = false;
    setSteps([]);
    setResult(null);
    setShowModal(false);
    setStatusText("正在加载资源...");
    await sleep(800);
    if (abortRef.current) return;

    const analysisResult = toAnalysisResult(record);
    setResult(analysisResult);
    const newSteps: StepOutput[] = [];

    for (const step of stepThoughts) {
      if (abortRef.current) return;
      setPhase(step.phase);
      setMood("thinking");
      setStatusText(step.thought);
      newSteps.push({ phase: step.phase, thought: step.thought, content: null, done: false });
      setSteps([...newSteps]);
      await sleep(1000);
      if (abortRef.current) return;

      newSteps[newSteps.length - 1] = {
        ...newSteps[newSteps.length - 1],
        content: getContentForPhase(step.phase, analysisResult),
        done: true,
      };
      setSteps([...newSteps]);
      await sleep(1500);
      if (abortRef.current) return;
    }

    setPhase(AppStatus.RESULT);
    const finalMood: Mood = analysisResult.risk.level === RiskLevel.LOW ? "happy" : analysisResult.risk.level === RiskLevel.MEDIUM ? "serious" : "danger";
    setMood(finalMood);
    setStatusText(analysisResult.risk.level === RiskLevel.LOW ? "分析完成，一切正常" : analysisResult.risk.level === RiskLevel.MEDIUM ? "分析完成，存在风险" : "分析完成，发现高风险");
    setShowModal(true);
  }, []);

  return { phase, mood, statusText, steps, result, showModal, setShowModal, startAnalysis, reset };
}

function getContentForPhase(phase: AppStatus, result: AnalysisResult): string {
  switch (phase) {
    case AppStatus.ASR:
      return result.transcript.map(({ timestamp, role, text }) => `${timestamp ? `[${timestamp}] ` : ""}${role === "caller" ? "主叫" : "被叫"}: ${text}`).join("\n");
    case AppStatus.DATA:
      return result.profile.map(({ label, value }) => `${label}：${value}`).join("\n");
    case AppStatus.CATEGORY:
      return result.category.label;
    case AppStatus.RISK:
      return result.risk.reasoning;
    case AppStatus.FRAUD:
      return result.fraud.reasoning;
    default:
      return "";
  }
}
