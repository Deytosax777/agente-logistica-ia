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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Operativo</h1>
        <p className="text-gray-400 text-sm mt-1">Resumen en tiempo real de incidencias logísticas.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Incidencias" value={stats.total} icon="📋" color="border-gray-700" />
        <StatsCard title="Críticas" value={stats.criticas} icon="🚨" color="border-red-500/40" />
        <StatsCard title="Esta Semana" value={stats.esta_semana} icon="📅" color="border-indigo-500/40" />
        <StatsCard title="Proveedores Afectados" value={stats.proveedores_afectados} icon="🏭" color="border-yellow-500/40" />
      </div>

      <Charts data={incidencias} />

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Incidencias Recientes</h2>
          <ExportButton />
        </div>
        <IncidenciasTable data={incidencias} />
      </div>
    </div>
  );
}
