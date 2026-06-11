import ChatWindow from "@/components/ChatWindow";

export default function ChatPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Chat Operativo</h1>
        <p className="text-gray-400 text-sm mt-1">
          El Supervisor coordina 4 agentes: Auditoría, Inventario, Compras y Reportes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {[
          { icon: "🔍", nombre: "Auditoría", desc: "Clasifica nivel de alerta" },
          { icon: "🗄️", nombre: "Inventario", desc: "Registra en Supabase" },
          { icon: "📧", nombre: "Compras", desc: "Redacta correo al proveedor" },
          { icon: "📊", nombre: "Reportes", desc: "Consulta incidencias" },
        ].map((a) => (
          <div key={a.nombre} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex gap-3 items-center">
            <span className="text-2xl">{a.icon}</span>
            <div>
              <p className="text-sm font-semibold text-white">{a.nombre}</p>
              <p className="text-xs text-gray-500">{a.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <ChatWindow />
    </div>
  );
}
