
import { useState, useEffect, useRef } from "react";

const API_URL = "http://127.0.0.1:8000";

export default function AtlasChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  useEffect(() => {
    fetch(API_URL)
      .then(response => {
        if (!response.ok) throw new Error("Backend unavailable");
        return response.json();
      })
      .then(() => setConnected(true))
      .catch(err => {
        console.error(err);
        setConnected(false);
        setError("Unable to connect to Atlas AI backend.");
      });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  async function sendMessage(e) {
    e.preventDefault();

    const text = input.trim();

    if (!text || loading || !connected) return;

    setMessages(prev => [
      ...prev,
      { role: "user", content: text }
    ]);

    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Atlas AI error");
      }

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data.answer
        }
      ]);

    } catch (err) {
      console.error("Atlas AI error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      maxWidth: "750px",
      margin: "30px auto",
      padding: "20px",
      border: "1px solid #ddd",
      borderRadius: "14px",
      fontFamily: "Arial, sans-serif"
    }}>

      <h2>Atlas EdTech AI</h2>

      <p>
        {connected
          ? "🟢 Connected to Atlas AI"
          : "🔴 Backend disconnected"}
      </p>

      <div style={{
        height: "400px",
        overflowY: "auto",
        padding: "12px",
        background: "#f7f7f7",
        borderRadius: "10px"
      }}>

        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              margin: "12px 0",
              textAlign: msg.role === "user" ? "right" : "left"
            }}
          >
            <div style={{
              display: "inline-block",
              maxWidth: "85%",
              padding: "12px",
              borderRadius: "12px",
              background: msg.role === "user" ? "#dbeafe" : "#fff",
              color: "#222",
              whiteSpace: "pre-wrap",
              textAlign: "left"
            }}>
              <strong>
                {msg.role === "user" ? "You" : "Atlas AI"}
              </strong>

              <div>{msg.content}</div>
            </div>
          </div>
        ))}

        {loading && <p>Atlas AI is thinking...</p>}

        <div ref={bottomRef} />
      </div>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      <form
        onSubmit={sendMessage}
        style={{
          display: "flex",
          gap: "10px",
          marginTop: "15px"
        }}
      >
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask Atlas anything..."
          disabled={!connected || loading}
          style={{
            flex: 1,
            padding: "13px",
            borderRadius: "8px",
            border: "1px solid #ccc"
          }}
        />

        <button
          type="submit"
          disabled={!connected || loading || !input.trim()}
          style={{
            padding: "12px 22px",
            borderRadius: "8px",
            border: "none",
            background: "#2563eb",
            color: "white",
            cursor: "pointer"
          }}
        >
          {loading ? "Thinking..." : "Send"}
        </button>
      </form>

    </div>
  );
}
