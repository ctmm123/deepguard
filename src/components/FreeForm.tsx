import { useState, type FormEvent } from "react";
import type { AnalysisInputMode, FreeInput } from "../types";
import { sampleInputs } from "../lib/mock-data";

interface Props {
  action: string;
  busy: boolean;
  submit: (input: FreeInput) => void;
  resume: () => void;
}

function validAudioUrl(value: string) {
  try {
    return /^https?:\/\//i.test(value) && Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}

function validNumber(value: string) {
  return !value || (/^[\d+()\s-]{5,24}$/.test(value) && value.replace(/\D/g, "").length >= 5);
}

export default function FreeForm({ action, busy, submit, resume }: Props) {
  const [mode, setMode] = useState<AnalysisInputMode>("audio");
  const [values, setValues] = useState({ audio: "", text: "" });
  const [caller, setCaller] = useState("");
  const [callee, setCallee] = useState("");
  const [error, setError] = useState("");
  const fieldStyle = "min-h-11 w-full rounded-lg border border-border-dark bg-background px-2.5 py-2 text-sm";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) {
      resume();
      return;
    }
    const value = values[mode].trim();
    if (!value) {
      setError(mode === "audio" ? "请粘贴语音文件 URL，或点击「使用示例」填入样例。" : "请粘贴通话文本，或点击「使用示例」填入样例。");
      return;
    }
    if (mode === "audio" && !validAudioUrl(value)) {
      setError("请输入以 http:// 或 https:// 开头的有效语音地址。");
      return;
    }
    if (!validNumber(caller.trim()) || !validNumber(callee.trim())) {
      setError("号码可留空。如填写，请输入至少 5 位数字，可含加号、括号、空格或连字符。");
      return;
    }
    setError("");
    submit({ mode, value, caller: caller.trim() || undefined, callee: callee.trim() || undefined });
  }

  return (
    <form className="dg-free-form grid min-w-0 gap-2" onSubmit={handleSubmit}>
      <fieldset disabled={busy} className="grid min-w-0 gap-2">
        <legend className="sr-only">自定义通话输入</legend>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="输入方式">
          {(["audio", "text"] as const).map(option => (
            <button type="button" key={option} aria-pressed={mode === option}
              className="min-h-11 rounded-lg border border-border-dark px-2 text-sm aria-pressed:border-sky-400 aria-pressed:bg-sky-500/12"
              onClick={() => { setMode(option); setError(""); }}>
              {option === "audio" ? "语音地址" : "通话文本"}
            </button>
          ))}
        </div>
        {mode === "audio" ? (
          <input className={fieldStyle} inputMode="url" aria-label="语音文件 URL" placeholder="https://…/call.wav" value={values.audio}
            onChange={event => { setValues({ ...values, audio: event.target.value }); setError(""); }} />
        ) : (
          <textarea className={fieldStyle} rows={3} aria-label="通话文本" placeholder="粘贴通话文本" value={values.text}
            onChange={event => { setValues({ ...values, text: event.target.value }); setError(""); }} />
        )}
        <div className="grid grid-cols-2 gap-1.5">
          <input className={fieldStyle} type="tel" autoComplete="off" aria-label="主叫号码（选填）" placeholder="主叫（选填）" value={caller} onChange={event => { setCaller(event.target.value); setError(""); }} />
          <input className={fieldStyle} type="tel" autoComplete="off" aria-label="被叫号码（选填）" placeholder="被叫（选填）" value={callee} onChange={event => { setCallee(event.target.value); setError(""); }} />
        </div>
        <button type="button" className="min-h-11 justify-self-start rounded-lg px-2 text-sm text-sky-300 hover:bg-card"
          onClick={() => { setValues({ ...values, [mode]: sampleInputs[mode] }); setError(""); }}>使用示例</button>
      </fieldset>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      <button type="submit" className="dg-primary w-full">{action}</button>
    </form>
  );
}
