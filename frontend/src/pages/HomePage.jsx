import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { PostCard } from '../components/posts/PostCard';
import { postService } from '../services/postService';
import { useAuth } from '../context/AuthContext';

export const HomePage = () => {
  const { onOpenComposer } = useOutletContext();
  const { currentUser, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState('for_you'); // 'for_you' | 'following' | 'latest' | 'popular'
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPosts = useCallback(async (feedType, pageNum = 1, isLoadMore = false) => {
    if (!isLoadMore) setLoading(true);
    else setLoadingMore(true);

    try {
      const data = await postService.getPosts({
        feedType,
        page: pageNum,
        pageSize: 10,
      });

      if (isLoadMore) {
        setPosts((prev) => [...prev, ...data.posts]);
      } else {
        setPosts(data.posts);
      }
      setHasMore(data.has_more);
      setPage(pageNum);
    } catch (err) {
      console.error('Failed to load feed posts:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(activeTab, 1, false);
  }, [activeTab, fetchPosts]);

  // Listen for new post events created via modal
  useEffect(() => {
    const handleNewPost = (e) => {
      if (e.detail) {
        setPosts((prev) => [e.detail, ...prev]);
      }
    };
    window.addEventListener('recto_post_created', handleNewPost);
    return () => window.removeEventListener('recto_post_created', handleNewPost);
  }, []);

  const handlePostDeleted = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p.id !== deletedId));
  };

  const handleEditPost = (post) => {
    onOpenComposer(post);
  };

  return (
    <div className="space-y-6">
      
      {/* Quick Post Prompt Card matching Stitch design */}
      {isAuthenticated && (
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
            alt={currentUser?.display_name}
            className="w-10 h-10 rounded-full object-cover border border-outline-variant/30"
          />
          <button
            onClick={() => onOpenComposer()}
            className="flex-1 text-left bg-surface-container-low hover:bg-surface-container/80 border border-outline-variant/30 rounded-full px-4 py-2.5 text-body-md text-outline transition-colors"
          >
            What is on your mind? Share a discussion or idea...
          </button>
          <button
            onClick={() => onOpenComposer()}
            className="p-2.5 rounded-full bg-primary-fixed text-primary hover:bg-primary-container hover:text-on-primary transition-all shrink-0"
            title="Attach Media"
          >
            <span className="material-symbols-outlined text-xl">image</span>
          </button>
        </div>
      )}

      {/* Feed Filter Navigation Bar matching Stitch design */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-1.5 shadow-sm flex items-center justify-between overflow-x-auto custom-scrollbar">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('for_you')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-label-md text-label-md font-semibold transition-all ${
              activeTab === 'for_you'
                ? 'bg-primary text-on-primary shadow-sm shadow-primary/20'
                : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-lg">auto_awesome</span>
            <span>For You</span>
          </button>

          <button
            onClick={() => setActiveTab('following')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-label-md text-label-md font-semibold transition-all ${
              activeTab === 'following'
                ? 'bg-primary text-on-primary shadow-sm shadow-primary/20'
                : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-lg">group</span>
            <span>Following</span>
          </button>

          <button
            onClick={() => setActiveTab('latest')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-label-md text-label-md font-semibold transition-all ${
              activeTab === 'latest'
                ? 'bg-primary text-on-primary shadow-sm shadow-primary/20'
                : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-lg">schedule</span>
            <span>Latest</span>
          </button>

          <button
            onClick={() => setActiveTab('popular')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-label-md text-label-md font-semibold transition-all ${
              activeTab === 'popular'
                ? 'bg-primary text-on-primary shadow-sm shadow-primary/20'
                : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-lg">local_fire_department</span>
            <span>Popular</span>
          </button>
        </div>
      </div>

      {/* Feed Posts List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-6 animate-pulse space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-surface-container-high"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-surface-container-high rounded w-1/4"></div>
                  <div className="h-3 bg-surface-container-high rounded w-1/6"></div>
                </div>
              </div>
              <div className="h-5 bg-surface-container-high rounded w-3/4"></div>
              <div className="h-16 bg-surface-container-high rounded"></div>
            </div>
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onPostDeleted={handlePostDeleted}
              onEditPost={handleEditPost}
            />
          ))}

          {/* Load More Trigger */}
          {hasMore && (
            <div className="text-center pt-4 pb-2">
              <button
                onClick={() => fetchPosts(activeTab, page + 1, true)}
                disabled={loadingMore}
                className="px-6 py-2.5 bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 rounded-full text-body-md font-semibold text-primary transition-colors disabled:opacity-50"
              >
                {loadingMore ? 'Loading more discussions...' : 'Load more posts'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mx-auto mb-4 text-outline">
            <span className="material-symbols-outlined text-3xl">dynamic_feed</span>
          </div>
          <h3 className="font-headline-sm text-title-lg font-bold text-on-surface mb-1.5">
            {activeTab === 'following' ? 'No posts from creators you follow' : 'No discussions yet'}
          </h3>
          <p className="text-body-md text-on-surface-variant max-w-md mx-auto mb-6">
            {activeTab === 'following'
              ? 'Start following other creators and communities to see their latest thoughts here.'
              : 'Be the first to start a conversation in the community!'}
          </p>
          <button
            onClick={() => onOpenComposer()}
            className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-label-md text-label-md font-semibold hover:bg-primary-container transition-colors shadow-md shadow-primary/20"
          >
            Create First Post
          </button>
        </div>
      )}

    </div>
  );
};
