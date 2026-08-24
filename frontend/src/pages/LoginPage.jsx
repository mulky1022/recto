import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username/email and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(username.trim(), password);
      showToast('Welcome back to RECTO!', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = (demoUsername) => {
    setUsername(demoUsername);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Decorative background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[350px] bg-gradient-to-b from-primary-fixed/40 to-transparent blur-3xl -z-10 pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold text-xl shadow-md shadow-primary/25 group-hover:scale-105 transition-transform">
            R
          </div>
          <span className="text-3xl font-black tracking-tight text-primary font-headline-lg">
            RECTO
          </span>
        </Link>
        <h2 className="font-headline-sm text-2xl sm:text-3xl font-bold text-on-surface">
          Sign in to your account
        </h2>
        <p className="text-body-md text-on-surface-variant mt-2">
          Or{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            create a new account today
          </Link>
        </p>
      </div>

      {/* Login Card matching Stitch recto_login */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-8 shadow-xl">
          
          {error && (
            <div className="mb-5 p-3.5 bg-error-container text-on-error-container text-sm rounded-2xl flex items-center gap-2.5 animate-shake">
              <span className="material-symbols-outlined text-lg">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Username or Email
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="alexrivera or alex@recto.io"
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-outline uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-container text-on-primary py-3.5 rounded-full font-label-md text-label-md font-bold transition-all shadow-md shadow-primary/25 hover:shadow-lg disabled:opacity-50 mt-2"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Test Logins for easy preview */}
          <div className="mt-6 pt-6 border-t border-outline-variant/20">
            <p className="text-xs font-semibold text-outline uppercase tracking-wider text-center mb-3">
              Quick Demo Accounts (Password: password123)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('alexrivera')}
                className="p-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs font-medium text-on-surface text-center transition-colors truncate"
              >
                Alex (Designer)
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('sarahchen')}
                className="p-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs font-medium text-on-surface text-center transition-colors truncate"
              >
                Sarah (AI Lead)
              </button>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
