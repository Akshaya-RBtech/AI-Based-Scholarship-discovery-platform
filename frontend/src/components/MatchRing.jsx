export default function MatchRing({ score, size = 64 }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const color = score >= 90 ? '#10b981'
    : score >= 75 ? '#6C3CE1'
    : score >= 60 ? '#f59e0b'
    : '#ef4444';

  const label = score >= 90 ? 'Excellent'
    : score >= 75 ? 'Great'
    : score >= 60 ? 'Good'
    : 'Fair';

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={6} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth={6}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: size > 56 ? 13 : 11, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{score}%</div>
        <div style={{ fontSize: size > 56 ? 8 : 7, color: color, fontWeight: 600, marginTop: 1 }}>{label}</div>
      </div>
    </div>
  );
}
