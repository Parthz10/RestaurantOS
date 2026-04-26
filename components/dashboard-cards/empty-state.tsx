interface EmptyStateProps {
  title: string;
  note?: string;
}

export function EmptyState({ title, note }: EmptyStateProps) {
  return (
    <div className="card card-padding" style={{ textAlign: "center" }}>
      <h3 style={{ fontSize: "1rem" }}>{title}</h3>
      {note ? <p style={{ marginTop: "0.4rem" }}>{note}</p> : null}
    </div>
  );
}
