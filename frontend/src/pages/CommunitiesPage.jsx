import React, { useState, useEffect } from 'react';
import { CommunityCard } from '../components/communities/CommunityCard';
import { CreateCommunityModal } from '../components/communities/CreateCommunityModal';
import { communityService } from '../services/communityService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export const CommunitiesPage = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useNotification();

  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const categories = ['All', 'Technology', 'Design', 'AI', 'Startups', 'Engineering', 'General'];

  useEffect(() => {
    const loadCommunities = async () => {
      setLoading(true);
      try {
        const data = await communityService.getCommunities({
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          search: search.trim() || undefined,
        });
        setCommunities(data);
      } catch (err) {
        console.error('Failed to load communities:', err);
      } finally {
        setLoading(false);
      }
    };

    loadCommunities();
  }, [selectedCategory, search]);

  const handleOpenCreateModal = () => {
    if (!isAuthenticated) {
      showToast('Please log in to create a community', 'info');
      return;
    }
    setIsCreateModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner matching Stitch Communities design */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-black text-on-surface mb-2">
            Communities & Hubs
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-xl">
            Explore dedicated topic hubs curated by creators, designers, and engineers. Join spaces to tailor your home feed.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-on-primary px-5 py-3 rounded-full font-label-md text-label-md font-semibold hover:opacity-95 transition-opacity shadow-md shadow-primary/20 shrink-0"
        >
          <span className="material-symbols-outlined text-xl">add_circle</span>
          <span>Create Community</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar w-full sm:w-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest border border-outline-variant/30 text-on-surface hover:border-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hubs..."
            className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-full py-2 pl-9 pr-4 text-xs text-on-surface outline-none focus:border-primary"
          />
        </div>

      </div>

      {/* Communities Grid */}
      {loading ? (
        <div className="text-center py-16 text-outline">
          <span className="material-symbols-outlined text-4xl animate-spin mb-2">progress_activity</span>
          <p>Loading communities...</p>
        </div>
      ) : communities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {communities.map((c) => (
            <CommunityCard key={c.id} community={c} />
          ))}
        </div>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-outline mb-2">group_off</span>
          <h3 className="text-lg font-bold text-on-surface mb-1">No communities found</h3>
          <p className="text-sm text-outline mb-4">Be the first creator to establish this space!</p>
          <button
            onClick={handleOpenCreateModal}
            className="bg-primary text-on-primary px-5 py-2 rounded-full text-xs font-semibold"
          >
            Create This Hub
          </button>
        </div>
      )}

      {/* Create Community Modal */}
      <CreateCommunityModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCommunityCreated={(newComm) => {
          setCommunities((prev) => [newComm, ...prev]);
        }}
      />

    </div>
  );
};
