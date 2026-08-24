import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { communityService } from '../../services/communityService';

export const CommunityCard = ({ community }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [isMember, setIsMember] = useState(community.is_member || false);
  const [memberCount, setMemberCount] = useState(community.member_count || 1);
  const [loading, setLoading] = useState(false);

  const handleToggleJoin = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      showToast('Please log in to join communities', 'info');
      navigate('/login');
      return;
    }
    if (loading) return;

    setLoading(true);
    try {
      if (isMember) {
        const res = await communityService.leaveCommunity(community.id);
        setIsMember(false);
        setMemberCount(res.member_count);
        showToast(`Left r/${community.name}`, 'info');
      } else {
        const res = await communityService.joinCommunity(community.id);
        setIsMember(true);
        setMemberCount(res.member_count);
        showToast(`Joined r/${community.name}!`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update membership', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-200 shadow-sm flex flex-col justify-between group">
      
      {/* Banner */}
      <div className="h-24 w-full bg-surface-container overflow-hidden relative">
        {community.banner ? (
          <img
            src={community.banner}
            alt={community.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary/30 to-secondary/30"></div>
        )}
        <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/60 text-white text-[11px] font-medium backdrop-blur-sm">
          {community.category || 'General'}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3 -mt-9 mb-3">
            <img
              src={community.icon || 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=100'}
              alt={community.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-surface-container-lowest shadow-md shrink-0 bg-white"
            />
            <button
              onClick={handleToggleJoin}
              disabled={loading}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${
                isMember
                  ? 'border border-outline-variant text-on-surface hover:bg-error-container/30 hover:text-error'
                  : 'bg-primary text-on-primary hover:bg-primary-container'
              }`}
            >
              {isMember ? 'Joined' : 'Join'}
            </button>
          </div>

          <Link to={`/c/${community.slug}`} className="block group-hover:text-primary transition-colors">
            <h3 className="font-headline-sm text-title-md font-bold text-on-surface truncate">
              r/{community.name}
            </h3>
          </Link>

          <p className="text-body-md text-on-surface-variant text-xs line-clamp-2 mt-1.5 mb-4">
            {community.description}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-outline pt-3 border-t border-outline-variant/20">
          <span>{memberCount.toLocaleString()} members</span>
          <span>{community.post_count || 0} posts</span>
        </div>
      </div>

    </div>
  );
};
