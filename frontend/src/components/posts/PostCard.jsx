import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { postService } from '../../services/postService';
import { ShareModal } from './ShareModal';

export const PostCard = ({ post, onPostDeleted, onEditPost }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [isLiked, setIsLiked] = useState(post.is_liked || false);
  const [likeCount, setLikeCount] = useState(post.like_count || 0);
  const [isSaved, setIsSaved] = useState(post.is_saved || false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isAuthor = currentUser && currentUser.id === post.author_id;

  const handleLike = async (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in to like posts', 'info');
      navigate('/login');
      return;
    }
    if (isLiking) return;

    setIsLiking(true);
    // Optimistic update
    const nextLiked = !isLiked;
    const nextCount = nextLiked ? likeCount + 1 : Math.max(0, likeCount - 1);
    setIsLiked(nextLiked);
    setLikeCount(nextCount);

    try {
      const res = await postService.toggleLike(post.id);
      setIsLiked(res.is_liked);
      setLikeCount(res.like_count);
    } catch (err) {
      // Revert on error
      setIsLiked(isLiked);
      setLikeCount(likeCount);
      showToast('Failed to update like status', 'error');
    } finally {
      setIsLiking(false);
    }
  };

  const handleSave = async (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in to save posts', 'info');
      navigate('/login');
      return;
    }
    if (isSaving) return;

    setIsSaving(true);
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);

    try {
      const res = await postService.toggleSave(post.id);
      setIsSaved(res.is_saved);
      showToast(res.is_saved ? 'Post saved to bookmarks' : 'Post removed from bookmarks', 'success');
    } catch (err) {
      setIsSaved(isSaved);
      showToast('Failed to save post', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await postService.deletePost(post.id);
      showToast('Post deleted', 'success');
      if (onPostDeleted) onPostDeleted(post.id);
    } catch (err) {
      showToast(err.message || 'Failed to delete post', 'error');
    }
  };

  const timeAgo = () => {
    try {
      return formatDistanceToNow(new Date(post.created_at), { addSuffix: true });
    } catch (e) {
      return 'just now';
    }
  };

  return (
    <>
      <article className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-5 sm:p-6 transition-all duration-200 hover:border-primary/40 shadow-sm relative group">
        
        {/* Author Header Row matching Stitch design */}
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <Link to={`/u/${post.author?.username}`} className="shrink-0">
              <img
                src={post.author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={post.author?.display_name}
                className="w-10 h-10 rounded-full object-cover border border-outline-variant/40 hover:opacity-90 transition-opacity"
              />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  to={`/u/${post.author?.username}`}
                  className="font-label-md text-body-md font-semibold text-on-surface hover:text-primary transition-colors truncate"
                >
                  {post.author?.display_name}
                </Link>
                {post.author?.is_verified && (
                  <span className="material-symbols-outlined text-primary text-[15px]">verified</span>
                )}
                {post.community && (
                  <Link
                    to={`/c/${post.community.slug}`}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container text-primary font-label-md text-xs hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    <span>r/{post.community.name}</span>
                  </Link>
                )}
              </div>
              <p className="text-xs text-outline">
                @{post.author?.username} • <span>{timeAgo()}</span>
              </p>
            </div>
          </div>

          {/* Author options menu */}
          {isAuthor && (
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu((prev) => !prev);
                }}
                className="p-1.5 rounded-full text-outline hover:text-on-surface hover:bg-surface-container-low transition-colors"
              >
                <span className="material-symbols-outlined text-xl">more_horiz</span>
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-1 w-36 bg-surface-container-lowest border border-outline-variant/30 rounded-xl shadow-lg py-1.5 z-20">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(false);
                      if (onEditPost) onEditPost(post);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-body-md text-on-surface hover:bg-surface-container-low transition-colors text-left"
                  >
                    <span className="material-symbols-outlined text-base">edit</span>
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-body-md text-error hover:bg-error-container/20 transition-colors text-left"
                  >
                    <span className="material-symbols-outlined text-base">delete</span>
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Post Content */}
        <Link to={`/p/${post.id}`} className="block group-hover:opacity-[0.98]">
          <h2 className="font-headline-sm text-title-lg sm:text-headline-sm font-bold text-on-surface mb-2 leading-snug hover:text-primary transition-colors">
            {post.title}
          </h2>

          <p className="text-body-md text-on-surface-variant font-normal leading-relaxed mb-4 whitespace-pre-line line-clamp-4">
            {post.content}
          </p>

          {/* Attached Image */}
          {post.image_url && (
            <div className="mb-4 rounded-2xl overflow-hidden border border-outline-variant/30 bg-surface-container-low max-h-[480px]">
              <img
                src={post.image_url}
                alt={post.title}
                className="w-full h-full object-cover hover:scale-[1.01] transition-transform duration-300"
                loading="lazy"
              />
            </div>
          )}
        </Link>

        {/* Engagement Actions Row matching Stitch design */}
        <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20 text-on-surface-variant">
          
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Like Button */}
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-md transition-all ${
                isLiked
                  ? 'text-primary bg-primary-fixed font-semibold'
                  : 'text-outline hover:text-primary hover:bg-surface-container-low'
              }`}
            >
              <span className={`material-symbols-outlined text-xl ${isLiked ? 'font-fill text-primary' : ''}`}>
                {isLiked ? 'thumb_up' : 'thumb_up'}
              </span>
              <span>{likeCount}</span>
            </button>

            {/* Comment Button */}
            <Link
              to={`/p/${post.id}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-md text-outline hover:text-primary hover:bg-surface-container-low transition-all"
            >
              <span className="material-symbols-outlined text-xl">chat_bubble</span>
              <span>{post.comment_count || 0}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {/* Save Button */}
            <button
              onClick={handleSave}
              className={`p-2 rounded-full transition-all ${
                isSaved
                  ? 'text-primary bg-primary-fixed'
                  : 'text-outline hover:text-primary hover:bg-surface-container-low'
              }`}
              title={isSaved ? 'Remove from bookmarks' : 'Save post'}
            >
              <span className={`material-symbols-outlined text-xl ${isSaved ? 'font-fill' : ''}`}>
                {isSaved ? 'bookmark_added' : 'bookmark_border'}
              </span>
            </button>

            {/* Share Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowShareModal(true);
              }}
              className="p-2 rounded-full text-outline hover:text-primary hover:bg-surface-container-low transition-all"
              title="Share post"
            >
              <span className="material-symbols-outlined text-xl">share</span>
            </button>
          </div>

        </div>

      </article>

      {/* Share Modal */}
      <ShareModal
        post={post}
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
      />
    </>
  );
};
