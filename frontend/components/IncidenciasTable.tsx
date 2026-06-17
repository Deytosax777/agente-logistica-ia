"use client";
import { useState, useMemo } from "react";

interface Incidencia {
  id: number;
  producto: string;
  proveedor: string;
  cantidad: number;
  urgencia: string;
  created_at: string;
}

function urgenciaStyle(urgencia: string): React.CSSProperties {
  const u = urgencia.toUpperCase();
  if (u.includes("CRÍT") || u.includes("CRIT"))
    return { background: "rgba(255,68,68,0.12)", color: "#FF6B6B", border: "1px solid rgba(255,68,68,0.25)" };
  if (u.includes("ALTO") || u.includes("HIGH"))
    return { background: "rgba(255,140,0,0.12)", color: "#FF8C00", border: "1px solid rgba(255,140,0,0.25)" };
  if (u.includes("MEDIO") || u.includes("MED"))
    return { background: "rgba(255,184,0,0.12)", color: "#FFB800", border: "1px solid rgba(255,184,0,0.25)" };
  return { background: "rgba(34,197,94,0.12)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.25)" };
}

const URGENCIAS = ["Todos", "CRÍTICO", "ALTO", "MEDIO", "BAJO"];

export default function IncidenciasTable({ data }: { data: Incidencia[] }) {
  const [search, setSearch]         = useState("");
  const [filtroUrgencia, setFiltro] = useState("Todos");

  const filtrados = useMemo(() => data.filter((row) => {
    const matchSearch =
      search === "" ||
      row.producto.toLowerCase().includes(search.toLowerCase()) ||
      row.proveedor.toLowerCase().includes(search.toLowerCase());
    const matchUrgencia =
      filtroUrgencia === "Todos" ||
      row.urgencia.toUpperCase().includes(filtroUrgencia.replace("CRÍTICO", "CRÍT").replace("CRÍTICO", "CRIT"));
    return matchSearch && matchUrgencia;
  }), [data, search, filtroUrgencia]);

  if (!data.length) {
    return <p style={{ color: "#555", textAlign: "center", padding: "32px 0", fontSize: "14px" }}>Sin incidencias registradas.</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Controls */}
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        {/* Search */}
        <div style={{ flex: 1, minWidth: "240px", position: "relative" }}>
          <svg
            width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="#555" strokeWidth="2"
            style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            className="input-lemon"
            placeholder="Buscar por producto o proveedor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {/* Filters */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {URGENCIAS.map((u) => (
            <button
              key={u}
              onClick={() => setFiltro(u)}
              className={`filter-pill${filtroUrgencia === u ? " on" : ""}`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtrados.length === 0 ? (
        <p style={{ color: "#555", textAlign: "center", padding: "32px 0", fontSize: "14px" }}>Sin resultados.</p>
      ) : (
        <div className="card" style={{ overflow: "hidden", padding: 0 }}>
          <div style={{ overflowX: "auto" }}>
            <table className="lemon-table">
              <thead>
                <tr>
                  {["#", "Producto", "Proveedor", "Cantidad", "Urgencia", "Fecha"].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((row) => (
                  <tr key={row.id}>
                    <td style={{ color: "#444", fontWeight: 500 }}>{row.id}</td>
                    <td style={{ fontWeight: 700, color: "#fff" }}>{row.producto}</td>
                    <td style={{ color: "#888" }}>{row.proveedor}</td>
                    <td style={{ color: "#888", fontVariantNumeric: "tabular-nums" }}>{row.cantidad} uds</td>
                    <td>
                      <span style={{
                        ...urgenciaStyle(row.urgencia),
                        padding: "4px 12px", borderRadius: "999px",
                        fontSize: "11px", fontWeight: 700,
                        letterSpacing: "0.04em", display: "inline-block",
                      }}>
                        {row.urgencia}
                      </span>
                    </td>
                    <td style={{ color: "#555", fontSize: "13px" }}>
                      {new Date(row.created_at).toLocaleDateString("es-PE", {
                        day: "2-digit", month: "short", year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{
            padding: "12px 20px",
            borderTop: "1px solid rgba(255,255,255,0.05)",
            fontSize: "12px", color: "#444", fontWeight: 500,
          }}>
            {filtrados.length} de {data.length} registros
          </div>
        </div>
      )}
    </div>
  );
}
