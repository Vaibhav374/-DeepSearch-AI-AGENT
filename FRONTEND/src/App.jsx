import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Menu, Plus, Sparkles, Wifi, WifiOff } from "lucide-react";
import Sidebar from "./components/Sidebar";
import WelcomeScreen from "./components/WelcomeScreen";
import MessageItem from "./components/MessageItem";
import ThinkingIndicator from "./components/ThinkingIndicator";
import ChatInput from "./components/ChatInput";
import { checkHealth, sendChatQuery } from "./lib/api";
import {
  createNewSession,
  loadSessions,
  loadTheme,
  saveSessions,
  saveTheme,
} from "./lib/storage";

export default function App() {
  const [theme, setTheme] = useState(loadTheme);
  const [sessions, setSessions] = useState(() => {
    const stored = loadSessions();
    return stored.length > 0 ? stored : [createNewSession()];
  });
  const [activeId, setActiveId] = useState(() => {
    const stored = loadSessions();
    return stored.length > 0 ? stored[0].id : null;
  });
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState("checking");

  const abortRef = useRef(null);
  const scrollEndRef = useRef(null);

  // Sync activeId if initially null (fresh session created)
  useEffect(() => {
    if (!activeId && sessions.length > 0) {
      setActiveId(sessions[0].id);
    }
  }, [activeId, sessions]);

  // Persist theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    saveTheme(theme);
  }, [theme]);

  // Persist sessions
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeId) || sessions[0],
    [sessions, activeId]
  );

  // Scroll to bottom when messages or loading state change
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeSession?.messages?.length, isLoading]);

  const verifyHealth = useCallback(async () => {
    setBackendStatus("checking");
    try {
      await checkHealth();
      setBackendStatus("online");
    } catch {
      setBackendStatus("offline");
    }
  }, []);

  useEffect(() => {
    verifyHealth();
  }, [verifyHealth]);

  const updateSession = useCallback((sessionId, updater) => {
    setSessions((prev) =>
      prev.map((session) => (session.id === sessionId ? updater(session) : session))
    );
  }, []);

  const handleNewChat = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsLoading(false);
    }
    const existingEmpty = sessions.find((s) => s.messages.length === 0);
    if (existingEmpty) {
      setActiveId(existingEmpty.id);
      setInput("");
      return;
    }
    const fresh = createNewSession();
    setSessions((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setInput("");
  }, [sessions]);

  const handleSelectChat = useCallback((id) => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsLoading(false);
    }
    setActiveId(id);
  }, []);

  const handleDeleteChat = useCallback(
    (id) => {
      setSessions((prev) => {
        const remaining = prev.filter((s) => s.id !== id);
        if (remaining.length === 0) {
          const fresh = createNewSession();
          setActiveId(fresh.id);
          return [fresh];
        }
        if (id === activeId) {
          setActiveId(remaining[0].id);
        }
        return remaining;
      });
    },
    [activeId]
  );

  const runQuery = useCallback(
    async (queryText, options = { replaceLastError: false, replaceLastAssistant: false }) => {
      const trimmed = queryText.trim();
      if (!trimmed || isLoading || !activeSession) return;

      const sessionId = activeSession.id;
      const now = Date.now();

      if (options.replaceLastError || options.replaceLastAssistant) {
        updateSession(sessionId, (s) => ({
          ...s,
          updatedAt: now,
          messages: s.messages.slice(0, -1),
        }));
      } else {
        const userMessage = {
          id: `${now}-user`,
          role: "user",
          content: trimmed,
          timestamp: now,
        };

        updateSession(sessionId, (s) => ({
          ...s,
          title:
            s.messages.length === 0
              ? trimmed.length > 44
                ? `${trimmed.slice(0, 44).trim()}...`
                : trimmed
              : s.title,
          updatedAt: now,
          messages: [...s.messages, userMessage],
        }));
      }

      setInput("");
      setIsLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const { content, elapsedMs } = await sendChatQuery(trimmed, controller.signal);
        setBackendStatus("online");

        const assistantMessage = {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          content,
          timestamp: Date.now(),
          elapsedMs,
          retryQuery: trimmed,
        };

        updateSession(sessionId, (s) => ({
          ...s,
          updatedAt: Date.now(),
          messages: [...s.messages, assistantMessage],
        }));
      } catch (err) {
        if (err.name === "AbortError") {
          const cancelledMsg = {
            id: `${Date.now()}-cancelled`,
            role: "assistant",
            isError: true,
            content: "Request was cancelled before completion.",
            timestamp: Date.now(),
            retryQuery: trimmed,
          };
          updateSession(sessionId, (s) => ({
            ...s,
            updatedAt: Date.now(),
            messages: [...s.messages, cancelledMsg],
          }));
        } else {
          const isNetworkError =
            err instanceof TypeError || /failed to fetch|network/i.test(err.message);
          if (isNetworkError) {
            setBackendStatus("offline");
          }

          const errorMessage = {
            id: `${Date.now()}-error`,
            role: "assistant",
            isError: true,
            content: isNetworkError
              ? "Cannot reach the backend server. Make sure BACKEND is running on http://localhost:8000 (npm run dev)."
              : err.message || "Something went wrong while contacting the research agent.",
            timestamp: Date.now(),
            retryQuery: trimmed,
          };

          updateSession(sessionId, (s) => ({
            ...s,
            updatedAt: Date.now(),
            messages: [...s.messages, errorMessage],
          }));
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setIsLoading(false);
      }
    },
    [activeSession, isLoading, updateSession]
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleRetry = useCallback(
    (retryQuery) => {
      if (!activeSession || !retryQuery) return;
      const last = activeSession.messages[activeSession.messages.length - 1];
      if (last?.isError) {
        runQuery(retryQuery, { replaceLastError: true, replaceLastAssistant: false });
      } else if (last?.role === "assistant") {
        runQuery(retryQuery, { replaceLastError: false, replaceLastAssistant: true });
      } else {
        runQuery(retryQuery);
      }
    },
    [activeSession, runQuery]
  );

  const messages = activeSession?.messages || [];
  const lastAssistantId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "assistant" && !messages[i].isError) {
        return messages[i].id;
      }
    }
    return null;
  }, [messages]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen w-full overflow-hidden bg-[var(--bg)] text-[var(--text-primary)]">
        <Sidebar
          sessions={sessions}
          activeId={activeSession?.id}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onNewChat={handleNewChat}
          onSelectChat={handleSelectChat}
          onDeleteChat={handleDeleteChat}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          backendStatus={backendStatus}
          onCheckHealth={verifyHealth}
        />

        {/* Main Workspace */}
        <div className="relative flex min-w-0 flex-1 flex-col bg-subtle-grid">
          {/* Subtle top ambient glow */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-teal-500/[0.06] to-transparent" />

          {/* Header */}
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/80 px-4 backdrop-blur-xl sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {activeSession?.title || "New Research"}
                </h2>
                <p className="hidden text-[11px] text-[var(--text-muted)] sm:block">
                  Web Search &amp; URL Extraction via LangGraph
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={verifyHealth}
                title="Refresh backend connection status"
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition sm:inline-flex ${
                  backendStatus === "online"
                    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : backendStatus === "offline"
                    ? "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    : "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                }`}
              >
                {backendStatus === "offline" ? (
                  <WifiOff className="h-3 w-3" />
                ) : (
                  <Wifi className="h-3 w-3" />
                )}
                {backendStatus === "online"
                  ? "Connected"
                  : backendStatus === "offline"
                  ? "Offline"
                  : "Checking"}
              </button>

              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-teal-500/40 hover:bg-teal-500/5"
              >
                <Plus className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span className="hidden sm:inline">New Chat</span>
              </button>
            </div>
          </header>

          {/* Messages / Welcome viewport */}
          <main className="relative z-10 flex-1 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex min-h-full flex-col">
                <WelcomeScreen
                  onSelectPrompt={(prompt) => runQuery(prompt)}
                  disabled={isLoading}
                />
              </div>
            ) : (
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-7 sm:px-6">
                {messages.map((msg) => (
                  <MessageItem
                    key={msg.id}
                    message={msg}
                    isLastAssistant={msg.id === lastAssistantId}
                    isLoading={isLoading}
                    onRetry={handleRetry}
                  />
                ))}

                <AnimatePresence>{isLoading && <ThinkingIndicator />}</AnimatePresence>

                <div ref={scrollEndRef} className="h-2" />
              </div>
            )}

            {/* Mobile brand corner badge while empty */}
            {messages.length === 0 && backendStatus === "offline" && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto mb-6 flex max-w-md items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-700 dark:text-amber-300"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Start your backend on port 8000 to begin chatting with the agent.
                </span>
              </motion.div>
            )}
          </main>

          {/* Composer */}
          <ChatInput
            value={input}
            onChange={setInput}
            onSubmit={() => runQuery(input)}
            onStop={handleStop}
            isLoading={isLoading}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
