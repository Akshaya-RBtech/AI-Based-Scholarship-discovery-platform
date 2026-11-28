import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Sparkles, Search, FileCheck,
  Bell, Settings, User, LogOut, Menu, X, GraduationCap
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'recommendations', path: '/recommendations', icon: Sparkles, label: 'Recommendations' },
  { id: 'search', path: '/search', icon: Search, label: 'Search' },
  { id: 'applications', path: '/applications', icon: FileCheck, label: 'My Applications' },
  { id: 'notifications', path: '/notifications', icon: Bell, label: 'Notifications' },
];

const BOTTOM_NAV = [
  { id: 'dashboard', path: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { id: 'recommendations', path: '/recommendations', icon: Sparkles, label: 'For You' },
  { id: 'search', path: '/search', icon: Search, label: 'Search' },
  { id: 'applications', path: '/applications', icon: FileCheck, label: 'Applied' },
  { id: 'notifications', path: '/notifications', icon: Bell, label: 'Alerts' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNav = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  // Count upcoming deadlines for badge
  const notifCount = 3; // Would compute from real data

  return (
    <div className="app-layout">
      {/* Sidebar overlay for mobile */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <span className="sidebar-logo-text">ScholarSense</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', padding: '8px 14px 12px', marginTop: 4 }}>
            Main Menu
          </div>

          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => handleNav(item.path)}
            >
              <item.icon size={18} />
              {item.label}
              {item.id === 'notifications' && notifCount > 0 && (
                <span className="nav-badge">{notifCount}</span>
              )}
            </button>
          ))}

          <div style={{ height: 1, background: 'var(--border)', margin: '12px 0' }} />
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', padding: '4px 14px 8px' }}>
            Account
          </div>

          <button
            className={`nav-item ${isActive('/profile') ? 'active' : ''}`}
            onClick={() => handleNav('/profile')}
          >
            <User size={18} />
            My Profile
          </button>
          <button
            className={`nav-item ${isActive('/settings') ? 'active' : ''}`}
            onClick={() => handleNav('/settings')}
          >
            <Settings size={18} />
            Settings
          </button>
        </nav>

        {/* User info */}
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name || 'Student'}</div>
            <div className="sidebar-user-role">
              {user?.educationLevel === 'school' ? '🏫 School Student' : '🎓 College Student'}
            </div>
          </div>
          <button
            onClick={logout}
            title="Logout"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: 8, padding: 8, cursor: 'pointer', color: 'var(--text-muted)', transition: 'all 0.2s' }}
            onMouseOver={e => e.currentTarget.style.color = '#ef4444'}
            onMouseOut={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        {/* Mobile topbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}
          className="mobile-topbar">
          <button
            className="hamburger"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <span />
            <span />
            <span style={{ width: sidebarOpen ? '60%' : '100%' }} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'Outfit', fontWeight: 800, fontSize: 18 }}>
            <span>🎓</span>
            <span className="gradient-text">ScholarSense</span>
          </div>
          <button
            onClick={() => handleNav('/profile')}
            style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #6C3CE1, #ec4899)', border: 'none', color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
          >
            {initials}
          </button>
        </div>

        {/* Page content */}
        <Outlet />
      </main>

      {/* Mobile bottom navigation */}
      <nav className="mobile-nav">
        <div className="mobile-nav-inner">
          {BOTTOM_NAV.map(item => (
            <button
              key={item.id}
              className={`mobile-nav-btn ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <item.icon />
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
