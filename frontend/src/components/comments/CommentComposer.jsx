import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { commentService } from '../../services/commentService';

export const CommentComposer = ({ postId, parentId = null, onCommentAdded, placeholder = 'Add a comment...', onCancel }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in to leave a comment', 'info');
      return;
    }
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      const newComment = await commentService.createComment(postId, {
        content: content.trim(),
        parent_id: parentId,
      });
      setContent('');
      showToast('Comment posted', 'success');
      if (onCommentAdded) onCommentAdded(newComment);
      if (onCancel) onCancel();
    } catch (err) {
      showToast(err.message || 'Failed to post comment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 items-start">
      <img
        src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
        alt="Avatar"
        className="w-9 h-9 rounded-full object-cover border border-outline-variant/30 shrink-0"
      />
      <div className="flex-1">
        <textarea
          rows={parentId ? 2 : 3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-surface-container-low border border-outline-variant/40 rounded-2xl p-3 text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y"
        ></textarea>
        <div className="flex items-center justify-end gap-2 mt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-1.5 text-body-md text-outline hover:text-on-surface transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="px-4 py-1.5 bg-primary text-on-primary rounded-full font-label-md text-label-md font-medium hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm"
          >
            {submitting ? 'Posting...' : parentId ? 'Reply' : 'Comment'}
          </button>
        </div>
      </div>
    </form>
  );
};
