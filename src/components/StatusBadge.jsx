const COLORS = { active: "green", pending: "orange", inactive: "gray" };

export function StatusBadge({ status }) {
  return <span style={{ color: COLORS[status] }}>{status}</span>;
}