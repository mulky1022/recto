import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { formatDistanceToNow, format } from 'date-fns';
import { PostCard } from '../components/posts/PostCard';
import { EditProfileModal } from '../components/users/EditProfileModal';
import { userService } from '../services/userService';
import { postService } from '../services/postService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export const UserProfilePage = () => {
  const { username } = useParams();
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useNotification();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'saved'
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingLoading, setFollowingLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isSelf = currentUser && (currentUser.username.toLowerCase() === username?.toLowerCase() || currentUser.id === username);

  const loadProfileData = useCallback(async () => {
    setLoading(true);
    try {
      const uData = await userService.getUserProfile(username);
      setProfile(uData);
      setIsFollowing(uData.is_following || false);
      setFollowersCount(uData.followers_count || 0);

      const pData = await postService.getPosts({ authorUsername: uData.username, pageSize: 20 });
      setPosts(pData.posts);
    } catch (err) {
      console.error('Failed to load profile data:', err);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  const handleToggleFollow = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to follow users', 'info');
      return;
    }
    if (followingLoading || !profile) return;

    setFollowingLoading(true);
    try {
      if (isFollowing) {
        const res = await userService.unfollowUser(profile.id);
        setIsFollowing(false);
        setFollowersCount(res.followers_count);
        showToast(`Unfollowed @${profile.username}`, 'info');
      } else {
        const res = await userService.followUser(profile.id);
        setIsFollowing(true);
        setFollowersCount(res.followers_count);
        showToast(`Following @${profile.username}!`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update follow status', 'error');
    } finally {
      setFollowingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-outline">
        <span className="material-symbols-outlined text-4xl animate-spin mb-2">progress_activity</span>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center">
        <span className="material-symbols-outlined text-4xl text-outline mb-2">person_off</span>
        <h3 className="text-xl font-bold text-on-surface mb-2">User Not Found</h3>
        <p className="text-sm text-outline mb-6">The user profile you are looking for does not exist.</p>
        <Link to="/" className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-semibold">
          Back to Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Profile Header Card matching Stitch user profile design */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-8 shadow-sm">
        
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-6">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <img
              src={profile.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
              alt={profile.display_name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-surface-container-high shadow-lg"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-headline-lg text-2xl sm:text-3xl font-black text-on-surface">
                  {profile.display_name}
                </h1>
                {profile.is_verified && (
                  <span className="material-symbols-outlined text-primary text-xl" title="Verified Creator">
                    verified
                  </span>
                )}
              </div>
              <p className="text-body-md text-outline font-medium mb-3">@{profile.username}</p>

              {/* Bio */}
              <p className="text-body-md text-on-surface-variant max-w-xl mb-4 leading-relaxed">
                {profile.bio || 'No bio written yet.'}
              </p>

              {/* Metadata row */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-outline">
                {profile.location && (
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-base">location_on</span>
                    <span>{profile.location}</span>
                  </div>
                )}
                {profile.website && (
                  <a
                    href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-primary hover:underline"
                  >
                    <span className="material-symbols-outlined text-base">link</span>
                    <span>{profile.website.replace(/^https?:\/\//, '')}</span>
                  </a>
                )}
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">calendar_month</span>
                  <span>Joined {format(new Date(profile.created_at), 'MMMM yyyy')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="shrink-0">
            {isSelf ? (
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-outline-variant text-on-surface font-semibold text-sm hover:bg-surface-container-low transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-base">edit</span>
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                onClick={handleToggleFollow}
                disabled={followingLoading}
                className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all shadow-sm ${
                  isFollowing
                    ? 'border border-outline-variant text-on-surface hover:bg-error-container/30 hover:text-error'
                    : 'bg-primary text-on-primary hover:bg-primary-container'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-8 pt-4 border-t border-outline-variant/20 text-sm">
          <div>
            <span className="font-bold text-on-surface">{posts.length}</span>{' '}
            <span className="text-outline">Posts</span>
          </div>
          <div>
            <span className="font-bold text-on-surface">{followersCount.toLocaleString()}</span>{' '}
            <span className="text-outline">Followers</span>
          </div>
          <div>
            <span className="font-bold text-on-surface">{profile.following_count.toLocaleString()}</span>{' '}
            <span className="text-outline">Following</span>
          </div>
        </div>

      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-outline-variant/20 pb-3 text-body-md font-semibold">
        <button
          onClick={() => setActiveTab('posts')}
          className={`pb-2 transition-colors ${
            activeTab === 'posts' ? 'text-primary border-b-2 border-primary' : 'text-outline hover:text-on-surface'
          }`}
        >
          Discussions ({posts.length})
        </button>
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.length > 0 ? (
          posts.map((p) => <PostCard key={p.id} post={p} />)
        ) : (
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center">
            <span className="material-symbols-outlined text-4xl text-outline mb-2">article</span>
            <h3 className="text-lg font-bold text-on-surface mb-1">No posts published yet</h3>
            <p className="text-sm text-outline">
              {isSelf ? 'Share your first discussion with the RECTO community!' : 'This user hasn’t posted any threads yet.'}
            </p>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {isSelf && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onProfileUpdated={(updated) => {
            setProfile(updated);
          }}
        />
      )}

    </div>
  );
};
