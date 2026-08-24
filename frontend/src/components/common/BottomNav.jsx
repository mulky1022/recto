import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export const BottomNav = ({ onOpenPostComposer }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const { unreadCount } = useNotification();
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="lg:hidden fixed bottom-0 left-0 w-full bg-surface-container-lowest border-t border-outline-variant/30 z-50 px-4 py-2 flex items-center justify-around">
      <Link
        to="/"
        className={`flex flex-col items-center gap-0.5 p-1 text-xs ${
          isActive('/') ? 'text-primary font-bold' : 'text-on-surface-variant'
        }`}
      >
        <span className="material-symbols-outlined text-2xl">home</span>
        <span>Home</span>
      </Link>

      <Link
        to="/explore"
        className={`flex flex-col items-center gap-0.5 p-1 text-xs ${
          isActive('/explore') ? 'text-primary font-bold' : 'text-on-surface-variant'
        }`}
      >
        <span className="material-symbols-outlined text-2xl">explore</span>
        <span>Explore</span>
      </Link>

      {/* Floating Action Button */}
      <button
        onClick={onOpenPostComposer}
        className="w-12 h-12 -mt-5 rounded-full bg-gradient-to-tr from-primary to-secondary text-on-primary flex items-center justify-center shadow-lg shadow-primary/30 active:scale-95 transition-transform"
      >
        <span className="material-symbols-outlined text-2xl">add</span>
      </button>

      <Link
        to="/notifications"
        className={`relative flex flex-col items-center gap-0.5 p-1 text-xs ${
          isActive('/notifications') ? 'text-primary font-bold' : 'text-on-surface-variant'
        }`}
      >
        <span className="material-symbols-outlined text-2xl">notifications</span>
        {unreadCount > 0 && (
          <span className="absolute top-0 right-2 w-2 h-2 bg-error rounded-full"></span>
        )}
        <span>Alerts</span>
      </Link>

      {isAuthenticated ? (
        <Link
          to={`/u/${currentUser?.username}`}
          className={`flex flex-col items-center gap-0.5 p-1 text-xs ${
            location.pathname.startsWith('/u/') ? 'text-primary font-bold' : 'text-on-surface-variant'
          }`}
        >
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
            alt="Profile"
            className="w-6 h-6 rounded-full object-cover border border-outline-variant/40"
          />
          <span>Profile</span>
        </Link>
      ) : (
        <Link
          to="/login"
          className="flex flex-col items-center gap-0.5 p-1 text-xs text-primary font-bold"
        >
          <span className="material-symbols-outlined text-2xl">login</span>
          <span>Log In</span>
        </Link>
      )}
    </div>
  );
};
