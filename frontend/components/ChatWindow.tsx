"use client";
import { useState, useRef, useEffect, useMemo } from "react";

interface Message { role: "user" | "assistant"; content: string; }

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const EJEMPLOS = [
  "Solo llegaron 50 pantallas LED de TechPerú, se esperaban 200. Paraliza la línea de ensamble.",
  "Faltaron 80 unidades de cables HDMI de ElectroSur. Impacto moderado en despacho.",
  "Dame un resumen de las últimas incidencias registradas.",
  "¿Qué productos tienen mayor riesgo de faltante según el historial?",
];

export default function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef  = useRef<AbortController | null>(null);
  const threadId  = useMemo(() => `session-${Date.now()}-${Math.random().toString(36).slice(2)}`, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const send = async () => {
    const texto = input.trim();
    if (!texto || loading) return;
    setMessages((p) => [...p, { role: "user", content: texto }]);
    setInput("");
    setLoading(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setMessages((p) => [...p, { role: "assistant", content: "" }]);
    try {
      const res = await fetch(`${API_URL}/api/chat/stream`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: texto, thread_id: threadId }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error(`Error ${res.status}`);
      const reader = res.body.getReader();
      const dec    = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = dec.decode(value, { stream: true }).split("\n").filter((l) => l.startsWith("data: "));
        for (const line of lines) {
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") break;
          try {
            const token = JSON.parse(payload) as string;
            setMessages((p) => {
              const u = [...p];
              u[u.length - 1] = { role: "assistant", content: u[u.length - 1].content + token };
              return u;
            });
          } catch { /* skip */ }
        }
      }
    } catch (err: unknown) {
      if (!(err instanceof Error && err.name === "AbortError")) {
        setMessages((p) => {
          const u = [...p];
          u[u.length - 1] = { role: "assistant", content: "Error al conectar con el servidor." };
          return u;
        });
      }
    } finally { setLoading(false); abortRef.current = null; }
  };

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", height: "75vh", padding: 0, overflow: "hidden" }}>
      {/* Lime accent top strip */}
      <div style={{ height: "3px", background: "linear-gradient(90deg, #C8FF00 0%, rgba(200,255,0,0.2) 100%)" }} />

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
        {messages.length === 0 && (
          <div className="anim-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "32px", gap: "24px" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: "56px", height: "56px", borderRadius: "50%",
                background: "#C8FF00",
                display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
              }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <p style={{ fontWeight: 800, fontSize: "18px", color: "#fff" }}>Escribe un reporte de almacén</p>
              <p style={{ fontSize: "14px", color: "#555", marginTop: "4px" }}>El supervisor coordinará los agentes automáticamente.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%", maxWidth: "520px" }}>
              <p style={{ fontSize: "11px", color: "#444", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, textAlign: "center" }}>Ejemplos</p>
              {EJEMPLOS.map((e) => (
                <button key={e} onClick={() => setInput(e)} style={{
                  textAlign: "left", fontSize: "13px", color: "#888",
                  background: "#1A1A1A", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "12px", padding: "12px 16px", cursor: "pointer",
                  transition: "border-color 0.2s, color 0.2s",
                }}
                  onMouseEnter={(ev) => { (ev.target as HTMLElement).style.borderColor = "rgba(200,255,0,0.3)"; (ev.target as HTMLElement).style.color = "#ccc"; }}
                  onMouseLeave={(ev) => { (ev.target as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; (ev.target as HTMLElement).style.color = "#888"; }}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className="anim-up" style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-start", gap: "10px" }}>
            {m.role === "assistant" && (
              <div style={{
                width: "30px", height: "30px", borderRadius: "50%",
                background: "#C8FF00", flexShrink: 0, marginTop: "2px",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
              </div>
            )}
            <div style={{
              maxWidth: "78%", borderRadius: "16px",
              padding: "12px 16px", fontSize: "14px",
              lineHeight: "1.6", whiteSpace: "pre-wrap",
              background: m.role === "user" ? "#C8FF00" : "#1A1A1A",
              color: m.role === "user" ? "#000" : "#e5e5e5",
              fontWeight: m.role === "user" ? 600 : 400,
              border: m.role === "assistant" ? "1px solid rgba(255,255,255,0.08)" : "none",
              borderBottomRightRadius: m.role === "user" ? "4px" : "16px",
              borderBottomLeftRadius:  m.role === "assistant" ? "4px" : "16px",
            }}>
              {m.role === "assistant" && (
                <p style={{ fontSize: "10px", fontWeight: 700, color: "#C8FF00", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>
                  Supervisor AI
                </p>
              )}
              {m.content}
              {loading && i === messages.length - 1 && m.role === "assistant" && (
                <span className="anim-cursor" style={{ display: "inline-block", width: "2px", height: "14px", background: "#C8FF00", marginLeft: "3px", verticalAlign: "middle", borderRadius: "1px" }} />
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.07)",
        padding: "16px 20px",
        display: "flex", gap: "12px", alignItems: "center",
        background: "#0F0F0F",
      }}>
        <input
          style={{
            flex: 1, background: "#1A1A1A", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "999px", padding: "12px 20px",
            fontSize: "14px", color: "#fff", outline: "none",
          }}
          placeholder="Ej: Solo llegaron 50 pantallas LED de TechPerú, se esperaban 200..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          disabled={loading}
        />
        {loading ? (
          <button onClick={() => abortRef.current?.abort()} style={{
            background: "rgba(255,68,68,0.15)", border: "1px solid rgba(255,68,68,0.3)",
            color: "#FF6B6B", borderRadius: "999px", padding: "12px 20px",
            fontSize: "14px", fontWeight: 700, cursor: "pointer",
            display: "flex", alignItems: "center", gap: "8px",
          }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#FF6B6B", display: "inline-block" }} />
            Detener
          </button>
        ) : (
          <button onClick={send} disabled={!input.trim()} className="btn-lime">
            Enviar
          </button>
        )}
      </div>
    </div>
  );
}
