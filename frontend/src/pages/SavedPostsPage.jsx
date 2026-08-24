import React, { useState, useEffect } from 'react';
import { PostCard } from '../components/posts/PostCard';
import { postService } from '../services/postService';
import { Link } from 'react-router-dom';

export const SavedPostsPage = () => {
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSaved = async () => {
      setLoading(true);
      try {
        const data = await postService.getSavedPosts();
        setSavedPosts(data);
      } catch (err) {
        console.error('Failed to load saved posts:', err);
      } finally {
        setLoading(false);
      }
    };
    loadSaved();
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">bookmarks</span>
          </div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-black text-on-surface">
            Saved Bookmarks
          </h1>
        </div>
        <p className="text-body-md text-on-surface-variant">
          Your private collection of saved articles, discussions, and insights.
        </p>
      </div>

      {/* Posts */}
      {loading ? (
        <div className="text-center py-16 text-outline">
          <span className="material-symbols-outlined text-4xl animate-spin mb-2">progress_activity</span>
          <p>Loading bookmarks...</p>
        </div>
      ) : savedPosts.length > 0 ? (
        <div className="space-y-4">
          {savedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onPostDeleted={(id) => setSavedPosts((prev) => prev.filter((p) => p.id !== id))}
            />
          ))}
        </div>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-outline mb-2">bookmark_border</span>
          <h3 className="text-lg font-bold text-on-surface mb-1">No saved bookmarks</h3>
          <p className="text-sm text-outline mb-4">Click the bookmark icon on any post to save it for later.</p>
          <Link to="/" className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-semibold">
            Browse Discussions
          </Link>
        </div>
      )}

    </div>
  );
};
