interface Props {
  title: string;
  value: number | string;
  icon: string;
  color: string;
}

const iconColors: Record<string, { dot: string; glow: string }> = {
  "📋": { dot: "#888888", glow: "rgba(136,136,136,0.3)" },
  "🚨": { dot: "#FF4444", glow: "rgba(255,68,68,0.3)" },
  "📅": { dot: "#C8FF00", glow: "rgba(200,255,0,0.3)" },
  "🏭": { dot: "#FF8C00", glow: "rgba(255,140,0,0.3)" },
};

export default function StatsCard({ title, value, icon, color: _color }: Props) {
  const style = iconColors[icon] ?? iconColors["📋"];

  return (
    <div
      className="card anim-up"
      style={{ padding: "28px 24px", display: "flex", flexDirection: "column", gap: "16px" }}
    >
      {/* Dot indicator */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{
          width: "8px", height: "8px", borderRadius: "50%",
          backgroundColor: style.dot,
          boxShadow: `0 0 8px ${style.glow}`,
          flexShrink: 0,
        }} />
        <span className="stat-label">{title}</span>
      </div>

      {/* Big number */}
      <div className="stat-num">{value}</div>
    </div>
  );
}
