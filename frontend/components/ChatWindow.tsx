"use client";
import { useState, useRef, useEffect, useMemo } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const EJEMPLOS = [
  "Solo llegaron 50 pantallas LED de TechPerú, se esperaban 200. Paraliza la línea de ensamble.",
  "Faltaron 80 unidades de cables HDMI de ElectroSur. Impacto moderado en despacho.",
  "Dame un resumen de las últimas incidencias registradas.",
  "¿Qué productos tienen mayor riesgo de faltante según el historial?",
];

export default function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const threadId = useMemo(() => `session-${Date.now()}-${Math.random().toString(36).slice(2)}`, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async () => {
    const texto = input.trim();
    if (!texto || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: texto }]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    // Add empty assistant message that will be filled by stream
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      const res = await fetch(`${API_URL}/api/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: texto, thread_id: threadId }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) throw new Error(`Error ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") break;
          try {
            const token = JSON.parse(payload) as string;
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "assistant",
                content: updated[updated.length - 1].content + token,
              };
              return updated;
            });
          } catch {
            // skip malformed chunk
          }
        }
      }
    } catch (err: unknown) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      if (!isAbort) {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: "Error al conectar con el servidor. Verifica que el backend esté activo.",
          };
          return updated;
        });
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const stop = () => {
    abortRef.current?.abort();
  };

  return (
    <div className="flex flex-col h-[75vh] bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center mt-10 gap-5">
            <div className="text-center">
              <p className="text-4xl mb-3">🏭</p>
              <p className="font-medium text-gray-400">Escribe un reporte de almacén</p>
              <p className="text-sm mt-1 text-gray-500">El supervisor coordinará los agentes automáticamente.</p>
            </div>
            <div className="flex flex-col gap-2 w-full max-w-lg">
              <p className="text-xs text-gray-500 uppercase tracking-wider text-center">Ejemplos</p>
              {EJEMPLOS.map((ejemplo) => (
                <button
                  key={ejemplo}
                  onClick={() => setInput(ejemplo)}
                  className="text-left text-xs text-gray-400 bg-gray-800/60 hover:bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 transition-colors hover:text-white"
                >
                  {ejemplo}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                m.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-gray-800 text-gray-100 rounded-bl-sm border border-gray-700"
              }`}
            >
              {m.role === "assistant" && (
                <p className="text-xs text-indigo-400 font-semibold mb-1 uppercase tracking-wider">Supervisor AI</p>
              )}
              {m.content}
              {/* Blinking cursor while streaming this message */}
              {loading && i === messages.length - 1 && m.role === "assistant" && (
                <span className="inline-block w-1.5 h-3.5 bg-indigo-400 ml-0.5 animate-pulse align-middle" />
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-800 p-4 flex gap-3">
        <input
          className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
          placeholder="Ej: Solo llegaron 50 pantallas LED de TechPerú, se esperaban 200..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          disabled={loading}
        />
        {loading ? (
          <button
            onClick={stop}
            className="bg-red-600 hover:bg-red-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            Detener
          </button>
        ) : (
          <button
            onClick={send}
            disabled={!input.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            Enviar
          </button>
        )}
      </div>
    </div>
  );
}
