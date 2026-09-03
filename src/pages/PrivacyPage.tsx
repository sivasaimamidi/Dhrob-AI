import { Link } from 'react-router-dom';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <header className="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <Link to="/" className="text-sm text-surface-500 hover:text-surface-700 dark:hover:text-surface-300">← Home</Link>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-12 prose dark:prose-invert">
        <h1>Privacy Policy</h1>
        <p><strong>Last updated:</strong> {new Date().toLocaleDateString()}</p>

        <h2>Overview</h2>
        <p>
          Dhrob AI is committed to protecting your privacy. This policy explains what data we collect 
          (spoiler: almost none) and how your information is handled.
        </p>

        <h2>Data Collection</h2>
        <p>
          <strong>We do not collect, transmit, or store any user data on our servers.</strong> All data 
          stays entirely in your browser using localStorage and IndexedDB.
        </p>

        <h2>LLM Processing</h2>
        <p>
          AI chat queries are securely proxied to the Groq API via our backend. Please refer to{' '}
          <a href="https://groq.com/privacy/" target="_blank" rel="noopener noreferrer">
            Groq&apos;s Privacy Policy
          </a>{' '}
          for details on how they handle API requests.
        </p>

        <h2>Voice Data</h2>
        <p>
          Voice audio is processed entirely in your browser using the Web Speech API or Vosk WASM. 
          Audio is never recorded, stored, or transmitted to any server.
        </p>

        <h2>Analytics</h2>
        <p>
          We use Vercel Analytics which collects anonymous, aggregated page view data. 
          No personally identifiable information (PII) is collected.
        </p>

        <h2>GDPR Compliance</h2>
        <p>
          Dhrob AI is GDPR compliant by design — we do not collect personal data. 
          You can clear all locally stored data at any time from the Settings page.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this privacy policy? Open an issue on our GitHub repository.
        </p>
      </main>
    </div>
  );
}
