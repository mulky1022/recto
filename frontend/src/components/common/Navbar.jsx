import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotification } from '../../context/NotificationContext';
import { searchService } from '../../services/searchService';

export const Navbar = ({ onOpenPostComposer }) => {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { unreadCount } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await searchService.search(searchQuery);
        setSearchResults(data);
        setShowSearchDropdown(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSearchDropdown(false);
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="bg-surface-container-lowest border-b border-outline-variant/30 fixed top-0 left-0 w-full z-50 h-16 transition-colors duration-200">
      <div className="max-w-[1400px] mx-auto h-full flex items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand / Logo matching Stitch design */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-sm shadow-primary/20 group-hover:scale-105 transition-transform duration-200">
              <span className="font-bold text-lg tracking-wider font-sans">R</span>
            </div>
            <span className="text-2xl font-black tracking-tight text-primary font-headline-lg">
              RECTO
            </span>
          </Link>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-lg mx-4 lg:mx-8 hidden md:block" ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-xl pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchResults && setShowSearchDropdown(true)}
              placeholder="Search communities, posts, people..."
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-full py-2 pl-10 pr-10 text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}

            {/* Live Search Results Dropdown */}
            {showSearchDropdown && searchResults && (
              <div className="absolute top-full left-0 w-full mt-2 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl shadow-xl overflow-hidden z-50 max-h-[420px] overflow-y-auto custom-scrollbar">
                {/* Communities Results */}
                {searchResults.communities.length > 0 && (
                  <div className="p-3 border-b border-outline-variant/20">
                    <p className="text-xs font-semibold text-outline uppercase tracking-wider px-2 mb-2">Communities</p>
                    {searchResults.communities.slice(0, 3).map((c) => (
                      <Link
                        key={c.id}
                        to={`/c/${c.slug}`}
                        onClick={() => setShowSearchDropdown(false)}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-container-low transition-colors"
                      >
                        <img src={c.icon} alt={c.name} className="w-7 h-7 rounded-full object-cover border border-outline-variant/30" />
                        <div>
                          <p className="text-body-md font-semibold text-on-surface">r/{c.name}</p>
                          <p className="text-xs text-on-surface-variant">{c.member_count.toLocaleString()} members</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Users Results */}
                {searchResults.users.length > 0 && (
                  <div className="p-3 border-b border-outline-variant/20">
                    <p className="text-xs font-semibold text-outline uppercase tracking-wider px-2 mb-2">People</p>
                    {searchResults.users.slice(0, 3).map((u) => (
                      <Link
                        key={u.id}
                        to={`/u/${u.username}`}
                        onClick={() => setShowSearchDropdown(false)}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-container-low transition-colors"
                      >
                        <img src={u.avatar} alt={u.username} className="w-7 h-7 rounded-full object-cover border border-outline-variant/30" />
                        <div>
                          <p className="text-body-md font-semibold text-on-surface">{u.display_name}</p>
                          <p className="text-xs text-outline">@{u.username}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Posts Results */}
                {searchResults.posts.length > 0 && (
                  <div className="p-3">
                    <p className="text-xs font-semibold text-outline uppercase tracking-wider px-2 mb-2">Posts</p>
                    {searchResults.posts.slice(0, 3).map((p) => (
                      <Link
                        key={p.id}
                        to={`/p/${p.id}`}
                        onClick={() => setShowSearchDropdown(false)}
                        className="block p-2 rounded-xl hover:bg-surface-container-low transition-colors"
                      >
                        <p className="text-body-md font-medium text-on-surface line-clamp-1">{p.title}</p>
                        <p className="text-xs text-outline line-clamp-1">{p.content}</p>
                      </Link>
                    ))}
                  </div>
                )}

                {searchResults.communities.length === 0 && searchResults.users.length === 0 && searchResults.posts.length === 0 && (
                  <div className="p-6 text-center text-outline text-body-md">
                    No results found for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        {/* Center Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-7">
          <Link
            to="/"
            className={`font-label-md text-label-md transition-all duration-200 pb-1 ${
              isActive('/')
                ? 'text-primary font-semibold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Home
          </Link>
          <Link
            to="/explore"
            className={`font-label-md text-label-md transition-all duration-200 pb-1 ${
              isActive('/explore')
                ? 'text-primary font-semibold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Explore
          </Link>
          <Link
            to="/communities"
            className={`font-label-md text-label-md transition-all duration-200 pb-1 ${
              isActive('/communities')
                ? 'text-primary font-semibold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Communities
          </Link>
          <Link
            to="/notifications"
            className={`relative font-label-md text-label-md transition-all duration-200 pb-1 ${
              isActive('/notifications')
                ? 'text-primary font-semibold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Notifications
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-3.5 bg-error text-on-error text-[10px] font-bold px-1.5 py-0.2 rounded-full min-w-4 text-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
          <Link
            to="/messages"
            className={`font-label-md text-label-md transition-all duration-200 pb-1 ${
              isActive('/messages')
                ? 'text-primary font-semibold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Messages
          </Link>
        </div>

        {/* Right Actions & User Menu */}
        <div className="flex items-center gap-3.5">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-xl">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {isAuthenticated ? (
            <>
              {/* Create Post Button */}
              <button
                onClick={onOpenPostComposer}
                className="hidden sm:flex items-center gap-2 bg-primary-container text-on-primary px-4 py-2 rounded-full font-label-md text-label-md hover:bg-primary transition-all duration-200 shadow-sm shadow-primary/20 hover:shadow-md"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                <span>Create Post</span>
              </button>

              {/* User Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserDropdown((prev) => !prev)}
                  className="flex items-center gap-2 p-0.5 rounded-full border-2 border-transparent hover:border-primary transition-all"
                >
                  <img
                    src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={currentUser?.display_name || 'Profile'}
                    className="w-9 h-9 rounded-full object-cover border border-outline-variant/40"
                  />
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2.5 w-60 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl shadow-xl py-2 z-50 animate-fade-in">
                    <div className="px-4 py-3 border-b border-outline-variant/20">
                      <p className="text-body-md font-semibold text-on-surface line-clamp-1">{currentUser?.display_name}</p>
                      <p className="text-xs text-outline line-clamp-1">@{currentUser?.username}</p>
                    </div>

                    <Link
                      to={`/u/${currentUser?.username}`}
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-body-md text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg text-outline">person</span>
                      My Profile
                    </Link>

                    <Link
                      to="/saved"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-body-md text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg text-outline">bookmark</span>
                      Saved Posts
                    </Link>

                    <Link
                      to="/settings"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-body-md text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg text-outline">settings</span>
                      Settings
                    </Link>

                    <div className="border-t border-outline-variant/20 my-1"></div>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-body-md text-error hover:bg-error-container/20 transition-colors text-left"
                    >
                      <span className="material-symbols-outlined text-lg text-error">logout</span>
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-4 py-2 text-primary font-label-md text-label-md hover:bg-primary/5 rounded-full transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="bg-primary text-on-primary px-4 py-2 rounded-full font-label-md text-label-md hover:bg-primary-container transition-colors shadow-sm shadow-primary/20"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
