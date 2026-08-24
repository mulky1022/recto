import React, { useState, useEffect } from 'react';
import { useParams, useOutletContext, Link } from 'react-router-dom';
import { PostCard } from '../components/posts/PostCard';
import { communityService } from '../services/communityService';
import { postService } from '../services/postService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export const CommunityDetailPage = () => {
  const { slug } = useParams();
  const { onOpenComposer } = useOutletContext();
  const { isAuthenticated } = useAuth();
  const { showToast } = useNotification();

  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const loadCommunityData = async () => {
      setLoading(true);
      try {
        const commData = await communityService.getCommunity(slug);
        setCommunity(commData);
        const postData = await postService.getPosts({ communityId: commData.id, pageSize: 20 });
        setPosts(postData.posts);
      } catch (err) {
        console.error('Failed to load community detail:', err);
      } finally {
        setLoading(false);
      }
    };

    loadCommunityData();
  }, [slug]);

  const handleToggleJoin = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to join this community', 'info');
      return;
    }
    if (joining || !community) return;

    setJoining(true);
    try {
      if (community.is_member) {
        const res = await communityService.leaveCommunity(community.id);
        setCommunity((prev) => ({ ...prev, is_member: false, member_count: res.member_count }));
        showToast(`Left r/${community.name}`, 'info');
      } else {
        const res = await communityService.joinCommunity(community.id);
        setCommunity((prev) => ({ ...prev, is_member: true, member_count: res.member_count }));
        showToast(`Joined r/${community.name}!`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update membership', 'error');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-outline">
        <span className="material-symbols-outlined text-4xl animate-spin mb-2">progress_activity</span>
        <p>Loading community hub...</p>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center">
        <span className="material-symbols-outlined text-4xl text-outline mb-2">error</span>
        <h3 className="text-xl font-bold text-on-surface mb-2">Community Not Found</h3>
        <p className="text-sm text-outline mb-6">The community hub you are looking for does not exist.</p>
        <Link to="/communities" className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-semibold">
          Back to Communities
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Community Header Banner matching Stitch design */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl overflow-hidden shadow-sm">
        <div className="h-44 sm:h-56 w-full bg-surface-container overflow-hidden relative">
          {community.banner ? (
            <img src={community.banner} alt={community.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-primary/30 via-secondary/30 to-tertiary/30"></div>
          )}
          <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/60 text-white text-xs font-semibold backdrop-blur-md">
            {community.category}
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-5">
            <div className="flex items-end gap-4">
              <img
                src={community.icon}
                alt={community.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-surface-container-lowest shadow-xl bg-white shrink-0"
              />
              <div className="mb-1">
                <h1 className="font-headline-lg text-2xl sm:text-3xl font-black text-on-surface">
                  r/{community.name}
                </h1>
                <p className="text-xs text-outline">c/{community.slug}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleJoin}
                disabled={joining}
                className={`px-6 py-2.5 rounded-full font-label-md text-sm font-semibold transition-all shadow-sm ${
                  community.is_member
                    ? 'border border-outline-variant text-on-surface hover:bg-error-container/30 hover:text-error'
                    : 'bg-primary text-on-primary hover:bg-primary-container'
                }`}
              >
                {community.is_member ? 'Joined' : 'Join Community'}
              </button>

              <button
                onClick={() => onOpenComposer()}
                className="flex items-center gap-2 bg-surface-container-low border border-outline-variant/40 hover:border-primary text-on-surface px-5 py-2.5 rounded-full text-sm font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                <span>Post in Hub</span>
              </button>
            </div>
          </div>

          <p className="text-body-lg text-on-surface-variant leading-relaxed mb-6 max-w-3xl">
            {community.description}
          </p>

          <div className="flex items-center gap-8 text-sm text-outline border-t border-outline-variant/20 pt-4">
            <div>
              <span className="font-bold text-on-surface">{community.member_count.toLocaleString()}</span> Members
            </div>
            <div>
              <span className="font-bold text-on-surface">{posts.length}</span> Discussions
            </div>
          </div>
        </div>
      </div>

      {/* Rules Accordion / Card */}
      {community.rules && community.rules.length > 0 && (
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-primary text-xl">gavel</span>
            <h3 className="font-title-md text-title-md font-bold text-on-surface">Community Guidelines</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {community.rules.map((rule, idx) => (
              <div key={idx} className="bg-surface-container-low/50 p-3 rounded-xl border border-outline-variant/20">
                <p className="text-xs font-semibold text-on-surface mb-0.5">
                  {idx + 1}. {rule.title}
                </p>
                <p className="text-xs text-on-surface-variant">{rule.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Community Posts Feed */}
      <div className="space-y-4">
        <h2 className="font-title-lg text-title-lg font-bold text-on-surface">Discussions in r/{community.name}</h2>
        {posts.length > 0 ? (
          posts.map((p) => <PostCard key={p.id} post={p} />)
        ) : (
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center">
            <span className="material-symbols-outlined text-4xl text-outline mb-2">forum</span>
            <h3 className="text-lg font-bold text-on-surface mb-1">No discussions yet in this hub</h3>
            <p className="text-sm text-outline mb-4">Start the first conversation in r/{community.name}!</p>
            <button
              onClick={() => onOpenComposer()}
              className="bg-primary text-on-primary px-6 py-2 rounded-full text-xs font-semibold"
            >
              Post First Discussion
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
