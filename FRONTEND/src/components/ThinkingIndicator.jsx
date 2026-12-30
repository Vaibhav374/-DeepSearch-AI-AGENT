import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, FileText, Sparkles, Search, Loader2 } from "lucide-react";

const PHASES = [
  { label: "Analyzing your research question", icon: Search },
  { label: "Searching the web for fresh sources", icon: Globe },
  { label: "Reading and extracting page details", icon: FileText },
  { label: "Synthesizing your final answer", icon: Sparkles },
];

export default function ThinkingIndicator() {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsed(((Date.now() - start) / 1000).toFixed(1));
    }, 100);

    const phaseTimer = setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % PHASES.length);
    }, 3200);

    return () => {
      clearInterval(timer);
      clearInterval(phaseTimer);
    };
  }, []);

  const current = PHASES[phaseIndex];
  const PhaseIcon = current.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="flex items-start gap-3.5"
    >
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="absolute -inset-0.5 rounded-xl bg-teal-500/15 blur-md" />
      </div>

      <div className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={phaseIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]"
              >
                <PhaseIcon className="h-4 w-4 shrink-0 text-teal-500" />
                <span className="truncate">{current.label}</span>
              </motion.div>
            </AnimatePresence>
          </div>
          <span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
            {elapsed}s
          </span>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          {PHASES.map((_, idx) => (
            <motion.div
              key={idx}
              className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]"
            >
              <motion.div
                className="h-full rounded-full bg-teal-500"
                initial={{ width: "0%" }}
                animate={{
                  width: idx < phaseIndex ? "100%" : idx === phaseIndex ? "65%" : "0%",
                  opacity: idx === phaseIndex ? [0.5, 1, 0.5] : 1,
                }}
                transition={{
                  width: { duration: 0.5, ease: "easeOut" },
                  opacity: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
                }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
