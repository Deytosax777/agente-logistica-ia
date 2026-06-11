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

const urgenciaBadge = (urgencia: string) => {
  const u = urgencia.toUpperCase();
  if (u.includes("CRÍT") || u.includes("CRIT")) return "bg-red-500/20 text-red-400 border-red-500/30";
  if (u.includes("ALTO") || u.includes("HIGH")) return "bg-orange-500/20 text-orange-400 border-orange-500/30";
  if (u.includes("MEDIO") || u.includes("MED")) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
  return "bg-green-500/20 text-green-400 border-green-500/30";
};

const URGENCIAS = ["Todos", "CRÍTICO", "ALTO", "MEDIO", "BAJO"];

export default function IncidenciasTable({ data }: { data: Incidencia[] }) {
  const [search, setSearch] = useState("");
  const [filtroUrgencia, setFiltroUrgencia] = useState("Todos");

  const filtrados = useMemo(() => {
    return data.filter((row) => {
      const matchSearch =
        search === "" ||
        row.producto.toLowerCase().includes(search.toLowerCase()) ||
        row.proveedor.toLowerCase().includes(search.toLowerCase());
      const matchUrgencia =
        filtroUrgencia === "Todos" ||
        row.urgencia.toUpperCase().includes(filtroUrgencia.replace("CRÍTICO", "CRÍT").replace("CRÍTICO", "CRIT"));
      return matchSearch && matchUrgencia;
    });
  }, [data, search, filtroUrgencia]);

  if (!data.length) {
    return <p className="text-gray-500 text-sm text-center py-8">Sin incidencias registradas.</p>;
  }

  return (
    <div className="space-y-3">
      {/* Controles */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Buscar por producto o proveedor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
        />
        <div className="flex gap-2 flex-wrap">
          {URGENCIAS.map((u) => (
            <button
              key={u}
              onClick={() => setFiltroUrgencia(u)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                filtroUrgencia === u
                  ? "bg-indigo-600 border-indigo-500 text-white"
                  : "bg-gray-800 border-gray-700 text-gray-400 hover:text-white"
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla */}
      {filtrados.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-8">Sin resultados para los filtros aplicados.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800">
          <table className="w-full text-sm">
            <thead className="bg-gray-800/60 text-gray-400 uppercase text-xs tracking-wider">
              <tr>
                {["#", "Producto", "Proveedor", "Cantidad", "Urgencia", "Fecha"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtrados.map((row) => (
                <tr key={row.id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="px-4 py-3 text-gray-500">{row.id}</td>
                  <td className="px-4 py-3 font-medium text-white">{row.producto}</td>
                  <td className="px-4 py-3 text-gray-300">{row.proveedor}</td>
                  <td className="px-4 py-3 text-gray-300">{row.cantidad} uds</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full border text-xs font-medium ${urgenciaBadge(row.urgencia)}`}>
                      {row.urgencia}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {new Date(row.created_at).toLocaleDateString("es-PE", {
                      day: "2-digit", month: "short", year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-2 bg-gray-900 border-t border-gray-800 text-xs text-gray-500">
            {filtrados.length} de {data.length} registros
          </div>
        </div>
      )}
    </div>
  );
}
