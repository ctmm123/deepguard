
import React from "react";
import { motion } from "motion/react";
import { AnalysisResult, RiskLevel } from "../types";
import { X, ShieldCheck, ShieldAlert, ShieldX, Info, Zap, Lock } from "lucide-react";

interface ResultModalProps {
  result: AnalysisResult;
  onClose: () => void;
}

const riskStyles = {
  [RiskLevel.LOW]: { text: "text-success", bg: "bg-success/5", border: "border-success", hoverBorder: "hover:border-success/30", icon: ShieldCheck, label: "低风险" },
  [RiskLevel.MEDIUM]: { text: "text-warning", bg: "bg-warning/5", border: "border-warning", hoverBorder: "hover:border-warning/30", icon: ShieldAlert, label: "中风险" },
  [RiskLevel.HIGH]: { text: "text-danger", bg: "bg-danger/5", border: "border-danger", hoverBorder: "hover:border-danger/30", icon: ShieldX, label: "高风险" },
};

export default function ResultModal({ result, onClose }: ResultModalProps) {
  const style = riskStyles[result.risk.level];
  const Icon = style.icon;
  const hashInput = (value: string) => {
    let hash = 0;
    for (let index = 0; index < value.length; index++) {
      hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
    }
    return hash.toString(16).padStart(8, "0") + "…";
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/40 backdrop-blur-xl"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="bg-panel border border-white/10 rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.5)] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Left Side: Transcript Mirror */}
        <div className="w-full md:w-5/12 p-8 border-b md:border-b-0 md:border-r border-white/5 bg-[#040915] flex flex-col">
           <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2 text-[10px] font-bold text-textMuted uppercase tracking-widest font-mono">
                 <span className="text-primary">文本透视</span>
                 <span>TRANSPARENT TEXT</span>
              </div>
           </div>
           
           <div className="flex-1 space-y-4 font-sans text-xs leading-relaxed text-textSecondary overflow-y-auto max-h-[400px] pr-4 custom-scrollbar">
              {result.transcript.map((line, i) => (
                <div key={i} className="group">
                  <p className="opacity-40 mb-1 text-[10px] font-mono">[{line.timestamp}]</p>
                  <p>
                    <span className={line.role === "caller" ? "text-secondary font-bold" : "text-danger font-bold"}>
                      {line.role === "caller" ? "主叫" : "被叫"}
                    </span>
                    <span className="opacity-70">: {line.text}</span>
                  </p>
                </div>
              ))}
           </div>

           <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-textMuted">
              <span className="uppercase opacity-40">Input Hash</span>
              <span>{hashInput(result.inputLabel || result.callId)}</span>
           </div>
        </div>

        {/* Right Side: Analysis Report */}
        <div className="flex-1 p-8 flex flex-col overflow-y-auto custom-scrollbar">
          <div className="flex justify-between items-start mb-8">
             <div>
                <h2 id="modal-title" className="text-2xl font-bold text-text tracking-tight mb-1">风险判定报告</h2>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-textMuted tracking-widest uppercase max-w-[260px] truncate inline-block align-bottom" title={result.inputLabel || result.callId}>{result.inputLabel || result.callId}</span>
                  <div className="w-1 h-1 bg-white/20 rounded-full" />
                  <span className="text-[10px] font-mono text-textMuted tracking-widest uppercase">{new Date().toLocaleDateString()}</span>
                </div>
             </div>
             <button 
               onClick={onClose}
               className="p-2 text-textMuted hover:text-text transition-colors"
             >
               <X size={20} />
             </button>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
             <div className="p-4 bg-background/50 rounded-xl border border-white/5 group hover:border-primary/20 transition-colors flex justify-between items-center">
                <div className="flex flex-col">
                  <div className="text-[10px] uppercase text-white font-medium mb-2 tracking-widest flex items-center gap-1.5">
                     <Info size={10} className="text-primary" />
                     业务类目
                  </div>
                  <span className="text-lg font-bold text-white tracking-tight">{result.category.label}</span>
                </div>
                <div className="relative w-12 h-12">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="16" fill="none" className="text-white/5 stroke-current" strokeWidth="2" />
                    <motion.circle
                      cx="18"
                      cy="18"
                      r="16"
                      fill="none"
                      className="text-success stroke-current"
                      strokeWidth="2"
                      strokeDasharray="100"
                      initial={{ strokeDashoffset: 100 }}
                      animate={{ strokeDashoffset: 100 - result.category.confidence }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-success">
                    {result.category.confidence}%
                  </div>
                </div>
             </div>
             <div className={`p-4 rounded-xl border ${style.border} ${style.bg} ${style.hoverBorder} transition-colors flex justify-between items-center`}>
                <div className="flex flex-col">
                  <div className="text-[10px] uppercase text-white font-medium mb-2 tracking-widest flex items-center gap-1.5">
                     <Icon size={10} className={style.text} />
                     风险评估
                  </div>
                  <span className="text-lg font-black tracking-tight text-white">{style.label}</span>
                </div>
                <div className="relative w-12 h-12">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="16" fill="none" className="text-white/5 stroke-current" strokeWidth="2" />
                    <motion.circle
                      cx="18"
                      cy="18"
                      r="16"
                      fill="none"
                      className={`${style.text} stroke-current`}
                      strokeWidth="2"
                      strokeDasharray="100"
                      initial={{ strokeDashoffset: 100 }}
                      animate={{ strokeDashoffset: 100 - result.risk.confidence }}
                      transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className={`absolute inset-0 flex items-center justify-center text-[10px] font-mono opacity-80 ${style.text}`}>
                    {result.risk.confidence}%
                  </div>
                </div>
             </div>
          </div>

          <div className="p-6 bg-background/50 rounded-xl border border-white/5 flex-1 flex flex-col">
             <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase text-white/80 tracking-widest">最终风险分析结论</span>
                <div className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-primary/20 text-primary">
                   涉诈概率 {result.fraud.probability}%
                </div>
             </div>
             <p className="text-sm text-white/80 leading-relaxed italic mb-6">
                "{result.fraud.reasoning}"
             </p>

             <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="flex items-center gap-2.5 px-3 py-2.5 bg-background/60 border border-white/5 rounded-lg">
                   <Zap size={14} className="text-success shrink-0" />
                   <div className="flex flex-col">
                      <span className="text-[9px] text-textMuted uppercase tracking-widest">质检延迟（不含 ASR）</span>
                      <span className="text-xs font-mono font-bold text-success">{result.latencyMs} ms</span>
                   </div>
                </div>
                <div className="flex items-center gap-2.5 px-3 py-2.5 bg-background/60 border border-white/5 rounded-lg">
                   <Lock size={14} className="text-primary shrink-0" />
                   <div className="flex flex-col">
                      <span className="text-[9px] text-textMuted uppercase tracking-widest">部署方式</span>
                      <span className="text-xs font-bold text-primary">私有化 · 数据不出域</span>
                   </div>
                </div>
             </div>

             <p className="text-[10px] text-textMuted leading-relaxed mb-5">
                DeepGuard 只输出最终风险分析结果，不执行拦截、提醒等处理动作；后续处理由业务系统自行决定。本页面为模拟演示。
             </p>

             <button 
               onClick={onClose}
               className="mt-auto px-4 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white rounded-xl text-[14px] font-bold uppercase tracking-widest transition-all active:scale-95 shadow-[0_0_20px_rgba(14,165,233,0.35)] cursor-pointer"
             >
                关闭报告
             </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
