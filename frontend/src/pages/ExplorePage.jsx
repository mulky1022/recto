import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PostCard } from '../components/posts/PostCard';
import { CommunityCard } from '../components/communities/CommunityCard';
import { UserCard } from '../components/users/UserCard';
import { searchService } from '../services/searchService';
import { communityService } from '../services/communityService';
import { userService } from '../services/userService';
import { postService } from '../services/postService';

export const ExplorePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeSection, setActiveSection] = useState('all'); // 'all' | 'posts' | 'communities' | 'people'
  const [loading, setLoading] = useState(true);

  const [posts, setPosts] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [users, setUsers] = useState([]);

  const categories = ['All', 'Technology', 'Design', 'AI', 'Startups', 'Engineering'];

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (query.trim()) {
          const results = await searchService.search(query.trim());
          setPosts(results.posts || []);
          setCommunities(results.communities || []);
          setUsers(results.users || []);
        } else {
          // Default explore data
          const [comms, userList, postFeed] = await Promise.all([
            communityService.getCommunities({
              category: activeCategory !== 'All' ? activeCategory : undefined,
            }),
            userService.getSuggestedUsers(),
            postService.getPosts({ feedType: 'popular', pageSize: 10 }),
          ]);
          setCommunities(comms);
          setUsers(userList);
          setPosts(postFeed.posts);
        }
      } catch (err) {
        console.error('Failed to load explore data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [query, activeCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query.trim() });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Search Header Banner matching Stitch Explore design */}
      <div className="bg-gradient-to-r from-primary-fixed to-secondary-fixed p-6 sm:p-8 rounded-3xl border border-outline-variant/30 shadow-sm relative overflow-hidden">
        <div className="max-w-2xl relative z-10">
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-black text-on-primary-fixed mb-2">
            Explore & Discover
          </h1>
          <p className="text-body-md text-on-primary-fixed-variant mb-6">
            Search across discussions, interest hubs, and verified creators worldwide.
          </p>

          <form onSubmit={handleSearchSubmit} className="relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-2xl">
              search
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics, hashtags, creators..."
              className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-full py-3.5 pl-12 pr-28 text-body-lg text-on-surface shadow-md focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all outline-none"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-on-primary px-5 py-2 rounded-full font-label-md text-label-md font-semibold hover:bg-primary-container transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              if (query) {
                setQuery('');
                setSearchParams({});
              }
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              activeCategory === cat && !query
                ? 'bg-primary text-on-primary shadow-sm shadow-primary/20'
                : 'bg-surface-container-lowest border border-outline-variant/30 text-on-surface hover:border-primary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Section Filter (All, Posts, Communities, People) */}
      <div className="flex items-center gap-4 border-b border-outline-variant/20 pb-3 text-body-md font-semibold">
        <button
          onClick={() => setActiveSection('all')}
          className={`pb-2 transition-colors ${
            activeSection === 'all' ? 'text-primary border-b-2 border-primary' : 'text-outline hover:text-on-surface'
          }`}
        >
          All Results
        </button>
        <button
          onClick={() => setActiveSection('posts')}
          className={`pb-2 transition-colors ${
            activeSection === 'posts' ? 'text-primary border-b-2 border-primary' : 'text-outline hover:text-on-surface'
          }`}
        >
          Posts ({posts.length})
        </button>
        <button
          onClick={() => setActiveSection('communities')}
          className={`pb-2 transition-colors ${
            activeSection === 'communities' ? 'text-primary border-b-2 border-primary' : 'text-outline hover:text-on-surface'
          }`}
        >
          Communities ({communities.length})
        </button>
        <button
          onClick={() => setActiveSection('people')}
          className={`pb-2 transition-colors ${
            activeSection === 'people' ? 'text-primary border-b-2 border-primary' : 'text-outline hover:text-on-surface'
          }`}
        >
          People ({users.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-outline">
          <span className="material-symbols-outlined text-4xl animate-spin mb-2">progress_activity</span>
          <p>Discovering discussions and hubs...</p>
        </div>
      ) : (
        <div className="space-y-10">
          
          {/* Communities Row */}
          {(activeSection === 'all' || activeSection === 'communities') && communities.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-on-surface font-title-lg">
                  {query ? 'Matching Communities' : 'Featured Communities'}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {communities.slice(0, activeSection === 'communities' ? 20 : 4).map((c) => (
                  <CommunityCard key={c.id} community={c} />
                ))}
              </div>
            </section>
          )}

          {/* Creators Row */}
          {(activeSection === 'all' || activeSection === 'people') && users.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-on-surface font-title-lg">
                  {query ? 'Matching Creators' : 'Top Contributors'}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.slice(0, activeSection === 'people' ? 20 : 3).map((u) => (
                  <UserCard key={u.id} user={u} />
                ))}
              </div>
            </section>
          )}

          {/* Posts List */}
          {(activeSection === 'all' || activeSection === 'posts') && posts.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-on-surface font-title-lg">
                  {query ? 'Matching Discussions' : 'Trending Threads'}
                </h2>
              </div>
              <div className="space-y-4">
                {posts.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            </section>
          )}

          {posts.length === 0 && communities.length === 0 && users.length === 0 && (
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-12 text-center">
              <span className="material-symbols-outlined text-4xl text-outline mb-2">search_off</span>
              <h3 className="text-lg font-bold text-on-surface mb-1">No matches found</h3>
              <p className="text-sm text-outline">Try searching with a different keyword or explore our general feeds.</p>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
