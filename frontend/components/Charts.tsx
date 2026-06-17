"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

interface Incidencia {
  id: number; producto: string; proveedor: string;
  cantidad: number; urgencia: string; created_at: string;
}

const URGENCIA_COLORS: Record<string, string> = {
  CRÍTICO: "#FF4444", CRITICO: "#FF4444", CRÍTICA: "#FF4444", CRITICA: "#FF4444",
  ALTO:    "#FF8C00", ALTA:    "#FF8C00",
  MEDIO:   "#FFB800", MEDIA:   "#FFB800",
  BAJO:    "#22C55E", BAJA:    "#22C55E",
};

function agruparPorProveedor(data: Incidencia[]) {
  const map: Record<string, number> = {};
  for (const d of data) map[d.proveedor] = (map[d.proveedor] ?? 0) + 1;
  return Object.entries(map).map(([proveedor, total]) => ({ proveedor, total }))
    .sort((a, b) => b.total - a.total).slice(0, 8);
}
function agruparPorUrgencia(data: Incidencia[]) {
  const map: Record<string, number> = {};
  for (const d of data) { const u = d.urgencia.toUpperCase().trim(); map[u] = (map[u] ?? 0) + 1; }
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}
function agruparPorProducto(data: Incidencia[]) {
  const map: Record<string, number> = {};
  for (const d of data) map[d.producto] = (map[d.producto] ?? 0) + d.cantidad;
  return Object.entries(map).map(([producto, unidades]) => ({ producto, unidades }))
    .sort((a, b) => b.unidades - a.unidades).slice(0, 8);
}

const TT_STYLE = {
  backgroundColor: "#1A1A1A",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
  color: "#fff",
  fontSize: "13px",
  boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
};

const TICK_COLOR = "#444";

export default function Charts({ data }: { data: Incidencia[] }) {
  if (!data.length) return null;

  const porProveedor = agruparPorProveedor(data);
  const porUrgencia  = agruparPorUrgencia(data);
  const porProducto  = agruparPorProducto(data);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", marginBottom: "4px" }}>
        Análisis Visual
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))", gap: "16px" }}>
        {/* Incidencias por proveedor */}
        <div className="card" style={{ padding: "24px" }}>
          <p style={{ fontSize: "11px", fontWeight: 700, color: "#444", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "20px" }}>
            Incidencias por Proveedor
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={porProveedor} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="proveedor" tick={{ fill: TICK_COLOR, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: TICK_COLOR, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TT_STYLE} cursor={{ fill: "rgba(200,255,0,0.05)" }} />
              <Bar dataKey="total" fill="#C8FF00" radius={[6,6,0,0]} name="Incidencias" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución por urgencia */}
        <div className="card" style={{ padding: "24px" }}>
          <p style={{ fontSize: "11px", fontWeight: 700, color: "#444", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "20px" }}>
            Distribución por Urgencia
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={porUrgencia} cx="50%" cy="50%" innerRadius={58} outerRadius={88}
                paddingAngle={4} dataKey="value" strokeWidth={0}>
                {porUrgencia.map((entry) => (
                  <Cell key={entry.name} fill={URGENCIA_COLORS[entry.name] ?? "#C8FF00"} />
                ))}
              </Pie>
              <Tooltip contentStyle={TT_STYLE} />
              <Legend iconType="circle" iconSize={8}
                formatter={(v) => <span style={{ color: "#666", fontSize: 12 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Unidades faltantes por producto */}
      <div className="card" style={{ padding: "24px" }}>
        <p style={{ fontSize: "11px", fontWeight: 700, color: "#444", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "20px" }}>
          Unidades Faltantes por Producto (top 8)
        </p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={porProducto} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} layout="vertical">
            <XAxis type="number" tick={{ fill: TICK_COLOR, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <YAxis dataKey="producto" type="category" tick={{ fill: TICK_COLOR, fontSize: 11 }} width={130} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT_STYLE} cursor={{ fill: "rgba(255,140,0,0.05)" }} />
            <Bar dataKey="unidades" fill="#FF8C00" radius={[0,6,6,0]} name="Unidades" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
