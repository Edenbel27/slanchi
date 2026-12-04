import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ChevronDown, LogOut, User, Menu, X, ShieldAlert,
  Home as HomeIcon, BookOpen, CheckSquare, MessageSquare, Users, Shield, LifeBuoy,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: t('home'), icon: <HomeIcon size={16} />, public: true },
    { path: '/learn', label: t('learn'), icon: <BookOpen size={16} />, public: true },
    { path: '/relationship-check', label: t('relationshipCheck'), icon: <CheckSquare size={16} />, public: false },
    { path: '/hervoice', label: t('hervoice'), icon: <MessageSquare size={16} />, public: false },
    { path: '/parent-child', label: t('parentChild'), icon: <Users size={16} />, public: false },
    { path: '/safety-toolkit', label: t('safetyToolkit'), icon: <Shield size={16} />, public: false },
    { path: '/get-help', label: t('getHelp'), icon: <LifeBuoy size={16} />, public: false },
  ];

  function handleNavClick(item) {
    setMobileMenuOpen(false);
    if (!item.public && !isAuthenticated) {
      navigate('/signin', { state: { from: item.path } });
    } else {
      navigate(item.path);
    }
  }

  function handleLogout() {
    logout();
    navigate('/');
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }

  function handleQuickExit() {
    window.location.replace('https://www.google.com/search?q=weather+today');
  }

  const isHome = location.pathname === '/';

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          {/* Slanchi Lotus Brand Logo */}
          <Link to="/" className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
            <span className="logo-lotus" aria-hidden="true">
              <svg width="30" height="26" viewBox="0 0 36 30" fill="none">
                <path d="M18 3C14 9 14 17 18 23C22 17 22 9 18 3Z" fill="url(#lotusGrad1)" />
                <path d="M18 23C11 19 8 12 10 6C15 9 17 16 18 23Z" fill="url(#lotusGrad2)" opacity="0.88" />
                <path d="M18 23C25 19 28 12 26 6C21 9 19 16 18 23Z" fill="url(#lotusGrad2)" opacity="0.88" />
                <path d="M18 24C9 23 4 18 3 12C9 13 14 18 18 24Z" fill="#F472B6" opacity="0.55" />
                <path d="M18 24C27 23 32 18 33 12C27 13 22 18 18 24Z" fill="#F472B6" opacity="0.55" />
                <defs>
                  <linearGradient id="lotusGrad1" x1="18" y1="3" x2="18" y2="23" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#EC4899" />
                    <stop offset="1" stopColor="#7C3AED" />
                  </linearGradient>
                  <linearGradient id="lotusGrad2" x1="10" y1="6" x2="26" y2="23" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#F472B6" />
                    <stop offset="1" stopColor="#A78BFA" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span className="logo-brand">Slanchi</span>
          </Link>

          {/* Desktop Navigation Links (hidden on Home so users use the body button cards) */}
          {!isHome && (
            <div className="navbar-links">
              {navItems.map(item => (
                <button
                  key={item.path}
                  type="button"
                  className={`navbar-link ${isActive(item.path) ? 'active' : ''}`}
                  onClick={() => handleNavClick(item)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {/* Right side — Quick Exit, Language, Auth, Mobile Hamburger */}
          <div className="navbar-right">
            <button
              type="button"
              className="quick-exit-btn"
              onClick={handleQuickExit}
              title={t('quickExitDesc')}
            >
              <ShieldAlert size={14} />
              <span className="quick-exit-label">{t('quickExit')}</span>
            </button>

            <LanguageSwitcher />

            {isAuthenticated ? (
              <div className="user-menu-wrapper">
                <button className="user-menu-trigger" onClick={() => setUserMenuOpen(o => !o)} aria-label="User menu">
                  <div className="user-avatar">
                    {user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'S'}
                  </div>
                  <ChevronDown size={15} />
                </button>
                {userMenuOpen && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-name">{user?.displayName || user?.email}</div>
                    <button className="dropdown-item" onClick={() => { navigate('/profile'); setUserMenuOpen(false); }}>
                      <User size={15} /> {t('profile')}
                    </button>
                    <button className="dropdown-item danger" onClick={handleLogout}>
                      <LogOut size={15} /> {t('signOut')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/signin" className="btn-primary navbar-signin-btn">
                {t('signIn')}
              </Link>
            )}

            {!isHome && (
              <button
                type="button"
                className="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(o => !o)}
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="mobile-drawer">
            <div className="mobile-drawer-links">
              {navItems.map(item => (
                <button
                  key={item.path}
                  type="button"
                  className={`mobile-drawer-link ${isActive(item.path) ? 'active' : ''}`}
                  onClick={() => handleNavClick(item)}
                >
                  <span className="mobile-drawer-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {!item.public && !isAuthenticated && <span className="mobile-lock-pill">🔒</span>}
                </button>
              ))}
            </div>
            <div className="mobile-drawer-footer">
              {isAuthenticated ? (
                <div className="mobile-auth-row">
                  <button className="btn-secondary" style={{ flex: 1 }} onClick={() => { navigate('/profile'); setMobileMenuOpen(false); }}>
                    <User size={15} /> {t('profile')}
                  </button>
                  <button className="btn-ghost" style={{ color: 'var(--error)' }} onClick={handleLogout}>
                    <LogOut size={15} /> {t('signOut')}
                  </button>
                </div>
              ) : (
                <div className="mobile-auth-row">
                  <Link to="/signin" className="btn-primary" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>{t('signIn')}</Link>
                  <Link to="/register" className="btn-secondary" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>{t('createAccount')}</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Sticky Bottom Phone Navigation Bar (shown on inner pages) */}
      {!isHome && (
        <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        {[
          { path: '/', label: t('home'), icon: <HomeIcon size={18} />, public: true },
          { path: '/learn', label: t('learn'), icon: <BookOpen size={18} />, public: true },
          { path: '/relationship-check', label: t('reflectShort'), icon: <CheckSquare size={18} />, public: false },
          { path: '/hervoice', label: t('hervoice'), icon: <MessageSquare size={18} />, public: false },
          { path: '/get-help', label: t('getHelp'), icon: <LifeBuoy size={18} />, public: false },
        ].map(item => (
          <button
            key={item.path}
            type="button"
            className={`mobile-bottom-item ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => handleNavClick(item)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
          ))}
        </nav>
      )}
    </>
  );
}
