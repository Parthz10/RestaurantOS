interface MetricCardProps {
  title: string;
  value: string;
  note?: string;
}

export function MetricCard({ title, value, note }: MetricCardProps) {
  return (
    <div className="kpi-card">
      <div className="kpi-title">{title}</div>
      <div className="kpi-value">{value}</div>
      {note ? <div className="kpi-note">{note}</div> : null}
    </div>
  );
}
