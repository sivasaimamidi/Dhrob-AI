import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = () => {
    // Simple hash comparison — in production, use bcrypt comparison
    const adminHash = import.meta.env.VITE_ADMIN_PASSWORD_HASH;
    if (!adminHash) {
      setError('Admin access is not configured.');
      return;
    }
    // Simple password check (in production, use proper bcrypt)
    if (password === adminHash) {
      setAuthenticated(true);
      setError('');
    } else {
      setError('Invalid password.');
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex items-center justify-center">
        <div className="card p-8 w-full max-w-md">
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white mb-6">Admin Access</h1>
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            placeholder="Enter admin password"
            className="input-base mb-4"
            id="admin-password-input"
          />
          <button onClick={handleLogin} className="btn-primary w-full" id="admin-login-button">
            Login
          </button>
          <Link to="/chat" className="block text-center text-sm text-surface-500 mt-4 hover:text-surface-700 dark:hover:text-surface-300">
            ← Back to Chat
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <header className="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-surface-900 dark:text-white">Admin Dashboard</h1>
          <Link to="/chat" className="btn-ghost text-sm">← Back to Chat</Link>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8 grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Feature Flags</h2>
          <p className="text-sm text-surface-500">Feature flags are managed via environment variables and the Settings page.</p>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Usage Stats</h2>
          <p className="text-sm text-surface-500">Connect Vercel Analytics for detailed usage statistics.</p>
        </div>
        <div className="card p-6 md:col-span-2">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Announcement Banner</h2>
          <p className="text-sm text-surface-500">Create a dismissible banner message for all users.</p>
        </div>
      </main>
    </div>
  );
}
