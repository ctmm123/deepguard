import type { AnalysisBody, FreeInput } from "../types";
import { cases } from "./cases";
import { apiBase, providerKind } from "./config";
import { createRemoteProvider } from "./provider.remote";

export interface AnalysisProvider {
  readonly kind: "mock" | "remote";
  analyzeCase(caseId: number, signal: AbortSignal): Promise<AnalysisBody>;
  analyzeFree(input: FreeInput, signal: AbortSignal): Promise<FreeOutcome>;
}

export type FreeOutcome =
  | { status: "pending_backend" }
  | { status: "ok"; body: AnalysisBody };

export type ProviderErrorCode = "invalid_input" | "timeout" | "upstream" | "empty" | "aborted";

export class ProviderError extends Error {
  constructor(readonly code: ProviderErrorCode, message: string) {
    super(message);
  }
}

export const mockProvider: AnalysisProvider = {
  kind: "mock",
  async analyzeCase(caseId, signal) {
    if (signal.aborted) throw new ProviderError("aborted", "分析已取消");
    const record = cases.find(({ id }) => id === caseId);
    if (!record) throw new ProviderError("invalid_input", "找不到所选案例");
    return record.body;
  },
  async analyzeFree(_input, signal) {
    if (signal.aborted) throw new ProviderError("aborted", "分析已取消");
    return { status: "pending_backend" };
  },
};

export const provider = providerKind === "remote" && apiBase
  ? createRemoteProvider(apiBase, mockProvider.analyzeCase)
  : mockProvider;
