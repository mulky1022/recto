import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { postService } from '../services/postService';
import { commentService } from '../services/commentService';
import { CommentComposer } from '../components/comments/CommentComposer';
import { CommentItem } from '../components/comments/CommentItem';
import { ShareModal } from '../components/posts/ShareModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export const PostDetailPage = () => {
  const { id } = useParams();
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const loadPostData = useCallback(async () => {
    setLoading(true);
    try {
      const [pData, cData] = await Promise.all([
        postService.getPost(id),
        commentService.getComments(id),
      ]);
      setPost(pData);
      setIsLiked(pData.is_liked || false);
      setLikeCount(pData.like_count || 0);
      setIsSaved(pData.is_saved || false);
      setComments(cData);
    } catch (err) {
      console.error('Failed to load post detail:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPostData();
  }, [loadPostData]);

  const handleLike = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to like posts', 'info');
      navigate('/login');
      return;
    }
    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikeCount(nextLiked ? likeCount + 1 : Math.max(0, likeCount - 1));

    try {
      const res = await postService.toggleLike(post.id);
      setIsLiked(res.is_liked);
      setLikeCount(res.like_count);
    } catch (err) {
      setIsLiked(isLiked);
      setLikeCount(likeCount);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to save posts', 'info');
      navigate('/login');
      return;
    }
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);

    try {
      const res = await postService.toggleSave(post.id);
      setIsSaved(res.is_saved);
      showToast(res.is_saved ? 'Saved to bookmarks' : 'Removed from bookmarks', 'success');
    } catch (err) {
      setIsSaved(isSaved);
    }
  };

  const timeAgo = () => {
    try {
      return formatDistanceToNow(new Date(post.created_at), { addSuffix: true });
    } catch (e) {
      return 'just now';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-outline">
        <span className="material-symbols-outlined text-4xl animate-spin mb-2">progress_activity</span>
        <p>Loading discussion thread...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center">
        <span className="material-symbols-outlined text-4xl text-outline mb-2">error</span>
        <h3 className="text-xl font-bold text-on-surface mb-2">Post Not Found</h3>
        <p className="text-sm text-outline mb-6">This discussion may have been removed.</p>
        <Link to="/" className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-semibold">
          Back to Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-semibold text-outline hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined text-lg">arrow_back</span>
        <span>Back to Discussions</span>
      </button>

      {/* Main Post Container */}
      <article className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-8 shadow-sm">
        
        {/* Author Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3.5">
            <Link to={`/u/${post.author?.username}`}>
              <img
                src={post.author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={post.author?.display_name}
                className="w-12 h-12 rounded-full object-cover border border-outline-variant/40"
              />
            </Link>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  to={`/u/${post.author?.username}`}
                  className="font-bold text-on-surface hover:text-primary transition-colors text-base"
                >
                  {post.author?.display_name}
                </Link>
                {post.author?.is_verified && (
                  <span className="material-symbols-outlined text-primary text-[16px]">verified</span>
                )}
                {post.community && (
                  <Link
                    to={`/c/${post.community.slug}`}
                    className="px-3 py-0.5 rounded-full bg-surface-container text-primary font-semibold text-xs hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    r/{post.community.name}
                  </Link>
                )}
              </div>
              <p className="text-xs text-outline">
                @{post.author?.username} • <span>{timeAgo()}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Post Title */}
        <h1 className="font-headline-lg text-2xl sm:text-3xl font-black text-on-surface mb-4 leading-tight">
          {post.title}
        </h1>

        {/* Post Content */}
        <div className="text-body-lg text-on-surface leading-relaxed whitespace-pre-line mb-6 font-normal">
          {post.content}
        </div>

        {/* Attached Media */}
        {post.image_url && (
          <div className="mb-6 rounded-2xl overflow-hidden border border-outline-variant/30 bg-surface-container-low max-h-[600px]">
            <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Engagement Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-outline-variant/20">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                isLiked
                  ? 'text-primary bg-primary-fixed'
                  : 'text-outline hover:text-primary hover:bg-surface-container-low'
              }`}
            >
              <span className={`material-symbols-outlined text-xl ${isLiked ? 'font-fill text-primary' : ''}`}>
                thumb_up
              </span>
              <span>{likeCount} Likes</span>
            </button>

            <div className="flex items-center gap-2 text-sm text-outline px-3 py-2">
              <span className="material-symbols-outlined text-xl">chat_bubble</span>
              <span>{comments.length} Comments</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className={`p-2.5 rounded-full transition-all ${
                isSaved ? 'text-primary bg-primary-fixed' : 'text-outline hover:text-primary hover:bg-surface-container-low'
              }`}
              title="Save post"
            >
              <span className="material-symbols-outlined text-xl">
                {isSaved ? 'bookmark_added' : 'bookmark_border'}
              </span>
            </button>
            <button
              onClick={() => setShowShareModal(true)}
              className="p-2.5 rounded-full text-outline hover:text-primary hover:bg-surface-container-low transition-all"
              title="Share"
            >
              <span className="material-symbols-outlined text-xl">share</span>
            </button>
          </div>
        </div>

      </article>

      {/* Discussion / Comments Section */}
      <section className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <h2 className="font-headline-sm text-xl font-bold text-on-surface">
          Comments ({comments.length})
        </h2>

        {/* Root Comment Composer */}
        <CommentComposer
          postId={post.id}
          onCommentAdded={() => loadPostData()}
          placeholder="Join the discussion... write your answer or feedback"
        />

        {/* Comments Tree */}
        <div className="space-y-4 pt-4 border-t border-outline-variant/20">
          {comments.length > 0 ? (
            comments.map((c) => (
              <CommentItem
                key={c.id}
                comment={c}
                postId={post.id}
                onCommentUpdated={() => loadPostData()}
                onCommentDeleted={() => loadPostData()}
              />
            ))
          ) : (
            <div className="text-center py-8 text-outline">
              <p>No comments yet. Start the conversation!</p>
            </div>
          )}
        </div>
      </section>

      {/* Share Modal */}
      <ShareModal
        post={post}
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
      />

    </div>
  );
};
