export type Mood = "thinking" | "happy" | "serious" | "danger";

export enum AppStatus {
  IDLE = 'idle',
  UPLOADING = 'uploading',
  ASR = 'asr',
  DATA = 'data',
  CATEGORY = 'category',
  RISK = 'risk',
  FRAUD = 'fraud',
  RESULT = 'result'
}

export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export type AnalysisInputMode = "audio" | "text";
export type Tone = "ok" | "warn" | "high";
export type VerdictLevel = "正常" | "中风险" | "中高风险" | "高风险" | "极高风险";

export interface Message {
  id: string;
  sender: 'agent' | 'customer';
  text: string;
  timestamp: string;
}

export interface TranscriptLine {
  timestamp?: string;
  role: "caller" | "callee";
  text: string;
}

export interface MultiDimensionData {
  platformDuration: number;
  enterpriseDuration: number;
  crossRegionCallRatio: number;
  callDiscreteness: string;
}

export interface CategoryResult {
  label: string;
  confidence?: number;
  reasoning: string;
}

export interface RiskResult {
  level: RiskLevel;
  label?: VerdictLevel;
  confidence?: number;
  reasoning: string;
}

export interface FraudResult {
  score: number;
  reasoning: string;
}

export interface AnalysisInput {
  mode: AnalysisInputMode;
  value: string;
}

export interface AnalysisResult {
  callId: string;
  inputMode: AnalysisInputMode;
  inputLabel: string;
  audioUrl?: string;
  transcriptText?: string;
  transcript: TranscriptLine[];
  multiDimensionData?: MultiDimensionData;
  profile: ProfileItem[];
  category: CategoryResult;
  risk: RiskResult;
  fraud: FraudResult;
}

export interface StepThought {
  phase: AppStatus;
  thought: string;
}

export interface InspectionResult {
  id: string;
  category: string;
  confidence: number;
  riskLevel: RiskLevel;
  summary: string;
}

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
