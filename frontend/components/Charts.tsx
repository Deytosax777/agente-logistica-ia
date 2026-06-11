"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

interface Incidencia {
  id: number;
  producto: string;
  proveedor: string;
  cantidad: number;
  urgencia: string;
  created_at: string;
}

const URGENCIA_COLORS: Record<string, string> = {
  CRÍTICO: "#ef4444",
  CRITICO: "#ef4444",
  CRÍTICA: "#ef4444",
  CRITICA: "#ef4444",
  ALTO: "#f97316",
  ALTA: "#f97316",
  MEDIO: "#eab308",
  MEDIA: "#eab308",
  BAJO: "#22c55e",
  BAJA: "#22c55e",
};

const DEFAULT_COLOR = "#6366f1";

function normalizeUrgencia(u: string): string {
  return u.toUpperCase().trim();
}

function agruparPorProveedor(data: Incidencia[]) {
  const map: Record<string, number> = {};
  for (const d of data) {
    map[d.proveedor] = (map[d.proveedor] ?? 0) + 1;
  }
  return Object.entries(map)
    .map(([proveedor, total]) => ({ proveedor, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);
}

function agruparPorUrgencia(data: Incidencia[]) {
  const map: Record<string, number> = {};
  for (const d of data) {
    const u = normalizeUrgencia(d.urgencia);
    map[u] = (map[u] ?? 0) + 1;
  }
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}

function agruparPorProducto(data: Incidencia[]) {
  const map: Record<string, number> = {};
  for (const d of data) {
    map[d.producto] = (map[d.producto] ?? 0) + d.cantidad;
  }
  return Object.entries(map)
    .map(([producto, unidades]) => ({ producto, unidades }))
    .sort((a, b) => b.unidades - a.unidades)
    .slice(0, 8);
}

const tooltipStyle = {
  backgroundColor: "#111827",
  border: "1px solid #1f2937",
  borderRadius: "8px",
  color: "#f3f4f6",
  fontSize: "12px",
};

export default function Charts({ data }: { data: Incidencia[] }) {
  if (!data.length) return null;

  const porProveedor = agruparPorProveedor(data);
  const porUrgencia = agruparPorUrgencia(data);
  const porProducto = agruparPorProducto(data);

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-white">Análisis Visual</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incidencias por proveedor */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-sm font-medium text-gray-300 mb-4">Incidencias por Proveedor</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={porProveedor} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="proveedor" tick={{ fill: "#6b7280", fontSize: 11 }} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#1f2937" }} />
              <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} name="Incidencias" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución por urgencia */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-sm font-medium text-gray-300 mb-4">Distribución por Urgencia</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={porUrgencia}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {porUrgencia.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={URGENCIA_COLORS[entry.name] ?? DEFAULT_COLOR}
                  />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(v) => <span style={{ color: "#9ca3af", fontSize: 12 }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Unidades faltantes por producto */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <p className="text-sm font-medium text-gray-300 mb-4">Unidades Faltantes por Producto (top 8)</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={porProducto} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} layout="vertical">
            <XAxis type="number" tick={{ fill: "#6b7280", fontSize: 11 }} allowDecimals={false} />
            <YAxis dataKey="producto" type="category" tick={{ fill: "#6b7280", fontSize: 11 }} width={120} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#1f2937" }} />
            <Bar dataKey="unidades" fill="#f97316" radius={[0, 4, 4, 0]} name="Unidades" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
