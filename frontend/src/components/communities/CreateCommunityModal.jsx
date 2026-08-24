import React, { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { communityService } from '../../services/communityService';

export const CreateCommunityModal = ({ isOpen, onClose, onCommunityCreated }) => {
  const { showToast } = useNotification();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Technology');
  const [icon, setIcon] = useState('');
  const [banner, setBanner] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      setError('Name and description are required');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const newComm = await communityService.createCommunity({
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        category,
        icon: icon.trim() || undefined,
        banner: banner.trim() || undefined,
      });
      showToast(`r/${newComm.name} community created!`, 'success');
      if (onCommunityCreated) onCommunityCreated(newComm);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create community');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl relative my-8">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-outline hover:text-on-surface p-1 rounded-full hover:bg-surface-container-low transition-colors"
        >
          <span className="material-symbols-outlined text-2xl">close</span>
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-secondary-fixed text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">groups</span>
          </div>
          <div>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              Create a Community
            </h2>
            <p className="text-body-md text-on-surface-variant">
              Build a dedicated space for your niche or interest
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error-container text-on-error-container text-body-md rounded-xl flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
              Community Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={handleNameChange}
              placeholder="e.g. Next.js Developers"
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-2.5 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <p className="text-xs text-outline mt-1">URL slug: /c/{slug || 'community-name'}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-2.5 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="Technology">Technology</option>
              <option value="Design">Design</option>
              <option value="AI">AI & Machine Learning</option>
              <option value="Startups">Startups & Business</option>
              <option value="Engineering">Engineering</option>
              <option value="General">General</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the purpose of this community and what members should discuss..."
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl p-3.5 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Icon Image URL
              </label>
              <input
                type="url"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="https://..."
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2 text-body-md text-on-surface outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Banner Image URL
              </label>
              <input
                type="url"
                value={banner}
                onChange={(e) => setBanner(e.target.value)}
                placeholder="https://..."
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2 text-body-md text-on-surface outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/20">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full border border-outline-variant text-on-surface font-label-md text-label-md hover:bg-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary text-on-primary px-6 py-2 rounded-full font-label-md text-label-md font-semibold hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm"
            >
              {submitting ? 'Creating...' : 'Create Community'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
