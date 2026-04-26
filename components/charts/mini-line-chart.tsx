interface MiniLineChartPoint {
  label: string;
  value: number;
}

interface MiniLineChartProps {
  data: MiniLineChartPoint[];
  color?: string;
}

export function MiniLineChart({ data, color = "#0f6077" }: MiniLineChartProps) {
  if (data.length === 0) {
    return <div className="chart-box">No chart data available.</div>;
  }

  const maxValue = Math.max(...data.map((point) => point.value), 1);
  const width = 100;
  const height = 56;

  const points = data
    .map((point, index) => {
      const x = (index / Math.max(1, data.length - 1)) * width;
      const y = height - (point.value / maxValue) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="chart-box">
      <svg className="line-chart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points}
        />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "#64748b" }}>
        {data.map((point) => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}
