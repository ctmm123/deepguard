import type { AnalysisInputMode } from "../types";

export const sampleInputs: Record<AnalysisInputMode, string> = {
  audio: "https://example.com/call-records/sample-call.wav",
  text: [
    "主叫：您好，我是平台客服，您有一笔订单出现异常。",
    "被叫：什么异常？",
    "主叫：需要您提供验证码，否则账户马上会被冻结。",
    "被叫：我先通过官方渠道核实一下。",
  ].join("\n"),
};
