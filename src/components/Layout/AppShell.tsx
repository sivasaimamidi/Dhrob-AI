import { useState, useCallback } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ChatContainer from '../Chat/ChatContainer';

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <div style={{ height: '100dvh', display: 'flex', overflow: 'hidden', background: '#04040f', position: 'relative' }}>
      {/* Violet ambient blob top-right */}
      <div style={{ position: 'absolute', top: 0, right: 0, width: 300, height: 300, background: 'radial-gradient(rgba(124,58,237,0.1), transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
      {/* Blue ambient blob bottom-left */}
      <div style={{ position: 'absolute', bottom: 0, left: 240, width: 250, height: 250, background: 'radial-gradient(rgba(59,91,219,0.08), transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(4,4,15,0.7)', zIndex: 30, backdropFilter: 'blur(4px)' }}
          className="lg:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-60 transform transition-transform duration-200 ease-in-out lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <Sidebar onClose={closeSidebar} />
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', zIndex: 1 }}>
        <Header onToggleSidebar={toggleSidebar} />
        <ChatContainer />
      </div>
    </div>
  );
}
