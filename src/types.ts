
export type Mood = "thinking" | "happy" | "serious" | "danger";

export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export type AnalysisInputMode = "audio" | "text";

export type Tone = "ok" | "warn" | "high";
export type VerdictLevel = "正常" | "中风险" | "中高风险" | "高风险" | "极高风险";

export interface ProfileItem {
  label: string;
  value: string;
  tone: Tone;
}

export interface AnalysisItem {
  name: string;
  conclusion: string;
  tone: Tone;
  evidence: string[];
}

export interface Verdict {
  level: VerdictLevel;
  score: number;
  summary: string;
}

export interface AnalysisBody {
  profile: ProfileItem[] | null;
  analysis: AnalysisItem[];
  verdict: Verdict;
}

export interface CaseRecord {
  id: number;
  title: string;
  listSubtitle: string;
  tagline: string;
  call: { callId: string; caller: string; callee: string };
  transcript: { speaker: "agent" | "customer"; text: string }[];
  body: AnalysisBody;
}

export interface FreeInput {
  mode: AnalysisInputMode;
  value: string;
  caller?: string;
  callee?: string;
}

export type Source = { kind: "case"; id: number } | { kind: "free" };
