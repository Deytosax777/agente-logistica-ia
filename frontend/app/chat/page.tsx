import ChatWindow from "@/components/ChatWindow";

const AGENTES = [
  { dot: "#A78BFA", nombre: "Auditoría",  desc: "Clasifica nivel de alerta" },
  { dot: "#22D3EE", nombre: "Inventario", desc: "Registra en Supabase" },
  { dot: "#4ADE80", nombre: "Compras",    desc: "Redacta correo al proveedor" },
  { dot: "#FBBF24", nombre: "Reportes",   desc: "Consulta incidencias" },
];

export default function ChatPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>

      {/* Header */}
      <div className="anim-up">
        <div className="pill-lime" style={{ marginBottom: "16px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#C8FF00", display: "inline-block" }} />
          Interfaz Conversacional
        </div>
        <h1 className="page-title">Chat Operativo</h1>
        <p className="page-sub">El Supervisor coordina 4 agentes: Auditoría, Inventario, Compras y Reportes.</p>
      </div>

      {/* Agents */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: "12px" }}>
        {AGENTES.map((a, i) => (
          <div
            key={a.nombre}
            className={`card anim-up d${i + 1}`}
            style={{ padding: "20px", display: "flex", alignItems: "center", gap: "14px" }}
          >
            <div style={{
              width: "10px", height: "10px", borderRadius: "50%",
              background: a.dot, flexShrink: 0,
              boxShadow: `0 0 10px ${a.dot}80`,
            }} />
            <div>
              <p style={{ fontWeight: 800, fontSize: "15px", color: "#fff" }}>{a.nombre}</p>
              <p style={{ fontSize: "12px", color: "#555", marginTop: "2px" }}>{a.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chat */}
      <div className="anim-up d5">
        <ChatWindow />
      </div>

    </div>
  );
}
