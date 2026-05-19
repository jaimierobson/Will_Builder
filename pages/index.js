import { useState, useRef, useEffect } from "react";
import Head from "next/head";

const STAGES = [
  { id: "personal", label: "Personal" },
  { id: "family", label: "Family" },
  { id: "executor", label: "Executor" },
  { id: "assets", label: "Assets" },
  { id: "wishes", label: "Wishes" },
  { id: "complete", label: "Done" },
];

const INITIAL_MESSAGE =
  "Welcome. Creating a will is one of the most caring things you can do for the people you love. I'll guide you through this one step at a time — it usually takes about 15 minutes.\n\nTo begin: what is your full legal name, and what state or country do you live in?";

export default function WillBuilder() {
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [messages, setMessages] = useState([
    { role: "assistant", content: INITIAL_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const advanceStage = (userCount) => {
    const newStage = Math.min(Math.floor(userCount / 2), 5);
    setStage((s) => Math.max(s, newStage));
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const userCount = newMessages.filter((m) => m.role === "user").length;
    advanceStage(userCount);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      const reply = data.reply || "Something went wrong. Please try again.";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);

      if (
        reply.toLowerCase().includes("last will and testament") ||
        reply.toLowerCase().includes("signature block")
      ) {
        setStage(5);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I encountered a connection issue. Please check your internet and try again.",
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const downloadWill = () => {
    const willMessages = messages.filter((m) => m.role === "assistant");
    const lastMsg = willMessages[willMessages.length - 1];
    if (!lastMsg) return;
    const blob = new Blob([lastMsg.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-will-draft.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Head>
        <title>Legacy — Will Builder</title>
        <meta name="description" content="Document your final wishes with peace of mind." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div style={styles.app}>
        {/* Disclaimer overlay */}
        {showDisclaimer && (
          <div style={styles.overlay}>
            <div style={styles.disclaimerCard}>
              <div style={styles.disclaimerLabel}>Important notice</div>
              <h2 style={styles.disclaimerTitle}>
                This tool does not provide legal advice
              </h2>
              <p style={styles.disclaimerBody}>
                Legacy helps you document your wishes in a structured format.
                The output is not a substitute for advice from a licensed estate
                attorney. Laws vary by jurisdiction. Your completed document
                must be properly witnessed and notarised to be legally valid.
              </p>
              <button
                style={styles.disclaimerBtn}
                onClick={() => setShowDisclaimer(false)}
              >
                I understand, continue
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.logo}>⚖</div>
            <div>
              <div style={styles.logoName}>LEGACY</div>
              <div style={styles.logoSub}>Will Builder</div>
            </div>
          </div>
          <div style={styles.headerRight}>Not legal advice</div>
        </header>

        {/* Progress */}
        <div style={styles.progress}>
          {STAGES.map((s, i) => (
            <div key={s.id} style={styles.progressStep}>
              <div
                style={{
                  ...styles.progressBar,
                  background:
                    i <= stage
                      ? "linear-gradient(90deg, #c9a96e, #8b6914)"
                      : "#2a2820",
                }}
              />
              <div
                style={{
                  ...styles.progressLabel,
                  color: i <= stage ? "#c9a96e" : "#3a3428",
                }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Messages */}
        <div style={styles.messages}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.msgRow,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                animation: "fadeIn 0.25s ease",
              }}
            >
              {msg.role === "assistant" && (
                <div style={styles.avatar}>⚖</div>
              )}
              <div
                style={{
                  ...styles.bubble,
                  ...(msg.role === "user" ? styles.bubbleUser : styles.bubbleAssistant),
                }}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ ...styles.msgRow, flexDirection: "row" }}>
              <div style={styles.avatar}>⚖</div>
              <div style={styles.bubbleAssistant}>
                <div style={styles.typingDots}>
                  {[0, 1, 2].map((j) => (
                    <div
                      key={j}
                      style={{
                        ...styles.dot,
                        animationDelay: `${j * 0.2}s`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {stage === 5 && !loading && (
            <div style={styles.downloadRow}>
              <button style={styles.downloadBtn} onClick={downloadWill}>
                Download will draft (.txt)
              </button>
              <p style={styles.downloadNote}>
                Review this draft with a licensed estate attorney before signing.
              </p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={styles.inputArea}>
          <div style={styles.inputWrap}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type your response..."
              rows={1}
              style={styles.textarea}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              style={{
                ...styles.sendBtn,
                background:
                  input.trim() && !loading
                    ? "linear-gradient(135deg, #c9a96e, #8b6914)"
                    : "#2a2820",
                color: input.trim() && !loading ? "#0f0e0c" : "#4a4438",
                cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              }}
            >
              Send
            </button>
          </div>
          <p style={styles.inputNote}>
            Your responses are processed securely. Review your completed will
            with a licensed attorney before signing.
          </p>
        </div>
      </div>
    </>
  );
}

const styles = {
  app: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: "#0f0e0c",
    color: "#e8e0d0",
    fontFamily: "Georgia, 'Times New Roman', serif",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.85)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    padding: 24,
  },
  disclaimerCard: {
    background: "#16140f",
    border: "1px solid #2a2820",
    borderRadius: 8,
    maxWidth: 480,
    width: "100%",
    padding: 36,
  },
  disclaimerLabel: {
    fontSize: 11,
    letterSpacing: "0.2em",
    color: "#c9a96e",
    textTransform: "uppercase",
    marginBottom: 12,
  },
  disclaimerTitle: {
    fontSize: 20,
    color: "#e8e0d0",
    marginBottom: 16,
    lineHeight: 1.4,
    fontWeight: 400,
  },
  disclaimerBody: {
    fontSize: 14,
    color: "#9a8e7e",
    lineHeight: 1.7,
    marginBottom: 24,
  },
  disclaimerBtn: {
    width: "100%",
    padding: 14,
    background: "linear-gradient(135deg, #c9a96e, #8b6914)",
    border: "none",
    borderRadius: 4,
    color: "#0f0e0c",
    fontFamily: "Georgia, serif",
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: "0.1em",
    cursor: "pointer",
    textTransform: "uppercase",
  },
  header: {
    borderBottom: "1px solid #2a2820",
    padding: "14px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#0f0e0c",
    flexShrink: 0,
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  logo: {
    width: 32,
    height: 32,
    background: "linear-gradient(135deg, #c9a96e, #8b6914)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
  },
  logoName: {
    fontSize: 14,
    fontWeight: 600,
    letterSpacing: "0.08em",
    color: "#c9a96e",
  },
  logoSub: {
    fontSize: 10,
    color: "#6b6050",
    letterSpacing: "0.15em",
    textTransform: "uppercase",
  },
  headerRight: {
    fontSize: 11,
    color: "#6b6050",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
  progress: {
    display: "flex",
    gap: 6,
    padding: "12px 24px",
    borderBottom: "1px solid #1a1810",
    flexShrink: 0,
  },
  progressStep: {
    flex: 1,
  },
  progressBar: {
    height: 3,
    borderRadius: 2,
    marginBottom: 5,
    transition: "background 0.5s ease",
  },
  progressLabel: {
    fontSize: 9,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    textAlign: "center",
    transition: "color 0.5s ease",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: 18,
    maxWidth: 720,
    width: "100%",
    margin: "0 auto",
    boxSizing: "border-box",
  },
  msgRow: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
  },
  avatar: {
    width: 28,
    height: 28,
    flexShrink: 0,
    background: "rgba(201,169,110,0.1)",
    border: "1px solid rgba(201,169,110,0.25)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 12,
  },
  bubble: {
    maxWidth: "78%",
    padding: "12px 16px",
    fontSize: 14,
    lineHeight: 1.75,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  bubbleAssistant: {
    borderRadius: "2px 12px 12px 12px",
    background: "#16140f",
    border: "1px solid #2a2820",
    color: "#c8bfaf",
  },
  bubbleUser: {
    borderRadius: "12px 2px 12px 12px",
    background: "rgba(201,169,110,0.08)",
    border: "1px solid rgba(201,169,110,0.2)",
    color: "#d4c8b0",
  },
  typingDots: {
    display: "flex",
    gap: 5,
    alignItems: "center",
    padding: "2px 0",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "#c9a96e",
    opacity: 0.6,
    animation: "pulse 1.2s ease-in-out infinite",
  },
  downloadRow: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    padding: "16px 0",
    borderTop: "1px solid #2a2820",
    marginTop: 8,
  },
  downloadBtn: {
    padding: "12px 28px",
    background: "linear-gradient(135deg, #c9a96e, #8b6914)",
    border: "none",
    borderRadius: 4,
    color: "#0f0e0c",
    fontFamily: "Georgia, serif",
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: "0.08em",
    cursor: "pointer",
    textTransform: "uppercase",
  },
  downloadNote: {
    fontSize: 11,
    color: "#6b6050",
    textAlign: "center",
  },
  inputArea: {
    padding: "14px 24px 20px",
    borderTop: "1px solid #1a1810",
    maxWidth: 720,
    width: "100%",
    margin: "0 auto",
    boxSizing: "border-box",
    flexShrink: 0,
  },
  inputWrap: {
    display: "flex",
    gap: 10,
    alignItems: "flex-end",
    background: "#16140f",
    border: "1px solid #2a2820",
    borderRadius: 8,
    padding: "10px 14px",
  },
  textarea: {
    flex: 1,
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#e8e0d0",
    fontSize: 14,
    fontFamily: "Georgia, serif",
    resize: "none",
    lineHeight: 1.6,
    maxHeight: 120,
    overflowY: "auto",
  },
  sendBtn: {
    padding: "8px 20px",
    border: "none",
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.1em",
    transition: "all 0.2s ease",
    flexShrink: 0,
    fontFamily: "Georgia, serif",
    textTransform: "uppercase",
  },
  inputNote: {
    fontSize: 10,
    color: "#3a3428",
    textAlign: "center",
    marginTop: 10,
    letterSpacing: "0.06em",
  },
};
