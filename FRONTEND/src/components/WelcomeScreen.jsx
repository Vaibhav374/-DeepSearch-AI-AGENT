import { motion } from "framer-motion";
import { ArrowUpRight, Compass, Cpu, Globe, Layers, Sparkles } from "lucide-react";

const STARTER_PROMPTS = [
  {
    icon: Globe,
    title: "Latest AI Breakthroughs",
    prompt: "Summarize the most important AI research breakthroughs and open-source model releases from the past few months.",
  },
  {
    icon: Layers,
    title: "Compare Architectures",
    prompt: "Compare LangGraph vs traditional agent chains for building multi-step research workflows with pros and cons.",
  },
  {
    icon: Cpu,
    title: "Tech Stack Deep Dive",
    prompt: "Explain how MERN stack pairs with AI agents for streaming, tool execution, and persistent chat history.",
  },
  {
    icon: Compass,
    title: "Market & Trend Brief",
    prompt: "Give me a structured research brief on the current state of web search APIs designed for AI agents.",
  },
];

export default function WelcomeScreen({ onSelectPrompt, disabled }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-12 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative mb-6"
      >
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-500/30 bg-[var(--surface)] text-teal-600 shadow-lg shadow-teal-500/10 dark:text-teal-400"
        >
          <Sparkles className="h-7 w-7" />
        </motion.div>
        <div className="absolute inset-0 -z-0 rounded-2xl bg-teal-500/20 blur-xl" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08 }}
      >
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          What do you want to research?
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
          Ask any question and the LangGraph agent will search the web, read full sources, and synthesize a clear, structured answer.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.16 }}
        className="mt-9 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-2"
      >
        {STARTER_PROMPTS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.title}
              type="button"
              disabled={disabled}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.18 + idx * 0.05 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => onSelectPrompt(item.prompt)}
              className="group relative flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm transition-colors hover:border-teal-500/40 hover:bg-teal-500/[0.03] disabled:opacity-60"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-teal-600 transition-colors group-hover:bg-teal-500/15 dark:text-teal-400">
                  <Icon className="h-4 w-4" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-500" />
              </div>

              <div className="mt-3.5">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.prompt}
                </p>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
