import { RiskLevel, type AnalysisResult, type CaseRecord } from "../types";

const riskLevels: Record<CaseRecord["body"]["verdict"]["level"], RiskLevel> = {
  正常: RiskLevel.LOW,
  中风险: RiskLevel.MEDIUM,
  中高风险: RiskLevel.MEDIUM,
  高风险: RiskLevel.HIGH,
  极高风险: RiskLevel.HIGH,
};

export function toAnalysisResult(record: CaseRecord): AnalysisResult {
  const category = record.body.analysis.find(({ name }) => name === "类目识别");
  const behavior = record.body.analysis.find(({ name }) => name === "通话行为");
  const categoryConclusion = category?.conclusion ?? "无法判定";
  const parsedConfidence = categoryConclusion.match(/（置信\s*(\d+)%）/);

  return {
    callId: record.call.callId,
    inputMode: "text",
    inputLabel: `案例 ${record.id} · ${record.title}`,
    transcript: record.transcript.map(({ speaker, text }) => ({
      role: speaker === "agent" ? "caller" : "callee",
      text,
    })),
    profile: record.body.profile ?? [],
    category: {
      label: categoryConclusion.replace(/（置信\s*\d+%）/, ""),
      confidence: parsedConfidence ? Number(parsedConfidence[1]) : undefined,
      reasoning: category?.evidence.join("\n") ?? "",
    },
    risk: {
      level: riskLevels[record.body.verdict.level],
      label: record.body.verdict.level,
      reasoning: `${record.body.verdict.level}：${record.body.verdict.summary}`,
    },
    fraud: {
      score: record.body.verdict.score,
      reasoning: behavior?.evidence.join("\n") ?? "",
    },
  };
}
