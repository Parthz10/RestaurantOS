interface SimpleBarPoint {
  label: string;
  value: number;
}

interface SimpleBarChartProps {
  data: SimpleBarPoint[];
}

export function SimpleBarChart({ data }: SimpleBarChartProps) {
  if (data.length === 0) {
    return <div className="chart-box">No chart data available.</div>;
  }

  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="chart-box">
      <div className="bar-chart">
        {data.map((item) => {
          const percent = (item.value / max) * 100;
          return (
            <div key={item.label} className="bar-item">
              <div style={{ fontSize: "0.72rem", color: "#5f6b84" }}>{item.value}</div>
              <div className="bar" style={{ height: `${Math.max(6, percent)}%` }} />
              <div style={{ fontSize: "0.72rem", color: "#4f5d79" }}>{item.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
