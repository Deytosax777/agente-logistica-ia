import StatsCard from "@/components/StatsCard";
import IncidenciasTable from "@/components/IncidenciasTable";
import Charts from "@/components/Charts";
import ExportButton from "@/components/ExportButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function getStats() {
  try {
    const res = await fetch(`${API_URL}/api/stats`, { cache: "no-store" });
    return res.json();
  } catch {
    return { total: 0, criticas: 0, esta_semana: 0, proveedores_afectados: 0 };
  }
}

async function getIncidencias() {
  try {
    const res = await fetch(`${API_URL}/api/incidencias`, { cache: "no-store" });
    return res.json();
  } catch {
    return [];
  }
}

export default async function DashboardPage() {
  const [stats, incidencias] = await Promise.all([getStats(), getIncidencias()]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "56px" }}>

      {/* Header */}
      <div className="anim-up">
        <div className="pill-lime" style={{ marginBottom: "16px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#C8FF00", display: "inline-block" }} />
          Panel de Control
        </div>
        <h1 className="page-title">Dashboard Operativo</h1>
        <p className="page-sub">Resumen en tiempo real de incidencias logísticas.</p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: "16px" }}>
        <div className="d1"><StatsCard title="Total Incidencias"     value={stats.total}                 icon="📋" color="" /></div>
        <div className="d2"><StatsCard title="Críticas"              value={stats.criticas}              icon="🚨" color="" /></div>
        <div className="d3"><StatsCard title="Esta Semana"           value={stats.esta_semana}           icon="📅" color="" /></div>
        <div className="d4"><StatsCard title="Proveedores Afectados" value={stats.proveedores_afectados} icon="🏭" color="" /></div>
      </div>

      {/* Charts */}
      <Charts data={incidencias} />

      {/* Table */}
      <div className="anim-up">
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "20px", gap: "16px", flexWrap: "wrap" }}>
          <div>
            <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>
              Incidencias Recientes
            </h2>
            <p style={{ fontSize: "13px", color: "#555", marginTop: "4px" }}>
              Filtra, busca y exporta el historial completo
            </p>
          </div>
          <ExportButton />
        </div>
        <IncidenciasTable data={incidencias} />
      </div>

    </div>
  );
}
