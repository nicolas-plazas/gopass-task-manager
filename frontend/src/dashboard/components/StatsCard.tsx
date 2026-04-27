interface StatsCardProps {
  value: number | string;
  label: string;
  accentColor?: string;
  icon: React.ReactNode;
}

export function StatsCard({ value, label, accentColor = '#6366f1', icon }: StatsCardProps) {
  return (
    <div className="stats-card" style={{ borderTopColor: accentColor }}>
      <div className="stats-card__icon" aria-hidden="true">
        {icon}
      </div>
      <div className="stats-card__body">
        <span className="stats-card__value">{value}</span>
        <span className="stats-card__label">{label}</span>
      </div>
    </div>
  );
}
