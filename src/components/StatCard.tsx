interface StatCardProps {
  label: string;
  value: number;
  tone?: 'default' | 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

export default function StatCard({ label, value, tone = 'default' }: StatCardProps) {
  return (
    <div className={`stat stat-${tone}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
