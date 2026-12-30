import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Square } from "lucide-react";

export default function ChatInput({ value, onChange, onSubmit, onStop, isLoading }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && value.trim()) {
        onSubmit();
      }
    }
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <div className="sticky bottom-0 z-20 border-t border-[var(--border)] bg-[var(--bg)]/85 px-4 py-3.5 backdrop-blur-xl sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="relative flex items-end gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-lg shadow-black/[0.03] transition-shadow focus-within:border-teal-500/50 focus-within:ring-2 focus-within:ring-teal-500/15 dark:shadow-black/30">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a research question or paste a topic..."
            disabled={isLoading}
            className="max-h-[180px] min-h-[42px] flex-1 resize-none bg-transparent px-2.5 py-2.5 text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none disabled:opacity-60"
          />

          {isLoading ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={onStop}
              title="Stop request"
              aria-label="Stop request"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-white shadow-sm transition hover:bg-rose-600"
            >
              <Square className="h-4 w-4 fill-current" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileTap={canSend ? { scale: 0.92 } : undefined}
              onClick={onSubmit}
              disabled={!canSend}
              title="Send message"
              aria-label="Send message"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                canSend
                  ? "bg-teal-600 text-white shadow-sm hover:bg-teal-700 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
                  : "bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-not-allowed"
              }`}
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
            </motion.button>
          )}
        </div>

        <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
          Press <kbd className="rounded border border-[var(--border)] bg-[var(--surface-muted)] px-1 py-0.5 font-mono text-[10px]">Enter</kbd> to send ·{" "}
          <kbd className="rounded border border-[var(--border)] bg-[var(--surface-muted)] px-1 py-0.5 font-mono text-[10px]">Shift + Enter</kbd> for new line
        </p>
      </div>
    </div>
  );
}
