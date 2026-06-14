import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#04040f',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#fff',
      fontFamily: '"Inter", sans-serif',
      textAlign: 'center',
      padding: '0 24px',
    }}>
      <div style={{ maxWidth: 400 }}>
        <div style={{ 
          fontSize: 120, 
          fontWeight: 900, 
          background: 'linear-gradient(to bottom, #27F3A9, #7c3aed)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1,
          marginBottom: 24,
          letterSpacing: '-0.05em'
        }}>
          404
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 300, marginBottom: 12 }}>Lost in Space</h1>
        <p style={{ fontSize: 14, color: 'rgba(155,120,255,0.4)', marginBottom: 32, lineHeight: 1.6 }}>
          The page you're looking for doesn't exist or has been moved to another dimension.
        </p>
        <Link to="/" style={{
          display: 'inline-block',
          padding: '12px 32px',
          background: '#27F3A9',
          color: '#000',
          borderRadius: 12,
          fontSize: 14,
          fontWeight: 600,
          textDecoration: 'none',
          boxShadow: '0 0 30px rgba(39,243,169,0.3)',
          transition: 'all 0.2s'
        }} id="not-found-home-button">
          Return Home
        </Link>
      </div>
    </div>
  );
}
