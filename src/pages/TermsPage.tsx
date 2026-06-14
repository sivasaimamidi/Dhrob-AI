import { Link } from 'react-router-dom';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <header className="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <Link to="/" className="text-sm text-surface-500 hover:text-surface-700 dark:hover:text-surface-300">← Home</Link>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-12 prose dark:prose-invert">
        <h1>Terms of Service</h1>
        <p><strong>Last updated:</strong> {new Date().toLocaleDateString()}</p>

        <h2>Acceptance of Terms</h2>
        <p>
          By using Dhrob AI, you agree to these terms. If you do not agree, please do not use the service.
        </p>

        <h2>Service Description</h2>
        <p>
          Dhrob AI is a free, browser-based AI chat interface. It is provided &quot;as is&quot; without 
          any warranty of any kind.
        </p>

        <h2>User Responsibilities</h2>
        <p>
          You are solely responsible for the content you send to the AI. Do not submit illegal, 
          harmful, or confidential information.
        </p>

        <h2>Data Ownership</h2>
        <p>
          We do not store, read, or sell your conversations. All data remains in your browser 
          under your control.
        </p>

        <h2>Limitation of Liability</h2>
        <p>
          Dhrob AI is not liable for any damages arising from the use of this service, including 
          but not limited to incorrect AI responses, data loss, or service interruptions.
        </p>

        <h2>Changes to Terms</h2>
        <p>
          We may update these terms at any time. Continued use of the service constitutes acceptance 
          of the updated terms.
        </p>
      </main>
    </div>
  );
}
