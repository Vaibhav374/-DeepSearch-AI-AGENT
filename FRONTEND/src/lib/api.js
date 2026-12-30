const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

/**
 * Normalizes the response returned by BACKEND/index.js POST /chat.
 * LangChain / Gemini message.content may be a plain string or an array of content blocks.
 */
function normalizeAssistantContent(payload) {
  if (typeof payload === "string") {
    return payload.trim() || "No response content was returned by the agent.";
  }

  if (Array.isArray(payload)) {
    const text = payload
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part.text === "string") return part.text;
        if (part && typeof part.content === "string") return part.content;
        return "";
      })
      .filter(Boolean)
      .join("\n\n")
      .trim();

    if (text) return text;
  }

  if (payload && typeof payload === "object") {
    if (typeof payload.content === "string") return payload.content;
    if (typeof payload.message === "string") return payload.message;
    if (typeof payload.text === "string") return payload.text;
    return "```json\n" + JSON.stringify(payload, null, 2) + "\n```";
  }

  return String(payload ?? "No response content was returned by the agent.");
}

export async function checkHealth(signal) {
  const response = await fetch(`${API_BASE}/health`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json();
}

export async function sendChatQuery(query, signal) {
  const startedAt = performance.now();

  const response = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query }),
    signal,
  });

  const elapsedMs = Math.round(performance.now() - startedAt);

  if (!response.ok) {
    let errorDetail = `Server responded with status ${response.status}`;
    try {
      const text = await response.text();
      if (text) {
        try {
          const parsed = JSON.parse(text);
          errorDetail = parsed.error || parsed.message || text;
        } catch {
          errorDetail = text.slice(0, 300);
        }
      }
    } catch {
      // keep default errorDetail
    }
    throw new Error(errorDetail);
  }

  const data = await response.json();
  return {
    content: normalizeAssistantContent(data),
    elapsedMs,
  };
}
