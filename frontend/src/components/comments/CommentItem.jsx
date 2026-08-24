import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { commentService } from '../../services/commentService';
import { CommentComposer } from './CommentComposer';

export const CommentItem = ({ comment, postId, onCommentUpdated, onCommentDeleted }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useNotification();

  const [isLiked, setIsLiked] = useState(comment.is_liked || false);
  const [likeCount, setLikeCount] = useState(comment.like_count || 0);
  const [showReplyComposer, setShowReplyComposer] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [savingEdit, setSavingEdit] = useState(false);

  const isAuthor = currentUser && currentUser.id === comment.author_id;

  const handleLike = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to like comments', 'info');
      return;
    }
    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikeCount(nextLiked ? likeCount + 1 : Math.max(0, likeCount - 1));

    try {
      const res = await commentService.toggleLike(comment.id);
      setIsLiked(res.is_liked);
      setLikeCount(res.like_count);
    } catch (err) {
      setIsLiked(isLiked);
      setLikeCount(likeCount);
    }
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim()) return;
    setSavingEdit(true);
    try {
      const updated = await commentService.updateComment(comment.id, {
        content: editContent.trim(),
      });
      setIsEditing(false);
      showToast('Comment updated', 'success');
      if (onCommentUpdated) onCommentUpdated(updated);
    } catch (err) {
      showToast(err.message || 'Failed to update comment', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await commentService.deleteComment(comment.id);
      showToast('Comment deleted', 'success');
      if (onCommentDeleted) onCommentDeleted(comment.id);
    } catch (err) {
      showToast(err.message || 'Failed to delete comment', 'error');
    }
  };

  const timeAgo = () => {
    try {
      return formatDistanceToNow(new Date(comment.created_at), { addSuffix: true });
    } catch (e) {
      return 'just now';
    }
  };

  return (
    <div className="flex gap-3 text-body-md">
      {/* Author Avatar */}
      <Link to={`/u/${comment.author?.username}`} className="shrink-0">
        <img
          src={comment.author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
          alt={comment.author?.display_name}
          className="w-8 h-8 rounded-full object-cover border border-outline-variant/30 mt-0.5"
        />
      </Link>

      <div className="flex-1 min-w-0">
        {/* Comment Bubble */}
        <div className="bg-surface-container-low/70 border border-outline-variant/20 rounded-2xl p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/u/${comment.author?.username}`}
                className="font-semibold text-on-surface hover:text-primary transition-colors text-sm"
              >
                {comment.author?.display_name}
              </Link>
              <span className="text-xs text-outline">@{comment.author?.username}</span>
              <span className="text-xs text-outline">• {timeAgo()}</span>
            </div>

            {isAuthor && (
              <div className="flex items-center gap-1.5 text-xs text-outline">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="hover:text-primary transition-colors"
                >
                  Edit
                </button>
                <span>•</span>
                <button
                  onClick={handleDelete}
                  className="hover:text-error transition-colors"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          {/* Comment Body */}
          {isEditing ? (
            <div className="mt-2">
              <textarea
                rows={2}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-2 text-sm text-on-surface outline-none focus:border-primary"
              />
              <div className="flex justify-end gap-2 mt-1.5">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-2.5 py-1 text-xs text-outline hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={savingEdit}
                  className="px-3 py-1 bg-primary text-on-primary rounded-lg text-xs font-semibold"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p className="text-on-surface whitespace-pre-line text-sm leading-relaxed">
              {comment.content}
            </p>
          )}
        </div>

        {/* Action bar (Like / Reply) */}
        <div className="flex items-center gap-4 mt-1.5 ml-2 text-xs text-outline">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 hover:text-primary transition-colors ${
              isLiked ? 'text-primary font-semibold' : ''
            }`}
          >
            <span className="material-symbols-outlined text-sm">thumb_up</span>
            <span>{likeCount > 0 ? likeCount : 'Like'}</span>
          </button>

          <button
            onClick={() => setShowReplyComposer(!showReplyComposer)}
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-sm">reply</span>
            <span>Reply</span>
          </button>
        </div>

        {/* Reply Composer Drawer */}
        {showReplyComposer && (
          <div className="mt-3 pl-2 border-l-2 border-primary/30">
            <CommentComposer
              postId={postId}
              parentId={comment.id}
              placeholder={`Replying to @${comment.author?.username}...`}
              onCancel={() => setShowReplyComposer(false)}
              onCommentAdded={(newReply) => {
                setShowReplyComposer(false);
                if (onCommentUpdated) onCommentUpdated();
              }}
            />
          </div>
        )}

        {/* Recursive Child Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 space-y-3 pl-3 border-l-2 border-outline-variant/30">
            {comment.replies.map((childReply) => (
              <CommentItem
                key={childReply.id}
                comment={childReply}
                postId={postId}
                onCommentUpdated={onCommentUpdated}
                onCommentDeleted={onCommentDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
