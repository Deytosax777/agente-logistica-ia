"use client";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type Estado = "idle" | "loading" | "done" | "error";

export default function PrediccionPage() {
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<Estado>("idle");

  const cargarPrediccion = async () => {
    setEstado("loading");
    setTexto("");
    try {
      const res = await fetch(`${API_URL}/api/prediccion`);
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = await res.json();
      setTexto(data.prediccion);
      setEstado("done");
    } catch {
      setEstado("error");
    }
  };

  useEffect(() => {
    cargarPrediccion();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Predicción de Riesgo</h1>
          <p className="text-gray-400 text-sm mt-1">
            El Agente de Predicción analiza el historial y detecta productos en riesgo de faltante.
          </p>
        </div>
        <button
          onClick={cargarPrediccion}
          disabled={estado === "loading"}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
        >
          {estado === "loading" ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analizando...
            </>
          ) : (
            "Actualizar análisis"
          )}
        </button>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { icon: "📊", title: "Análisis de frecuencia", desc: "Detecta productos que fallan repetidamente" },
          { icon: "⚠️", title: "Clasificación de riesgo", desc: "ALTO / MEDIO / BAJO según historial" },
          { icon: "🛡️", title: "Acciones preventivas", desc: "Recomendaciones concretas por producto" },
        ].map((c) => (
          <div key={c.title} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex gap-3 items-start">
            <span className="text-2xl mt-0.5">{c.icon}</span>
            <div>
              <p className="text-sm font-semibold text-white">{c.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{c.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Result */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 min-h-[300px]">
        {estado === "loading" && (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">El agente está analizando el historial de incidencias...</p>
          </div>
        )}
        {estado === "error" && (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <span className="text-4xl">⚠️</span>
            <p className="text-gray-400 text-sm">No se pudo conectar con el backend. Verifica que esté activo.</p>
            <button onClick={cargarPrediccion} className="text-indigo-400 text-sm hover:underline">
              Reintentar
            </button>
          </div>
        )}
        {estado === "done" && texto && (
          <div className="prose prose-invert prose-sm max-w-none">
            <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-4">
              Agente de Predicción AI — Resultado
            </p>
            <pre className="whitespace-pre-wrap text-gray-200 text-sm leading-relaxed font-sans">{texto}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
