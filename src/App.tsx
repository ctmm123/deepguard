import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence } from "motion/react";
import { FileText, Link2, Play, RotateCcw } from "lucide-react";
import MochiRobot from "./components/MochiRobot";
import Header from "./components/Header";
import ThinkingOutput from "./components/ThinkingOutput";
import RiskConclusion from "./components/RiskConclusion";
import ResultModal from "./components/ResultModal";
import CaseSelector from "./components/CaseSelector";
import CallNumbers from "./components/CallNumbers";
import TranscriptPreview from "./components/TranscriptPreview";
import { useAnalysis } from "./hooks/useAnalysis";
import { cases } from "./lib/cases";
import { sampleInputs } from "./lib/mock-data";
import { AppStatus, type AnalysisInputMode } from "./types";

const params = new URLSearchParams(window.location.search);
const embed = params.get("embed") === "1";
const parsedOrigin = params.get("parentOrigin");
const parentOrigin = (() => {
  if (!parsedOrigin) return null;
  try {
    const origin = new URL(parsedOrigin);
    return /^https?:$/.test(origin.protocol) && origin.origin === parsedOrigin ? parsedOrigin : null;
  } catch {
    return null;
  }
})();
const bridgeOrigin = window.parent !== window ? parentOrigin : null;

export default function App() {
  const shell = useRef<HTMLDivElement>(null);
  const { phase, mood, statusText, steps, result, showModal, setShowModal, startAnalysis, reset } = useAnalysis();
  const [selectedCaseId, setSelectedCaseId] = useState<number | null>(null);
  const [inputMode, setInputMode] = useState<AnalysisInputMode>("audio");
  const [audioUrl, setAudioUrl] = useState("");
  const [transcriptText, setTranscriptText] = useState("");
  const [inputNotice, setInputNotice] = useState("");
  const selectedCase = selectedCaseId === null ? undefined : cases.find(({ id }) => id === selectedCaseId);

  useEffect(() => {
    if (!bridgeOrigin) return;
    function receive(event: MessageEvent) {
      if (event.source !== window.parent || event.origin !== bridgeOrigin || event.data?.type !== "dg:select-case") return;
      if (event.data.source === "free") {
        setSelectedCaseId(null);
        reset();
      } else if (cases.some(({ id }) => id === event.data.caseId)) {
        setSelectedCaseId(event.data.caseId);
        reset();
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [reset]);

  useEffect(() => {
    const element = shell.current;
    if (!bridgeOrigin || !element) return;
    let frame = 0;
    let previous: number | null | undefined;
    const report = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const height = window.matchMedia("(max-width: 1023px)").matches ? Math.ceil(element.getBoundingClientRect().height) : null;
        if (height === previous) return;
        previous = height;
        window.parent.postMessage({ type: "dg:height", height }, bridgeOrigin);
      });
    };
    const observer = new ResizeObserver(report);
    observer.observe(element);
    window.matchMedia("(max-width: 1023px)").addEventListener("change", report);
    window.parent.postMessage({ type: "dg:ready", version: 1 }, bridgeOrigin);
    report();
    return () => {
      observer.disconnect();
      window.matchMedia("(max-width: 1023px)").removeEventListener("change", report);
      cancelAnimationFrame(frame);
    };
  }, []);

  function selectCase(caseId: number) {
    setSelectedCaseId(caseId);
    setInputNotice("");
    reset();
  }

  function handleFreeInput(event: FormEvent) {
    event.preventDefault();
    setInputNotice("体验台正在接入，敬请期待。");
  }

  const fillSample = () => {
    if (inputMode === "audio") setAudioUrl(sampleInputs.audio);
    else setTranscriptText(sampleInputs.text);
    setInputNotice("");
  };

  return (
      <div ref={shell} className={`flex flex-col bg-background font-sans text-text selection:bg-primary/30 selection:text-primary ${embed ? "dg-embed h-auto min-h-0 overflow-visible lg:h-screen lg:min-h-[720px] lg:overflow-hidden" : "h-screen min-h-[720px] overflow-hidden"}`}>
      <Header />
      <main className={`flex min-h-0 flex-col lg:flex-row lg:overflow-hidden ${embed ? "flex-none overflow-visible lg:flex-1" : "flex-1 overflow-y-auto"}`}>
        <aside className="case-sidebar flex w-full shrink-0 flex-col overflow-y-auto border-b border-white/5 bg-panel p-4 lg:w-64 lg:border-b-0 lg:border-r" aria-label="案例选择">
          <CaseSelector selectedCaseId={selectedCaseId} onSelect={selectCase} />
        </aside>
        <section className="qc-center relative flex min-h-[390px] min-w-0 w-full shrink-0 flex-col items-center justify-start overflow-y-auto border-b border-white/5 bg-panel p-5 lg:min-h-0 lg:w-[35%] lg:border-b-0 lg:border-r lg:p-5 xl:p-6">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-[-20%] top-[-20%] h-[80%] w-[80%] rounded-full bg-[#0ea5e9]/20 opacity-20 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] h-[60%] w-[60%] rounded-full bg-[#6c7ae0]/10 opacity-20 blur-[100px]" />
          </div>
          <div className="qc-center-content relative z-10 flex w-full min-w-0 max-w-sm flex-col items-center">
            <div className="qc-robot shrink-0"><MochiRobot status={phase} riskLevel={result?.risk.level} mood={mood} /></div>
            <div className="qc-call-preview w-full">
              <CallNumbers caller={selectedCase?.call.caller} callee={selectedCase?.call.callee} />
              <TranscriptPreview transcript={selectedCase?.transcript} />
            </div>
          </div>
          <div className="qc-actions relative z-10 flex w-full min-w-0 max-w-sm flex-col items-center space-y-3 text-center">
              <p className="min-h-[3rem] text-sm font-medium italic text-[#9ca3af]">{statusText}</p>
              {phase === AppStatus.IDLE && (
                <div className="w-full space-y-3 border-t border-white/5 pt-4">
                  <button type="button" disabled={!selectedCase} onClick={() => selectedCase && void startAnalysis(selectedCase.id)} className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 py-3 text-xs font-bold uppercase text-white shadow-[0_0_20px_rgba(14,165,233,0.35)] transition-all hover:from-sky-400 hover:to-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40">
                    <Play size={14} className="fill-white" />
                    <span>开始分析</span>
                  </button>
                  <form onSubmit={handleFreeInput} className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setInputMode("audio")} aria-pressed={inputMode === "audio"} className={`flex min-h-[40px] items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all ${inputMode === "audio" ? "border-primary/40 bg-primary/15 text-primary" : "border-white/10 bg-white/5 text-textMuted hover:text-text"}`}><Link2 size={14} /><span>语音 URL</span></button>
                      <button type="button" onClick={() => setInputMode("text")} aria-pressed={inputMode === "text"} className={`flex min-h-[40px] items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all ${inputMode === "text" ? "border-primary/40 bg-primary/15 text-primary" : "border-white/10 bg-white/5 text-textMuted hover:text-text"}`}><FileText size={14} /><span>通话文本</span></button>
                    </div>
                    {inputMode === "audio" ? <input value={audioUrl} onChange={(event) => setAudioUrl(event.target.value)} className="min-h-[44px] w-full rounded-xl border border-white/5 bg-background px-4 py-3 text-sm text-text shadow-inner outline-none transition-all focus:border-primary/50 focus:ring-2 focus:ring-primary/30" placeholder="粘贴语音文件 URL，如 https://.../call.wav" inputMode="url" aria-label="语音文件 URL" /> : <textarea value={transcriptText} onChange={(event) => setTranscriptText(event.target.value)} className="min-h-[92px] w-full resize-y rounded-xl border border-white/5 bg-background px-4 py-3 text-sm leading-relaxed text-text shadow-inner outline-none transition-all focus:border-primary/50 focus:ring-2 focus:ring-primary/30" placeholder="粘贴通话文本，每行一句" aria-label="通话文本" />}
                    {inputNotice && <p className="text-[11px] text-primary" role="status">{inputNotice}</p>}
                    <div className="flex items-center justify-between gap-3"><button type="button" onClick={fillSample} className="cursor-pointer text-[11px] text-textMuted underline underline-offset-4 transition-colors hover:text-primary">使用示例</button><button type="submit" className="text-[10px] font-mono uppercase tracking-wider text-primary">提交 · 待接入</button></div>
                  </form>
                </div>
              )}
              {phase === AppStatus.RESULT && <button onClick={reset} className="mt-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-8 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-sm transition-all hover:bg-white/10 active:scale-95"><RotateCcw size={14} /><span>重新分析</span></button>}
          </div>
        </section>
        <section className="analysis-panel relative flex min-h-[420px] min-w-0 flex-1 flex-col bg-background lg:min-h-0">
          <ThinkingOutput steps={steps} result={result} />
        </section>
      </main>
      {phase === AppStatus.RESULT && result && (
        <div className="shrink-0 [&>div]:relative">
          <RiskConclusion riskLevel={result.risk.level} riskLabel={result.risk.label} callId={result.callId} inputLabel={result.inputLabel} categoryLabel={result.category.label} fraudScore={result.fraud.score} onViewResult={() => setShowModal(true)} />
        </div>
      )}
      <AnimatePresence>{showModal && result && <ResultModal result={result} onClose={() => setShowModal(false)} />}</AnimatePresence>
      <div className="pointer-events-none fixed inset-0 z-[-1] opacity-[0.03]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 0)", backgroundSize: "40px 40px" }} />
    </div>
  );
}
