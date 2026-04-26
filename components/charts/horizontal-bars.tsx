interface HorizontalBar {
  label: string;
  value: number;
}

interface HorizontalBarsProps {
  data: HorizontalBar[];
}

export function HorizontalBars({ data }: HorizontalBarsProps) {
  if (data.length === 0) {
    return <div className="chart-box">No chart data available.</div>;
  }

  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="chart-box">
      {data.map((item) => (
        <div key={item.label} className="hbar-row">
          <span style={{ fontSize: "0.8rem", color: "#334155" }}>{item.label}</span>
          <div className="hbar-track">
            <div className="hbar-fill" style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
          <span style={{ fontSize: "0.78rem", color: "#475569", textAlign: "right" }}>{item.value}</span>
        </div>
      ))}
    </div>
  );
}
