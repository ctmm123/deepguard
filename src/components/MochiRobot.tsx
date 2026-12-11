import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { RiskLevel, type Mood } from "../types";
import { Mic, ShieldCheck, AlertTriangle, ShieldAlert, Activity } from "lucide-react";
import { useMemo } from "react";

interface MochiRobotProps {
  state: "idle" | "analyzing" | "result";
  compact?: boolean;
  riskLevel?: RiskLevel | null;
  mood?: Mood;
}

export default function MochiRobot({ state, riskLevel, compact = false, mood = "thinking" }: MochiRobotProps) {
  const reduced = useReducedMotion();
  const stateConfig = useMemo(() => {
    if (state === "analyzing") {
      return {
        id: 'analyzing',
        primary: "#8b5cf6", // purple
        secondary: "#22d3ee", // cyan
        glow: "rgba(139, 92, 246, 0.6)",
        icon: Activity,
        animationSpeed: 2
      };
    }

    if (state === "result") {
      switch (riskLevel) {
        case RiskLevel.LOW: 
          return {
            id: 'safe',
            primary: "#10b981", // emerald
            secondary: "#34d399",
            glow: "rgba(16, 185, 129, 0.4)",
            icon: ShieldCheck,
            animationSpeed: 8
          };
        case RiskLevel.MEDIUM: 
          return {
            id: 'anomaly',
            primary: "#f59e0b", // amber
            secondary: "#fbbf24",
            glow: "rgba(245, 158, 11, 0.4)",
            icon: AlertTriangle,
            animationSpeed: 4
          };
        case RiskLevel.HIGH: 
          return {
            id: 'critical',
            primary: "#ef4444", // red
            secondary: "#f87171",
            glow: "rgba(239, 68, 68, 0.6)",
            icon: ShieldAlert,
            animationSpeed: 1.5
          };
        default: 
          return {
            id: 'safe',
            primary: "#10b981",
            secondary: "#34d399",
            glow: "rgba(16, 185, 129, 0.4)",
            icon: ShieldCheck,
            animationSpeed: 8
          };
      }
    }

    return {
      id: 'idle',
      primary: "#0ea5e9", // sky blue
      secondary: "#38bdf8",
      glow: "rgba(14, 165, 233, 0.4)",
      icon: Mic,
      animationSpeed: 12
    };
  }, [state, riskLevel]);

  const Icon = stateConfig.icon;

  // Generate 3D Particle Spheres
  const { particles, innerParticles } = useMemo(() => {
    const createSphere = (N: number, R: number) => {
      const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle
      return Array.from({ length: N }).map((_, i) => {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const theta = phi * i;
        return {
          x: Math.cos(theta) * r * R,
          y: y * R,
          z: Math.sin(theta) * r * R,
          size: 0.6 + Math.random() * 1.2,
          opacity: 0.3 + Math.random() * 0.7,
        };
      });
    };

    return {
      particles: createSphere(400, 120), // Increased count for finer particles
      innerParticles: createSphere(150, 80), 
    };
  }, []);

  if (compact) {
    return (
      <div aria-hidden="true" data-robot-state={stateConfig.id} data-mood={mood}
        className="grid size-16 shrink-0 place-items-center rounded-full border"
        style={{ borderColor: stateConfig.primary, backgroundColor: `${stateConfig.primary}16`, boxShadow: `0 0 16px ${stateConfig.glow}` }}>
        <Icon size={24} color={stateConfig.primary} />
      </div>
    );
  }

  return (
    <div aria-hidden="true" data-robot-state={stateConfig.id} data-mood={mood} className="relative flex flex-col items-center justify-center">
      <motion.div
        animate={reduced ? { y: 0 } : { y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: reduced ? 0 : Infinity, ease: "easeInOut" }}
        className="relative h-64 w-full max-w-64 flex items-center justify-center"
      >
        {/* Core deep glow */}
        <motion.div 
          className="absolute inset-0 rounded-full blur-[50px] opacity-40 mix-blend-screen transition-colors duration-1000"
          style={{ backgroundColor: stateConfig.primary }}
        />

        {/* 3D Particle Spheres */}
        <div className="absolute inset-0 z-10 flex items-center justify-center" style={{ perspective: '1000px' }}>
          
          {/* Outer Particle Shell */}
          <motion.div 
            className="absolute w-full h-full flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
            animate={reduced ? { rotateX: 0, rotateY: 0 } : { rotateX: [0, 360], rotateY: [0, 360] }}
            transition={{ duration: stateConfig.animationSpeed * 10, repeat: reduced ? 0 : Infinity, ease: "linear" }}
          >
            {particles.map((p, i) => (
              <div
                key={`outer-${i}`}
                className="absolute rounded-full transition-colors duration-1000"
                style={{
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px)`,
                  backgroundColor: stateConfig.secondary,
                  boxShadow: `0 0 ${p.size * 2}px ${stateConfig.primary}`,
                  opacity: p.opacity,
                }}
              />
            ))}
          </motion.div>

          {/* Inner Particle Core (Swirling in opposite/different direction) */}
          <motion.div 
            className="absolute w-full h-full flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
            animate={reduced ? { rotateX: 0, rotateY: 0, rotateZ: 0 } : { rotateX: [360, 0], rotateY: [0, 360], rotateZ: [0, 180] }}
            transition={{ duration: stateConfig.animationSpeed * 6, repeat: reduced ? 0 : Infinity, ease: "linear" }}
          >
            {innerParticles.map((p, i) => (
              <div
                key={`inner-${i}`}
                className="absolute rounded-full transition-colors duration-1000"
                style={{
                  width: `${p.size * 1.2}px`,
                  height: `${p.size * 1.2}px`,
                  transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px)`,
                  backgroundColor: '#ffffff',
                  boxShadow: `0 0 ${p.size * 3}px ${stateConfig.primary}`,
                  opacity: p.opacity * 0.9,
                }}
              />
            ))}
          </motion.div>

        </div>

        {/* Center Microphone / Icon Node */}
        <div className="absolute z-20 w-16 h-16 rounded-full bg-[#0a0e1a]/80 backdrop-blur-md flex items-center justify-center border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
           <AnimatePresence mode="wait">
             <motion.div
               key={stateConfig.id}
               initial={reduced ? false : { scale: 0, opacity: 0, rotate: -90 }}
               animate={{ scale: 1, opacity: 1, rotate: 0 }}
               exit={reduced ? undefined : { scale: 0, opacity: 0, rotate: 90 }}
               transition={{ type: "spring", stiffness: 200, damping: 20 }}
             >
                <Icon size={24} color={stateConfig.primary} className={stateConfig.id === 'analyzing' && !reduced ? 'animate-pulse' : ''} />
             </motion.div>
           </AnimatePresence>
        </div>

        {/* Sound waves pulsing from center when analyzing */}
        {stateConfig.id === 'analyzing' && !reduced && (
          <div className="absolute inset-0 z-0 flex items-center justify-center">
            {Array.from({ length: 3 }).map((_, i) => (
              <motion.div
                key={`wave-${i}`}
                className="absolute rounded-full border border-white/20"
                style={{ borderColor: stateConfig.primary }}
                initial={{ width: '4rem', height: '4rem', opacity: 0.8 }}
                animate={{ width: '16rem', height: '16rem', opacity: 0 }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.6,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>
        )}

      </motion.div>

    </div>
  );
}
