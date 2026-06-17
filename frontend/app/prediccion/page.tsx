"use client";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
type Estado = "idle" | "loading" | "done" | "error";

const INFO = [
  { dot: "#A78BFA", title: "Análisis de frecuencia",  desc: "Detecta productos que fallan repetidamente" },
  { dot: "#FBBF24", title: "Clasificación de riesgo", desc: "ALTO / MEDIO / BAJO según historial" },
  { dot: "#4ADE80", title: "Acciones preventivas",    desc: "Recomendaciones concretas por producto" },
];

export default function PrediccionPage() {
  const [texto, setTexto]   = useState("");
  const [estado, setEstado] = useState<Estado>("idle");

  const cargar = async () => {
    setEstado("loading"); setTexto("");
    try {
      const res = await fetch(`${API_URL}/api/prediccion`);
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setTexto(data.prediccion); setEstado("done");
    } catch { setEstado("error"); }
  };

  useEffect(() => { cargar(); }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>

      {/* Header */}
      <div className="anim-up" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "24px", flexWrap: "wrap" }}>
        <div>
          <div className="pill-lime" style={{ marginBottom: "16px" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#C8FF00", display: "inline-block" }} />
            Inteligencia Predictiva
          </div>
          <h1 className="page-title">Predicción de Riesgo</h1>
          <p className="page-sub">El Agente de Predicción analiza el historial y detecta productos en riesgo de faltante.</p>
        </div>
        <button onClick={cargar} disabled={estado === "loading"} className="btn-lime" style={{ marginTop: "8px", flexShrink: 0 }}>
          {estado === "loading" ? (
            <>
              <span className="anim-spin" style={{
                width: "14px", height: "14px", borderRadius: "50%",
                border: "2px solid rgba(0,0,0,0.2)", borderTopColor: "#000",
                display: "inline-block",
              }} />
              Analizando...
            </>
          ) : "Actualizar análisis"}
        </button>
      </div>

      {/* Info cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: "12px" }}>
        {INFO.map((c, i) => (
          <div key={c.title} className={`card anim-up d${i + 1}`} style={{ padding: "20px", display: "flex", alignItems: "flex-start", gap: "14px" }}>
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: c.dot, flexShrink: 0, marginTop: "5px", boxShadow: `0 0 10px ${c.dot}80` }} />
            <div>
              <p style={{ fontWeight: 800, fontSize: "15px", color: "#fff" }}>{c.title}</p>
              <p style={{ fontSize: "12px", color: "#555", marginTop: "3px" }}>{c.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Result card */}
      <div className="card anim-up d4" style={{ overflow: "hidden", minHeight: "320px" }}>
        <div style={{ height: "3px", background: "linear-gradient(90deg, #C8FF00 0%, rgba(200,255,0,0.15) 100%)" }} />
        <div style={{ padding: "32px" }}>
          {estado === "loading" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "240px", gap: "16px" }}>
              <div style={{ position: "relative", width: "48px", height: "48px" }}>
                <div className="anim-spin" style={{
                  width: "48px", height: "48px", borderRadius: "50%",
                  border: "2px solid rgba(200,255,0,0.15)", borderTopColor: "#C8FF00",
                }} />
              </div>
              <p style={{ color: "#555", fontSize: "14px" }}>El agente está analizando el historial de incidencias...</p>
            </div>
          )}

          {estado === "error" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "240px", gap: "12px" }}>
              <div style={{
                width: "48px", height: "48px", borderRadius: "50%",
                background: "rgba(255,68,68,0.1)", border: "1px solid rgba(255,68,68,0.2)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FF4444" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <p style={{ color: "#666", fontSize: "14px" }}>No se pudo conectar con el backend.</p>
              <button onClick={cargar} style={{ color: "#C8FF00", fontSize: "14px", fontWeight: 700, background: "none", border: "none", cursor: "pointer" }}>
                Reintentar
              </button>
            </div>
          )}

          {estado === "done" && texto && (
            <div>
              <p style={{ fontSize: "11px", fontWeight: 700, color: "#C8FF00", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "20px" }}>
                Agente de Predicción AI — Resultado
              </p>
              <pre style={{ whiteSpace: "pre-wrap", color: "#ccc", fontSize: "14px", lineHeight: "1.75", fontFamily: "inherit", margin: 0 }}>
                {texto}
              </pre>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
