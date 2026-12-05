import { useState, useEffect, useRef } from "react";
import {
  Send,
  Sparkles,
  AlertCircle,
  Bot,
  User,
  Sun,
  Moon,
} from "lucide-react";
import "./AtlasChat.css";

const API_URL = import.meta.env.VITE_ATLAS_API_URL || "http://127.0.0.1:8000";

export default function AtlasChat() {
  const [theme, setTheme] = useState("dark");
  const nkTheme = theme === "dark" ? "dark" : "light";

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) throw new Error("Backend unavailable");
        return response.json();
      })
      .then(() => setConnected(true))
      .catch((err) => {
        console.error(err);
        setConnected(false);
        setError("Unable to connect to Atlas AI backend.");
      });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage(e) {
    e.preventDefault();

    const text = input.trim();

    if (!text || loading || !connected) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);

    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Atlas AI error");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (err) {
      console.error("Atlas AI error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="nk-root" data-nk-theme={nkTheme}>
      <main className="nk-container flex-1 min-h-0 flex flex-col py-4 md:py-6 max-w-4xl">
        {/* Top Utility Strip */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-[var(--nk-hairline)] nk-rise">
          <section className="shrink-0 mb-3" aria-label="Atlas EdTech AI">
              <div className="nk-campaign p-4 md:p-5">

                <h1 className="nk-display text-md md:text-2xl nk-rise nk-d1">
                  Atlas EdTech AI
                </h1>
                <p className="nk-caption text-[#9e9ea0] mt-1 font-normal nk-rise nk-d2">
                  Ask STEM, coding, or exam-prep questions for clear step-by-step
                  explanations.
                </p>
              </div>
            </section>
          <div className="flex items-center gap-2.5">
            <span className="nk-chip font-mono">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{
                  backgroundColor: connected
                    ? "var(--nk-success)"
                    : "var(--nk-sale)",
                }}
              />
              {connected ? "Connected to Atlas AI" : "Backend disconnected"}
            </span>
            <button
            type="button"
            onClick={toggleTheme}
            className="nk-btn nk-btn-secondary nk-btn-sm border border-[var(--nk-hairline)]"
            aria-label="Toggle theme"
          >
            {nkTheme === "dark" ? (
              <>
                <Sun className="w-4 h-4" aria-hidden="true" />
                Light
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" aria-hidden="true" />
                Dark
              </>
            )}
          </button>
          </div>

          
        </div>

        {/* Campaign Hero Block */}


        {/* Chat Window Tile */}
        <section
          className="nk-tile flex-1 min-h-0 p-3 sm:p-4 border border-[var(--nk-hairline)] nk-rise nk-d1"
          aria-label="Conversation"
        >
          <div className="flex-1 min-h-0 overflow-y-auto nk-no-scrollbar p-4 bg-[var(--nk-canvas)] border border-[var(--nk-hairline)] space-y-4">
            {messages.length === 0 && !loading && (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <span className="nk-circle border border-[var(--nk-hairline)] mb-3">
                  <Bot className="w-5 h-5" aria-hidden="true" />
                </span>
                <p className="nk-body-strong">Atlas AI is ready</p>
                <p className="nk-caption nk-mute mt-1 max-w-sm">
                  Type a question below to start your study session.
                </p>
              </div>
            )}

            {messages.map((msg, index) => {
              const isUser = msg.role === "user";

              return (
                <div
                  key={index}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] p-4 border transition-colors ${isUser
                        ? "bg-[var(--nk-ink)] text-[var(--nk-on-ink)] border-[var(--nk-ink)]"
                        : "bg-[var(--nk-cloud)] text-[var(--nk-ink)] border-[var(--nk-hairline)]"
                      }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1.5 nk-caption-sm uppercase tracking-wider opacity-75">
                      {isUser ? (
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isUser ? "You" : "Atlas AI"}</span>
                    </div>

                    <div className="nk-body-strong font-normal whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="px-4 py-3 bg-[var(--nk-cloud)] border border-[var(--nk-hairline)] inline-flex items-center gap-2 nk-caption nk-mute font-mono">
                  <span className="w-2 h-2 rounded-full bg-[var(--nk-ink)] animate-pulse" />
                  Atlas AI is thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {error && (
            <div
              className="shrink-0 mt-3 p-3 border flex items-center gap-2.5 nk-caption"
              style={{
                borderColor: "var(--nk-sale)",
                color: "var(--nk-sale)",
              }}
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={sendMessage}
            className="shrink-0 mt-3 pt-3 border-t border-[var(--nk-hairline)] flex flex-col sm:flex-row gap-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Atlas anything..."
              disabled={!connected || loading}
              className="flex-1 px-4 py-3 bg-[var(--nk-canvas)] text-[var(--nk-ink)] border border-[var(--nk-hairline)] nk-body-strong font-normal focus:outline-none focus:border-[var(--nk-ink)] disabled:opacity-50 transition-colors"
            />

            <button
              type="submit"
              disabled={!connected || loading || !input.trim()}
              className="nk-btn nk-btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>{loading ? "Thinking..." : "Send"}</span>
              <Send className="nk-arrow w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}