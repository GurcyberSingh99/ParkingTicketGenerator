import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Navbar() {
  const { isAuth, logout } = useAuth();
  const location = useLocation();
  const [hovered, setHovered] = useState(null);

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Book Slot', icon: '' },
    { path: '/map', label: 'Live Map', icon: '' },
    ...(isAuth
      ? [
        { path: '/scanner', label: 'Scanner', icon: '' },
        { path: '/admin', label: 'Dashboard', icon: '📊' },
      ]
      : [{ path: '/login', label: 'Admin', icon: '🔐' }]),
  ];

  return (
    <div className="sticky top-0 z-50 flex justify-center px-4 pt-4 pb-2">
      <nav
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))',
          backdropFilter: 'blur(20px) saturate(150%)',
          WebkitBackdropFilter: 'blur(20px) saturate(150%)',
          boxShadow:
            'inset 0 0.5px 0 rgba(255,255,255,0.08), 0 4px 20px rgba(0,0,0,0.2)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}
        className="flex items-center gap-2 px-3 py-2 rounded-2xl max-w-fit"
      >
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 mr-1 group"
          style={{ textDecoration: 'none' }}
        >
          <span
            className="text-xl transition-transform duration-300 group-hover:scale-110"
            style={{
              filter: 'drop-shadow(0 0 6px rgba(99,102,241,0.5))',
            }}
          >
            🅿️
          </span>
          <span
            className="text-sm font-bold tracking-wide"
            style={{
              background: 'linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.7) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            SmartPark
          </span>
        </Link>

        {/* Divider */}
        <div
          className="w-px h-6 mx-1"
          style={{
            background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.15), transparent)',
          }}
        />

        {/* Nav links */}
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onMouseEnter={() => setHovered(item.path)}
            onMouseLeave={() => setHovered(null)}
            className="relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300"
            style={{
              background: isActive(item.path)
                ? 'linear-gradient(135deg, rgba(99,102,241,0.35), rgba(99,102,241,0.15))'
                : hovered === item.path
                  ? 'rgba(255,255,255,0.08)'
                  : 'transparent',
              color: isActive(item.path) ? '#fff' : 'rgba(255,255,255,0.55)',
              boxShadow: isActive(item.path)
                ? 'inset 0 0.5px 0 rgba(255,255,255,0.2), 0 2px 8px rgba(99,102,241,0.25)'
                : 'none',
              border: isActive(item.path) ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
              textDecoration: 'none',
              transform: hovered === item.path && !isActive(item.path) ? 'translateY(-1px)' : 'none',
            }}
          >
            <span className="text-xs">{item.icon}</span>
            <span>{item.label}</span>
            {isActive(item.path) && (
              <span
                className="absolute -bottom-px left-1/2 -translate-x-1/2 w-3/5 h-px"
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.8), transparent)',
                }}
              />
            )}
          </Link>
        ))}

        {/* Logout */}
        {isAuth && (
          <>
            <div
              className="w-px h-6 mx-1"
              style={{
                background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.15), transparent)',
              }}
            />
            <button
              onClick={logout}
              onMouseEnter={() => setHovered('logout')}
              onMouseLeave={() => setHovered(null)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer"
              style={{
                background: hovered === 'logout' ? 'rgba(239,68,68,0.15)' : 'transparent',
                color: hovered === 'logout' ? '#f87171' : 'rgba(248,113,113,0.7)',
                border: '1px solid',
                borderColor: hovered === 'logout' ? 'rgba(239,68,68,0.3)' : 'transparent',
              }}
            >
              <span className="text-xs"></span>
              <span>Logout</span>
            </button>
          </>
        )}
      </nav>
    </div>
  );
}
