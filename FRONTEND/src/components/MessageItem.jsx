import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  RotateCcw,
  Sparkles,
  User,
} from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";
import { formatDuration, formatTime } from "../lib/storage";

export default function MessageItem({ message, isLastAssistant, isLoading, onRetry }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (message.role === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="flex items-start justify-end gap-3"
      >
        <div className="flex max-w-[85%] flex-col items-end sm:max-w-[75%]">
          <div className="rounded-2xl rounded-tr-sm bg-teal-600 px-4 py-3 text-[15px] leading-relaxed text-white shadow-sm dark:bg-teal-500/90 dark:text-zinc-950 dark:font-medium">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
          <span className="mt-1.5 px-1 text-[11px] text-[var(--text-muted)]">
            {formatTime(message.timestamp)}
          </span>
        </div>

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]">
          <User className="h-4 w-4" />
        </div>
      </motion.div>
    );
  }

  if (message.isError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="flex items-start gap-3.5"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500">
          <AlertCircle className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1 rounded-2xl border border-rose-500/25 bg-rose-500/5 p-4">
          <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
            Could not get a response
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)] break-words">
            {message.content}
          </p>
          {onRetry && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => onRetry(message.retryQuery)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Try again
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="group flex items-start gap-3.5"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-500/25 bg-teal-500/10 text-teal-600 dark:text-teal-400">
        <Sparkles className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="rounded-2xl rounded-tl-sm border border-[var(--border)] bg-[var(--surface)] px-5 py-4 shadow-sm">
          <MarkdownRenderer content={message.content} />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 px-1 text-[11px] text-[var(--text-muted)]">
          <span>{formatTime(message.timestamp)}</span>

          {message.elapsedMs ? (
            <>
              <span className="opacity-40">•</span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Clock className="h-3 w-3" />
                {formatDuration(message.elapsedMs)}
              </span>
            </>
          ) : null}

          <div className="ml-1 flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-teal-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>

            {isLastAssistant && message.retryQuery && onRetry && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onRetry(message.retryQuery)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                <RotateCcw className="h-3 w-3" />
                Regenerate
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
