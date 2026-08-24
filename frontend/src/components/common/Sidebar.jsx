import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ onOpenPostComposer }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  const navItems = [
    { label: 'Home Feed', path: '/', icon: 'dynamic_feed' },
    { label: 'Explore & Discover', path: '/explore', icon: 'explore' },
    { label: 'Communities', path: '/communities', icon: 'groups' },
    { label: 'Notifications', path: '/notifications', icon: 'notifications' },
    { label: 'Direct Messages', path: '/messages', icon: 'chat' },
    { label: 'Saved Bookmarks', path: '/saved', icon: 'bookmarks', authRequired: true },
    { label: 'Platform Settings', path: '/settings', icon: 'settings', authRequired: true },
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <aside className="w-64 shrink-0 hidden lg:block sticky top-20 h-[calc(100vh-5.5rem)] overflow-y-auto custom-scrollbar pr-2">
      <div className="space-y-6">
        
        {/* Navigation list matching Stitch styling */}
        <div className="space-y-1 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-3 shadow-sm">
          {navItems.map((item) => {
            if (item.authRequired && !isAuthenticated) return null;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl font-label-md text-body-md transition-all duration-200 ${
                  active
                    ? 'bg-primary text-on-primary font-semibold shadow-sm shadow-primary/30'
                    : 'text-on-surface hover:bg-surface-container-low hover:text-primary'
                }`}
              >
                <span className={`material-symbols-outlined text-xl ${active ? 'text-on-primary' : 'text-outline'}`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Quick Post Button */}
        {isAuthenticated && (
          <button
            onClick={onOpenPostComposer}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary-container text-on-primary py-3 rounded-2xl font-label-md text-label-md font-semibold hover:opacity-95 transition-opacity shadow-md shadow-primary/20"
          >
            <span className="material-symbols-outlined text-lg">edit</span>
            <span>Create New Thread</span>
          </button>
        )}

        {/* User Mini Profile Card */}
        {isAuthenticated && currentUser && (
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <img
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt={currentUser.display_name}
                className="w-11 h-11 rounded-full object-cover border border-outline-variant/30"
              />
              <div className="flex-1 min-w-0">
                <p className="text-body-md font-semibold text-on-surface truncate">{currentUser.display_name}</p>
                <p className="text-xs text-outline truncate">@{currentUser.username}</p>
              </div>
            </div>
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-outline-variant/20 text-xs text-on-surface-variant">
              <div>
                <span className="font-semibold text-on-surface">{currentUser.followers_count}</span> Followers
              </div>
              <div>
                <span className="font-semibold text-on-surface">{currentUser.following_count}</span> Following
              </div>
            </div>
          </div>
        )}

        {/* Platform Info & Footer links */}
        <div className="px-3 text-xs text-outline space-y-2">
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <Link to="/about" className="hover:underline">About</Link>
            <Link to="/terms" className="hover:underline">Terms</Link>
            <Link to="/privacy" className="hover:underline">Privacy</Link>
            <Link to="/guidelines" className="hover:underline">Rules</Link>
          </div>
          <p>© 2026 RECTO Platform. Community-first.</p>
        </div>

      </div>
    </aside>
  );
};
