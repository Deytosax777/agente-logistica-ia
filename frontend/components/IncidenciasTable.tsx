"use client";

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

export default function IncidenciasTable({ data }: { data: Incidencia[] }) {
  if (!data.length) {
    return <p className="text-gray-500 text-sm text-center py-8">Sin incidencias registradas.</p>;
  }

  return (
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
          {data.map((row) => (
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
                  day: "2-digit", month: "short", year: "numeric"
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
