import { AppStatus, type AnalysisInput, type AnalysisInputMode, type AnalysisResult, type StepThought } from "../types";

export const stepThoughts: StepThought[] = [
  { phase: AppStatus.ASR, thought: "嗯，让我听听这段通话..." },
  { phase: AppStatus.DATA, thought: "转写完了，我再查查这个号码的背景..." },
  { phase: AppStatus.CATEGORY, thought: "数据拿到了，让我判断下这通电话的性质..." },
  { phase: AppStatus.RISK, thought: "性质清楚了，看看风险程度..." },
  { phase: AppStatus.FRAUD, thought: "风险看完了，再查看风险评分..." },
];

export const sampleInputs: Record<AnalysisInputMode, string> = {
  audio: "https://example.com/call-records/sample-call.wav",
  text: [
    "主叫：您好，我是平台客服，您有一笔订单出现异常。",
    "被叫：什么异常？",
    "主叫：需要您提供验证码，否则账户马上会被冻结。",
    "被叫：我先通过官方渠道核实一下。",
  ].join("\n"),
};

export function parseTranscriptText(text: string): AnalysisResult["transcript"] {
  const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) return [];

  return lines.map((line, index) => {
    const matched = line.match(/^(主叫|被叫|caller|callee|坐席|客户)\s*[:：]\s*(.+)$/i);
    let role: "caller" | "callee" = index % 2 === 0 ? "caller" : "callee";
    let content = line;
    if (matched) {
      const speaker = matched[1].toLowerCase();
      role = speaker === "被叫" || speaker === "callee" || speaker === "客户" ? "callee" : "caller";
      content = matched[2];
    }
    return { role, text: content };
  });
}

export function formatInputDisplay(input: AnalysisInput): { callId: string; inputLabel: string } {
  const value = input.value.trim();
  if (!value) return { callId: "SAMPLE-0000", inputLabel: "示例输入" };
  if (input.mode === "audio") {
    const fileName = value.split(/[?#]/)[0].split("/").filter(Boolean).pop() || "语音文件";
    const shortName = fileName.length > 24 ? `${fileName.slice(0, 21)}...` : fileName;
    return { callId: shortName, inputLabel: `语音 · ${shortName}` };
  }
  const firstLine = value.split(/\n+/)[0] || value;
  const shortText = firstLine.length > 20 ? `${firstLine.slice(0, 20)}...` : firstLine;
  return { callId: shortText, inputLabel: `文本 · ${shortText}` };
}
