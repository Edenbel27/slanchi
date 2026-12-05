import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import './PageLayout.css';

export default function PageLayout({ sidebar, children, className = '' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useLang();

  return (
    <>
      {sidebar && (
        <>
          <button
            type="button"
            className="page-sidebar-toggle"
            aria-label={sidebarOpen ? t('closePageMenu') : t('openPageMenu')}
            aria-expanded={sidebarOpen}
            aria-controls="page-sidebar-drawer"
            onClick={() => setSidebarOpen(open => !open)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <button
            type="button"
            className={`page-sidebar-backdrop ${sidebarOpen ? 'visible' : ''}`}
            aria-label={t('closePageMenu')}
            aria-hidden={!sidebarOpen}
            tabIndex={sidebarOpen ? 0 : -1}
            onClick={() => setSidebarOpen(false)}
          />
          <div
            id="page-sidebar-drawer"
            className={`page-sidebar-drawer ${sidebarOpen ? 'open' : ''}`}
            aria-hidden={!sidebarOpen}
            onClick={() => setSidebarOpen(false)}
          >
            {sidebar}
          </div>
        </>
      )}
      <div className={`page-layout ${className}`.trim()}>
        <main className="page-main">
          <div className="page-content">
            {children}
          </div>
        </main>
      </div>
    </>
  );
}
