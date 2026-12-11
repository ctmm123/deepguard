import type { AnalysisBody, AnalysisItem, ProfileItem, Tone, Verdict } from "../types";
import { ProviderError, type AnalysisProvider } from "./provider";

const TIMEOUT_MS = 30_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTone(value: unknown): value is Tone {
  return value === "ok" || value === "warn" || value === "high";
}

function isProfile(value: unknown): value is ProfileItem {
  return isRecord(value) && typeof value.label === "string" && typeof value.value === "string" && isTone(value.tone);
}

function isAnalysis(value: unknown): value is AnalysisItem {
  return isRecord(value) && typeof value.name === "string" && typeof value.conclusion === "string"
    && isTone(value.tone) && Array.isArray(value.evidence) && value.evidence.every(item => typeof item === "string");
}

function isVerdict(value: unknown): value is Verdict {
  return isRecord(value) && ["正常", "中风险", "中高风险", "高风险", "极高风险"].some(level => level === value.level)
    && typeof value.score === "number" && Number.isFinite(value.score) && value.score >= 0 && value.score <= 100
    && typeof value.summary === "string" && Boolean(value.summary.trim());
}

// ASSUMED: the backend returns a top-level AnalysisBody with optional profile.
function toAnalysisBody(raw: unknown): AnalysisBody {
  if (!isRecord(raw) || !isVerdict(raw.verdict) || !Array.isArray(raw.analysis) || !raw.analysis.every(isAnalysis)) {
    throw new ProviderError("empty", "分析完成，但未返回可用结论");
  }
  const profile = raw.profile ?? null;
  if (profile === null) return { profile: null, analysis: raw.analysis, verdict: raw.verdict };
  if (!Array.isArray(profile) || !profile.every(isProfile)) {
    throw new ProviderError("empty", "分析完成，但未返回可用结论");
  }
  return { profile, analysis: raw.analysis, verdict: raw.verdict };
}

export function createRemoteProvider(apiBase: string, analyzeCase: AnalysisProvider["analyzeCase"]): AnalysisProvider {
  return {
    kind: "remote",
    analyzeCase,
    async analyzeFree(input, signal) {
      const timeout = AbortSignal.timeout(TIMEOUT_MS);
      const request = AbortSignal.any([signal, timeout]);
      try {
        // ASSUMED: POST /analyze accepts JSON and returns the complete result in one response.
        const response = await fetch(`${apiBase}/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: request,
        });
        if (response.status === 400 || response.status === 422) {
          throw new ProviderError("invalid_input", "输入无法分析，请检查后重试");
        }
        if (!response.ok) throw new ProviderError("upstream", "分析服务暂不可用，请稍后重试");
        const raw: unknown = await response.json();
        return { status: "ok", body: toAnalysisBody(raw) };
      } catch (error) {
        if (signal.aborted) throw new ProviderError("aborted", "分析已取消");
        if (timeout.aborted) throw new ProviderError("timeout", "分析超时，请重试");
        if (error instanceof ProviderError) throw error;
        if (error instanceof SyntaxError) throw new ProviderError("empty", "分析完成，但未返回可用结论");
        throw new ProviderError("upstream", "分析服务暂不可用，请稍后重试");
      }
    },
  };
}
