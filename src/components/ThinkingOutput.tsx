
import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import ThoughtBubble from "./ThoughtBubble";
import ContentCard, {
  TranscriptContent,
  DataContent,
  ReasoningContent,
} from "./ContentCard";
import { StepOutput } from "../hooks/useAnalysis";
import { AnalysisResult, AppStatus, RiskLevel } from "../types";

interface ThinkingOutputProps {
  steps: StepOutput[];
  result: AnalysisResult | null;
}

export default function ThinkingOutput({ steps, result }: ThinkingOutputProps) {
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const output = outputRef.current;
    if (output) {
      output.scrollTo({ top: output.scrollHeight, behavior: "smooth" });
    }
  }, [steps]);

  if (steps.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center pointer-events-none relative overflow-hidden">
        {/* 外层虚线圆环 */}
        <div className="relative w-36 h-36 flex items-center justify-center">
          {/* 雷达扫描/微光背景 */}
          <div className="absolute inset-0 rounded-full bg-primary/5 blur-xl animate-pulse" />
          
          {/* 旋转的虚线圈 */}
          <div className="absolute inset-0 border border-dashed border-primary/30 rounded-full animate-[spin_20s_linear_infinite]" />
          
          {/* 内层反向旋转的虚线圈 */}
          <div className="absolute inset-2 border border-dotted border-secondary/20 rounded-full animate-[spin_10s_linear_infinite_reverse]" />
          
          {/* 中央发光菱形 */}
          <motion.div 
            animate={{ 
              scale: [1, 1.15, 1],
              opacity: [0.6, 1, 0.6],
              rotate: [45, 45, 45]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-5 h-5 bg-primary shadow-[0_0_25px_rgba(14,165,233,0.8)] border border-cyan-300/30"
          />
        </div>
        
        {/* 系统空闲状态文字 */}
        <motion.p 
          animate={{ opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mt-8 text-xs font-mono tracking-[0.6em] text-primary font-bold uppercase drop-shadow-[0_0_8px_rgba(14,165,233,0.3)] pl-[0.6em]"
        >
          SYSTEM IDLE: WAITING FOR INPUT
        </motion.p>
      </div>
    );
  }

  return (
    <div ref={outputRef} className="flex-1 p-8 overflow-y-auto flex flex-col gap-8 custom-scrollbar">
      {steps.map((step, i) => (
        <div key={i} className="space-y-4">
          <ThoughtBubble text={step.thought} />
          {step.content && (
            <div className="pl-12">
              <StepContent phase={step.phase} content={step.content} result={result} />
            </div>
          )}
        </div>
      ))}
      <div className="h-20" />
    </div>
  );
}

function StepContent({
  phase,
  content,
  result,
}: {
  phase: AppStatus;
  content: string;
  result: AnalysisResult | null;
}) {
  if (!result) return null;

  switch (phase) {
    case AppStatus.ASR: {
      return (
        <ContentCard type="asr" label="ASR Transcript Stream">
          <TranscriptContent lines={result.transcript} />
        </ContentCard>
      );
    }
    case AppStatus.DATA: {
      const items = content.split("\n");
      return (
        <ContentCard type="data" label="Number Behavior Signals">
          <DataContent items={items} />
        </ContentCard>
      );
    }
    case AppStatus.CATEGORY: {
      const getRiskVariant = (level: RiskLevel) => {
        if (level === RiskLevel.LOW) return "success";
        if (level === RiskLevel.MEDIUM) return "warning";
        return "danger";
      };
      return (
        <ContentCard type="reasoning" label="Semantic Category Model">
          <ReasoningContent 
            text={`${result.category.label}${result.category.reasoning ? `\n${result.category.reasoning}` : ""}`} 
            metricValue={result.category.confidence} 
            variant={getRiskVariant(result.risk.level)}
            labelType="confidence"
          />
        </ContentCard>
      );
    }
    case AppStatus.RISK: {
      const getRiskVariant = (level: RiskLevel) => {
        if (level === RiskLevel.LOW) return "success";
        if (level === RiskLevel.MEDIUM) return "warning";
        return "danger";
      };
      return (
        <ContentCard type="reasoning" label="Risk Assessment Model">
          <div className={`mb-2 text-sm font-bold ${result.risk.level === RiskLevel.LOW ? "text-success" : result.risk.level === RiskLevel.MEDIUM ? "text-warning" : "text-danger"}`}>
            {result.risk.label ?? (result.risk.level === RiskLevel.LOW ? "正常" : result.risk.level === RiskLevel.MEDIUM ? "中风险" : "高风险")}
          </div>
          <div className="text-xs text-textMuted italic font-sans leading-relaxed">{result.risk.reasoning.replace(`${result.risk.label ?? ""}：`, "")}</div>
        </ContentCard>
      );
    }
    case AppStatus.FRAUD:
      return (
        <ContentCard type="reasoning" label="Fraud Detection Model">
          <ReasoningContent 
            text={content} 
            metricValue={result.fraud.score} 
            labelType="score"
          />
        </ContentCard>
      );
    default:
      return null;
  }
}
