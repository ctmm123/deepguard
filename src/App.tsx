
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Link2, FileText, Play, RotateCcw } from "lucide-react";
import MochiRobot from "./components/MochiRobot";
import Header from "./components/Header";
import ThinkingOutput from "./components/ThinkingOutput";
import RiskConclusion from "./components/RiskConclusion";
import ResultModal from "./components/ResultModal";
import { useAnalysis } from "./hooks/useAnalysis";
import { AppStatus, AnalysisInputMode } from "./types";
import { sampleInputs } from "./lib/mock-data";

export default function App() {
  const {
    phase,
    mood,
    statusText,
    steps,
    result,
    showModal,
    setShowModal,
    startAnalysis,
    reset,
  } = useAnalysis();

  const [inputMode, setInputMode] = useState<AnalysisInputMode>("audio");
  const [audioUrl, setAudioUrl] = useState("");
  const [transcriptText, setTranscriptText] = useState("");
  const [inputError, setInputError] = useState("");

  const handleAnalyze = () => {
    const value = inputMode === "audio" ? audioUrl.trim() : transcriptText.trim();
    if (inputMode === "audio") {
      if (!value) {
        setInputError("请粘贴语音文件 URL，或点击「使用示例」填入样例。");
        return;
      }
      if (!/^https?:\/\/.+/i.test(value)) {
        setInputError("语音地址需要以 http:// 或 https:// 开头。");
        return;
      }
    } else if (!value) {
      setInputError("请粘贴通话文本，或点击「使用示例」填入样例。");
      return;
    }
    setInputError("");
    reset();
    startAnalysis({ mode: inputMode, value });
  };

  const fillSample = () => {
    if (inputMode === "audio") {
      setAudioUrl(sampleInputs.audio);
    } else {
      setTranscriptText(sampleInputs.text);
    }
    setInputError("");
  };

  const switchMode = (mode: AnalysisInputMode) => {
    setInputMode(mode);
    setInputError("");
  };

  return (
    <div className="flex flex-col h-screen min-h-[720px] bg-background text-text overflow-hidden font-sans selection:bg-primary/30 selection:text-primary">
      <Header />

      <main className="flex flex-1 min-h-0 flex-col overflow-hidden md:flex-row">
        {/* Left Panel: Robot UI (35%) */}
        <section className="w-full min-h-[390px] shrink-0 bg-panel border-b border-white/5 flex flex-col items-center justify-center p-6 relative overflow-hidden md:min-h-0 md:w-[35%] md:border-b-0 md:border-r md:p-12">
          {/* Animated Background Gradients */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
            <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-[#0ea5e9]/20 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#6c7ae0]/10 rounded-full blur-[100px]" />
          </div>

          <div className="relative z-10 w-full max-w-sm flex flex-col items-center">
            <MochiRobot status={phase} riskLevel={result?.risk.level} mood={mood} />
            
            <div className="mt-12 text-center space-y-4 w-full flex flex-col items-center">
              <p className="text-[#9ca3af] text-sm font-medium italic min-h-[3rem] animate-pulse">
                {statusText}
              </p>
              
              {phase === AppStatus.IDLE && (
                <div className="pt-8 border-t border-white/5 space-y-4 w-full animate-in fade-in slide-in-from-bottom-4 duration-1000">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => switchMode("audio")}
                      className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold border transition-all min-h-[44px] cursor-pointer ${
                        inputMode === "audio"
                          ? "bg-primary/15 border-primary/40 text-primary"
                          : "bg-white/5 border-white/10 text-textMuted hover:text-text"
                      }`}
                      aria-pressed={inputMode === "audio"}
                    >
                      <Link2 size={14} />
                      <span>语音 URL</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode("text")}
                      className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold border transition-all min-h-[44px] cursor-pointer ${
                        inputMode === "text"
                          ? "bg-primary/15 border-primary/40 text-primary"
                          : "bg-white/5 border-white/10 text-textMuted hover:text-text"
                      }`}
                      aria-pressed={inputMode === "text"}
                    >
                      <FileText size={14} />
                      <span>通话文本</span>
                    </button>
                  </div>

                  {inputMode === "audio" ? (
                    <input
                      value={audioUrl}
                      onChange={(e) => { setAudioUrl(e.target.value); setInputError(""); }}
                      className="bg-background border border-white/5 rounded-xl px-4 py-3 text-text text-sm w-full outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/30 transition-all shadow-inner font-sans min-h-[44px]"
                      placeholder="粘贴语音文件 URL，如 https://.../call.wav"
                      inputMode="url"
                      aria-label="语音文件 URL"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAnalyze();
                      }}
                    />
                  ) : (
                    <textarea
                      value={transcriptText}
                      onChange={(e) => { setTranscriptText(e.target.value); setInputError(""); }}
                      className="bg-background border border-white/5 rounded-xl px-4 py-3 text-text text-sm w-full outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/30 transition-all shadow-inner font-sans min-h-[132px] resize-y leading-relaxed"
                      placeholder={"粘贴通话文本，每行一句，例如：\n主叫：您好，我想咨询套餐变更。\n被叫：可以通过官方应用办理。"}
                      aria-label="通话文本"
                    />
                  )}

                  {inputError && (
                    <p className="text-[11px] text-danger leading-relaxed" role="alert">{inputError}</p>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={fillSample}
                      className="text-[11px] text-textMuted hover:text-primary underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      使用示例
                    </button>
                    <span className="text-[10px] text-textMuted/70 font-mono uppercase tracking-wider">
                      {inputMode === "audio" ? "audio url" : "transcript text"}
                    </span>
                  </div>
                  <button 
                    onClick={handleAnalyze}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white rounded-xl py-3 text-xs font-bold uppercase transition-all active:scale-95 min-h-[44px] cursor-pointer shadow-[0_0_20px_rgba(14,165,233,0.35)]"
                  >
                    <Play size={14} className="fill-white" />
                    <span>开始分析</span>
                  </button>
                </div>
              )}
              
              {phase === AppStatus.RESULT && (
                <button 
                  onClick={reset}
                  className="mt-8 px-8 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold text-white uppercase tracking-widest hover:bg-white/10 transition-all active:scale-95 shadow-sm flex items-center gap-2"
                >
                  <RotateCcw size={14} />
                  <span>重新分析</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right Panel: Analysis Stream (65%) */}
        <section className="min-h-0 flex-1 bg-background relative flex flex-col">
          <ThinkingOutput steps={steps} result={result} />
        </section>
      </main>

      {/* Result Bottom Bar */}
      {phase === AppStatus.RESULT && (
        <RiskConclusion
          riskLevel={result?.risk.level || null}
          callId={result?.callId || ""}
          inputLabel={result?.inputLabel}
          categoryLabel={result?.category.label || ""}
          fraudProbability={result?.fraud.probability || 0}
          latencyMs={result?.latencyMs || 0}
          onViewResult={() => setShowModal(true)}
        />
      )}

      {/* Results Detail Modal */}
      <AnimatePresence>
        {showModal && result && (
          <ResultModal result={result} onClose={() => setShowModal(false)} />
        )}
      </AnimatePresence>

      {/* Grid Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[-1]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 0)', backgroundSize: '40px 40px' }} />
    </div>
  );
}
