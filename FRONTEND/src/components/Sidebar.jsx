import { AnimatePresence, motion } from "framer-motion";
import {
  MessageSquare,
  Moon,
  Plus,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { formatRelativeDate } from "../lib/storage";

export default function Sidebar({
  sessions,
  activeId,
  isOpen,
  onClose,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  theme,
  onToggleTheme,
  backendStatus,
  onCheckHealth,
}) {
  const statusConfig = {
    online: {
      dot: "bg-emerald-500",
      text: "API Connected",
      ring: "text-emerald-600 dark:text-emerald-400",
    },
    offline: {
      dot: "bg-rose-500",
      text: "API Offline",
      ring: "text-rose-600 dark:text-rose-400",
    },
    checking: {
      dot: "bg-amber-400 animate-pulse",
      text: "Checking API...",
      ring: "text-amber-600 dark:text-amber-400",
    },
  };

  const status = statusConfig[backendStatus] || statusConfig.checking;

  const content = (
    <div className="flex h-full w-[280px] flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-zinc-950">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none text-[var(--text-primary)]">
              DeepSearch
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              LangGraph Research Agent
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:bg-[var(--surface-muted)] lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* New Chat button */}
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-teal-500/40 hover:bg-teal-500/10"
        >
          <Plus className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          New Research
        </button>
      </div>

      {/* Chat history */}
      <div className="flex-1 overflow-y-auto px-3 py-1">
        <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Recent Chats
        </p>

        {sessions.length === 0 ? (
          <p className="px-2 py-4 text-xs text-[var(--text-muted)]">
            Your research sessions will appear here.
          </p>
        ) : (
          <div className="space-y-1">
            {sessions.map((session) => {
              const isActive = session.id === activeId;
              return (
                <div
                  key={session.id}
                  onClick={() => {
                    onSelectChat(session.id);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectChat(session.id);
                      onClose();
                    }
                  }}
                  className={`group flex cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2.5 transition ${
                    isActive
                      ? "bg-teal-500/10 text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <MessageSquare
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      isActive ? "text-teal-600 dark:text-teal-400" : "text-[var(--text-muted)]"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{session.title}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                      {formatRelativeDate(session.updatedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(session.id);
                    }}
                    title="Delete chat"
                    aria-label="Delete chat"
                    className="rounded-md p-1 text-[var(--text-muted)] opacity-0 transition hover:bg-rose-500/15 hover:text-rose-500 group-hover:opacity-100 focus:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer: status & theme */}
      <div className="border-t border-[var(--border)] p-3 space-y-2">
        <button
          type="button"
          onClick={onCheckHealth}
          className="flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs transition hover:border-teal-500/30"
          title="Click to check backend /health status"
        >
          <span className="flex items-center gap-2 font-medium">
            <span className={`h-2 w-2 rounded-full ${status.dot}`} />
            <span className={status.ring}>{status.text}</span>
          </span>
          <RefreshCw
            className={`h-3.5 w-3.5 text-[var(--text-muted)] ${
              backendStatus === "checking" ? "animate-spin" : ""
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
        >
          <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          {theme === "dark" ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden h-full shrink-0 lg:block">{content}</aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative z-10 h-full shadow-2xl"
            >
              {content}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
