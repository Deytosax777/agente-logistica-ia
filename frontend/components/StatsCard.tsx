interface Props {
  title: string;
  value: number | string;
  icon: string;
  color: string;
}

export default function StatsCard({ title, value, icon, color }: Props) {
  return (
    <div className={`rounded-xl border ${color} bg-gray-900 p-5 flex items-center gap-4`}>
      <span className="text-3xl">{icon}</span>
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wider">{title}</p>
        <p className="text-3xl font-bold text-white mt-0.5">{value}</p>
      </div>
    </div>
  );
}
