import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { userService } from '../../services/userService';

export const UserCard = ({ user }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [isFollowing, setIsFollowing] = useState(user.is_following || false);
  const [followersCount, setFollowersCount] = useState(user.followers_count || 0);
  const [loading, setLoading] = useState(false);

  const isSelf = currentUser && currentUser.id === user.id;

  const handleToggleFollow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      showToast('Please log in to follow users', 'info');
      navigate('/login');
      return;
    }
    if (loading) return;

    setLoading(true);
    try {
      if (isFollowing) {
        const res = await userService.unfollowUser(user.id);
        setIsFollowing(false);
        setFollowersCount(res.followers_count);
        showToast(`Unfollowed @${user.username}`, 'info');
      } else {
        const res = await userService.followUser(user.id);
        setIsFollowing(true);
        setFollowersCount(res.followers_count);
        showToast(`Following @${user.username}!`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update follow status', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-5 hover:border-primary/40 transition-all duration-200 shadow-sm flex flex-col justify-between group">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <Link to={`/u/${user.username}`}>
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt={user.display_name}
              className="w-14 h-14 rounded-full object-cover border border-outline-variant/40 group-hover:scale-105 transition-transform"
            />
          </Link>

          {!isSelf && (
            <button
              onClick={handleToggleFollow}
              disabled={loading}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${
                isFollowing
                  ? 'border border-outline-variant text-on-surface hover:bg-error-container/30 hover:text-error'
                  : 'bg-primary text-on-primary hover:bg-primary-container'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        <Link to={`/u/${user.username}`} className="block group-hover:text-primary transition-colors">
          <div className="flex items-center gap-1.5">
            <h3 className="font-headline-sm text-title-md font-bold text-on-surface truncate">
              {user.display_name}
            </h3>
            {user.is_verified && (
              <span className="material-symbols-outlined text-primary text-[15px]">verified</span>
            )}
          </div>
          <p className="text-xs text-outline mb-2">@{user.username}</p>
        </Link>

        {user.bio && (
          <p className="text-body-md text-on-surface-variant text-xs line-clamp-2 mb-3">
            {user.bio}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-outline pt-3 border-t border-outline-variant/20">
        <span>{followersCount.toLocaleString()} followers</span>
        <span>{user.following_count || 0} following</span>
      </div>
    </div>
  );
};
