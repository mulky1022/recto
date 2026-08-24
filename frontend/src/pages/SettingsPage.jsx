import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotification } from '../context/NotificationContext';
import { authService } from '../services/authService';
import { userService } from '../services/userService';

export const SettingsPage = () => {
  const { currentUser, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useNotification();

  const [activeSection, setActiveSection] = useState('account'); // 'account' | 'appearance' | 'security' | 'notifications'
  
  // Account Form
  const [displayName, setDisplayName] = useState(currentUser?.display_name || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [website, setWebsite] = useState(currentUser?.website || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [savingAccount, setSavingAccount] = useState(false);

  // Security Form
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingSecurity, setSavingSecurity] = useState(false);

  // Notification Toggles
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      const updated = await userService.updateProfile({
        display_name: displayName.trim(),
        bio: bio.trim(),
        website: website.trim(),
        location: location.trim(),
      });
      updateUser(updated);
      showToast('Account details updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update account', 'error');
    } finally {
      setSavingAccount(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    setSavingSecurity(true);
    try {
      await authService.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password changed successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to change password', 'error');
    } finally {
      setSavingSecurity(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[600px]">
      
      {/* Settings Navigation Menu matching Stitch design */}
      <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-outline-variant/30 p-4 sm:p-6 bg-surface-container-low/30">
        <h2 className="font-headline-sm text-xl font-bold text-on-surface mb-4">Settings</h2>
        
        <div className="space-y-1">
          <button
            onClick={() => setActiveSection('account')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-body-md transition-colors text-left ${
              activeSection === 'account' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-xl">person</span>
            <span>Account Profile</span>
          </button>

          <button
            onClick={() => setActiveSection('appearance')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-body-md transition-colors text-left ${
              activeSection === 'appearance' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-xl">palette</span>
            <span>Appearance</span>
          </button>

          <button
            onClick={() => setActiveSection('security')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-body-md transition-colors text-left ${
              activeSection === 'security' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-xl">lock</span>
            <span>Password & Security</span>
          </button>

          <button
            onClick={() => setActiveSection('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-body-md transition-colors text-left ${
              activeSection === 'notifications' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span>Notifications</span>
          </button>
        </div>
      </div>

      {/* Settings Panel Content */}
      <div className="flex-1 p-6 sm:p-8">
        
        {/* Account Profile Section */}
        {activeSection === 'account' && (
          <form onSubmit={handleSaveAccount} className="max-w-xl space-y-5">
            <div>
              <h3 className="font-headline-sm text-xl font-bold text-on-surface mb-1">Public Profile</h3>
              <p className="text-sm text-outline">Manage your public information and identity on RECTO.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Username
              </label>
              <input
                type="text"
                disabled
                value={currentUser?.username || ''}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-2.5 text-body-md text-outline cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Display Name *
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-2.5 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl p-3.5 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                  Website
                </label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2 text-body-md text-on-surface outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, Country"
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2 text-body-md text-on-surface outline-none focus:border-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingAccount}
              className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-semibold text-sm hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm"
            >
              {savingAccount ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        )}

        {/* Appearance Section */}
        {activeSection === 'appearance' && (
          <div className="max-w-xl space-y-6">
            <div>
              <h3 className="font-headline-sm text-xl font-bold text-on-surface mb-1">Theme & Display</h3>
              <p className="text-sm text-outline">Customize how RECTO looks on your device.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`p-5 rounded-2xl border text-left transition-all ${
                  theme === 'light'
                    ? 'border-primary bg-primary-fixed/20 shadow-sm'
                    : 'border-outline-variant/40 bg-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-3xl text-primary mb-2">light_mode</span>
                <p className="font-bold text-on-surface">Light Theme</p>
                <p className="text-xs text-outline mt-1">Crisp surfaces & hyper-indigo accents</p>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`p-5 rounded-2xl border text-left transition-all ${
                  theme === 'dark'
                    ? 'border-primary bg-primary-fixed/20 shadow-sm'
                    : 'border-outline-variant/40 bg-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-3xl text-secondary mb-2">dark_mode</span>
                <p className="font-bold text-on-surface">Dark Theme</p>
                <p className="text-xs text-outline mt-1">Sleek midnight dark for low-light</p>
              </button>
            </div>
          </div>
        )}

        {/* Password & Security Section */}
        {activeSection === 'security' && (
          <form onSubmit={handleSavePassword} className="max-w-xl space-y-5">
            <div>
              <h3 className="font-headline-sm text-xl font-bold text-on-surface mb-1">Security & Authentication</h3>
              <p className="text-sm text-outline">Update your account password regularly to protect your profile.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Current Password *
              </label>
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-2.5 text-body-md text-on-surface outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                New Password *
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-2.5 text-body-md text-on-surface outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-2.5 text-body-md text-on-surface outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={savingSecurity}
              className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-semibold text-sm hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm"
            >
              {savingSecurity ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        {/* Notifications Settings */}
        {activeSection === 'notifications' && (
          <div className="max-w-xl space-y-6">
            <div>
              <h3 className="font-headline-sm text-xl font-bold text-on-surface mb-1">Notification Preferences</h3>
              <p className="text-sm text-outline">Control when and how you receive alerts.</p>
            </div>

            <div className="space-y-4">
              <label className="flex items-center justify-between p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 cursor-pointer">
                <div>
                  <p className="font-bold text-on-surface">In-App Notifications</p>
                  <p className="text-xs text-outline">Receive alerts for likes, replies, and mentions.</p>
                </div>
                <input
                  type="checkbox"
                  checked={pushNotifs}
                  onChange={(e) => setPushNotifs(e.target.checked)}
                  className="w-5 h-5 accent-primary"
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 cursor-pointer">
                <div>
                  <p className="font-bold text-on-surface">Email Digests</p>
                  <p className="text-xs text-outline">Receive weekly roundups of popular community threads.</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotifs}
                  onChange={(e) => setEmailNotifs(e.target.checked)}
                  className="w-5 h-5 accent-primary"
                />
              </label>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
