interface StatCardProps { stat: string; statColor?: string; title: string; subtitle: string; glowColor?: string; }

export default function StatCard({ stat, statColor = '#27F3A9', title, subtitle, glowColor = 'rgba(39,243,169,0.12)' }: StatCardProps) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(50,25,110,0.28) 0%, rgba(8,6,30,0.7) 100%)',
      backdropFilter: 'blur(40px)',
      WebkitBackdropFilter: 'blur(40px)',
      border: '1px solid rgba(124,58,237,0.22)',
      borderRadius: 12,
      padding: '28px 30px',
      minWidth: 220,
      boxShadow: `0 0 40px ${glowColor}`,
    }}>
      <div style={{ marginBottom: 14 }}>
        <span style={{
          fontFamily: '"Instrument Serif", serif',
          fontStyle: 'italic',
          fontSize: 'clamp(40px, 6vw, 62px)',
          lineHeight: 1,
          letterSpacing: '-0.02em',
          color: statColor,
          display: 'block',
        }}>{stat}</span>
      </div>
      <h3 style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', fontWeight: 500, marginBottom: 6, lineHeight: 1.4 }}>{title}</h3>
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.32)', fontWeight: 300, lineHeight: 1.5 }}>{subtitle}</p>
    </div>
  );
}
