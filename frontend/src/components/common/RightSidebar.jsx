import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { communityService } from '../../services/communityService';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';

export const RightSidebar = () => {
  const { isAuthenticated } = useAuth();
  const [topCommunities, setTopCommunities] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSidebarData = async () => {
      try {
        const [comms, users] = await Promise.all([
          communityService.getCommunities(),
          userService.getSuggestedUsers(),
        ]);
        setTopCommunities(comms.slice(0, 4));
        setSuggestedUsers(users.slice(0, 3));
      } catch (err) {
        console.error('Failed to load right sidebar data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadSidebarData();
  }, []);

  const trendingTags = [
    { tag: 'designsystems', posts: '1.4k posts', category: 'Design' },
    { tag: 'react19', posts: '890 posts', category: 'Tech' },
    { tag: 'generativeai', posts: '3.2k posts', category: 'AI' },
    { tag: 'vitebuilds', posts: '450 posts', category: 'Frontend' },
  ];

  return (
    <aside className="w-80 shrink-0 hidden xl:block sticky top-20 h-[calc(100vh-5.5rem)] overflow-y-auto custom-scrollbar pl-2 space-y-6">
      
      {/* Trending Topics Card */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-xl">trending_up</span>
            <h3 className="font-title-md text-title-md font-semibold text-on-surface">Trending Topics</h3>
          </div>
          <Link to="/explore" className="text-xs text-primary font-medium hover:underline">
            View all
          </Link>
        </div>

        <div className="divide-y divide-outline-variant/20">
          {trendingTags.map((item) => (
            <Link
              key={item.tag}
              to={`/explore?q=${item.tag}`}
              className="block py-2.5 hover:bg-surface-container-low/50 px-2 rounded-xl transition-colors group"
            >
              <div className="flex items-center justify-between text-xs text-outline mb-0.5">
                <span>{item.category}</span>
                <span>{item.posts}</span>
              </div>
              <p className="text-body-md font-semibold text-on-surface group-hover:text-primary transition-colors">
                #{item.tag}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Featured Communities Card */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-xl">hub</span>
            <h3 className="font-title-md text-title-md font-semibold text-on-surface">Popular Hubs</h3>
          </div>
          <Link to="/communities" className="text-xs text-primary font-medium hover:underline">
            Explore
          </Link>
        </div>

        <div className="space-y-3">
          {topCommunities.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3">
              <Link to={`/c/${c.slug}`} className="flex items-center gap-3 min-w-0 group">
                <img
                  src={c.icon}
                  alt={c.name}
                  className="w-9 h-9 rounded-xl object-cover border border-outline-variant/30 shrink-0 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0">
                  <p className="text-body-md font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                    r/{c.name}
                  </p>
                  <p className="text-xs text-outline truncate">{c.member_count.toLocaleString()} members</p>
                </div>
              </Link>
              <Link
                to={`/c/${c.slug}`}
                className="shrink-0 text-xs px-3 py-1.5 rounded-full border border-outline-variant text-on-surface font-medium hover:bg-surface-container-low transition-colors"
              >
                Join
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Creators Card */}
      {suggestedUsers.length > 0 && (
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary-container text-xl">person_add</span>
              <h3 className="font-title-md text-title-md font-semibold text-on-surface">Suggested Creators</h3>
            </div>
          </div>

          <div className="space-y-3">
            {suggestedUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-3">
                <Link to={`/u/${u.username}`} className="flex items-center gap-3 min-w-0 group">
                  <img
                    src={u.avatar}
                    alt={u.display_name}
                    className="w-9 h-9 rounded-full object-cover border border-outline-variant/30 shrink-0 group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-body-md font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                        {u.display_name}
                      </p>
                      {u.is_verified && (
                        <span className="material-symbols-outlined text-primary text-[14px]">verified</span>
                      )}
                    </div>
                    <p className="text-xs text-outline truncate">@{u.username}</p>
                  </div>
                </Link>
                <Link
                  to={`/u/${u.username}`}
                  className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-primary-fixed text-on-primary-fixed font-medium hover:bg-primary-container hover:text-on-primary transition-colors"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

    </aside>
  );
};
