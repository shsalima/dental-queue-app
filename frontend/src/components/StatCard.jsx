export default function StatCard({ label, value, accent = 'default', subtitle }) {
  return (
    <div className={`stat-card stat-card-${accent}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {subtitle && <span className="stat-subtitle">{subtitle}</span>}
    </div>
  );
}
