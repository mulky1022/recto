import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { postService } from '../../services/postService';
import { communityService } from '../../services/communityService';
import { uploadService } from '../../services/uploadService';

export const PostComposerModal = ({ isOpen, onClose, onPostCreated, editingPost }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [communityId, setCommunityId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [communities, setCommunities] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingPost) {
      setTitle(editingPost.title || '');
      setContent(editingPost.content || '');
      setCommunityId(editingPost.community_id || '');
      setImageUrl(editingPost.image_url || '');
    } else {
      setTitle('');
      setContent('');
      setCommunityId('');
      setImageUrl('');
    }
    setError('');
  }, [editingPost, isOpen]);

  useEffect(() => {
    const loadComms = async () => {
      try {
        const data = await communityService.getCommunities();
        setCommunities(data);
      } catch (err) {
        console.error('Failed to load communities:', err);
      }
    };
    if (isOpen) {
      loadComms();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError('');

    try {
      const data = await uploadService.uploadImage(file, (percent) => {
        setUploadProgress(percent);
      });
      setImageUrl(data.url);
      showToast('Image uploaded successfully', 'success');
    } catch (err) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a post title');
      return;
    }
    if (!content.trim()) {
      setError('Please provide post content');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      if (editingPost) {
        const updated = await postService.updatePost(editingPost.id, {
          title: title.trim(),
          content: content.trim(),
          image_url: imageUrl,
        });
        showToast('Post updated successfully!', 'success');
        if (onPostCreated) onPostCreated(updated);
      } else {
        const created = await postService.createPost({
          title: title.trim(),
          content: content.trim(),
          community_id: communityId || null,
          image_url: imageUrl,
        });
        showToast('Post published successfully!', 'success');
        if (onPostCreated) onPostCreated(created);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to publish post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl relative my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-outline hover:text-on-surface p-1 rounded-full hover:bg-surface-container-low transition-colors"
        >
          <span className="material-symbols-outlined text-2xl">close</span>
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">
              {editingPost ? 'edit_note' : 'post_add'}
            </span>
          </div>
          <div>
            <h2 className="font-headline-sm text-title-lg sm:text-headline-sm font-bold text-on-surface">
              {editingPost ? 'Edit Post' : 'Create a New Thread'}
            </h2>
            <p className="text-body-md text-on-surface-variant">
              {editingPost ? 'Update your discussion details' : 'Share your ideas with the RECTO community'}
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
          
          {/* Community selector (only for new posts) */}
          {!editingPost && (
            <div>
              <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
                Target Community (Optional)
              </label>
              <select
                value={communityId}
                onChange={(e) => setCommunityId(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2.5 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">General Feed (No specific community)</option>
                {communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    r/{c.name} ({c.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Title Input */}
          <div>
            <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
              Post Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What is your topic or question?"
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-body-lg font-semibold text-on-surface placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          {/* Content Textarea */}
          <div>
            <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
              Discussion Content *
            </label>
            <textarea
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Elaborate on your thoughts, share context, benchmarks, or ask for feedback..."
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl p-4 text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y"
            ></textarea>
          </div>

          {/* Image Upload Area */}
          <div>
            <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-1.5">
              Image Attachment (Optional)
            </label>

            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-outline-variant/30 max-h-60 bg-surface-container-low">
                <img src={imageUrl} alt="Uploaded attachment" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-3 right-3 bg-black/70 text-white p-1.5 rounded-full hover:bg-error transition-colors"
                  title="Remove image"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-outline-variant/50 hover:border-primary rounded-2xl p-5 text-center cursor-pointer transition-colors bg-surface-container-low/40 hover:bg-surface-container-low"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <span className="material-symbols-outlined text-outline text-3xl mb-1">add_photo_alternate</span>
                <p className="text-body-md font-medium text-on-surface">
                  Click to upload image or drag and drop
                </p>
                <p className="text-xs text-outline mt-0.5">PNG, JPG, WEBP or GIF up to 5MB</p>
              </div>
            )}

            {uploading && (
              <div className="mt-2">
                <div className="flex justify-between text-xs text-outline mb-1">
                  <span>Uploading media...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-300 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/20">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-outline-variant text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-container text-on-primary px-6 py-2.5 rounded-full font-label-md text-label-md font-semibold hover:opacity-95 disabled:opacity-50 shadow-md shadow-primary/20 transition-all"
            >
              {submitting ? (
                <span>Publishing...</span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-lg">send</span>
                  <span>{editingPost ? 'Update Post' : 'Publish Post'}</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
