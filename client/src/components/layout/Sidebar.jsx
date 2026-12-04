import { Link, useLocation } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import './Sidebar.css';

export default function Sidebar({ title, subtitle, links = [], bottomNote, activeKey, onSelect }) {
  const location = useLocation();
  const { t } = useLang();

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-back">
          <Link to="/">← {t('backToHome')}</Link>
        </div>
        <div className="sidebar-title-block">
          <div className="sidebar-title">{title}</div>
          {subtitle && <div className="sidebar-subtitle">{subtitle}</div>}
        </div>
        <nav className="sidebar-nav">
          {links.map((link, idx) => {
            const isActive = activeKey
              ? link.key === activeKey
              : (link.exact ? location.pathname === link.path : location.pathname === link.path && idx === 0);

            if (onSelect && link.key) {
              return (
                <button
                  key={link.key || link.label}
                  type="button"
                  onClick={() => onSelect(link.key)}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                >
                  {link.icon && <span className="sidebar-link-icon">{link.icon}</span>}
                  <span>{link.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={link.path + link.label}
                to={link.path}
                className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
              >
                {link.icon && <span className="sidebar-link-icon">{link.icon}</span>}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
        {bottomNote && (
          <div className="sidebar-bottom-note">
            <div className="bottom-note-heart">💜</div>
            <p>{bottomNote}</p>
          </div>
        )}
      </aside>

      {/* Mobile Horizontal Quick-Subnav Strip */}
      {links.length > 0 && (
        <div className="mobile-subnav" role="navigation" aria-label={title}>
          {links.map((link, idx) => {
            const isActive = activeKey ? link.key === activeKey : idx === 0 && location.pathname === link.path;
            if (onSelect && link.key) {
              return (
                <button
                  key={link.key || link.label}
                  type="button"
                  onClick={() => onSelect(link.key)}
                  className={`mobile-subnav-pill ${isActive ? 'active' : ''}`}
                >
                  {link.icon && <span>{link.icon}</span>}
                  <span>{link.label}</span>
                </button>
              );
            }
            return (
              <Link
                key={link.path + link.label}
                to={link.path}
                className={`mobile-subnav-pill ${location.pathname === link.path ? 'active' : ''}`}
              >
                {link.icon && <span>{link.icon}</span>}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
