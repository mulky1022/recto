import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { communityService } from '../services/communityService';
import { postService } from '../services/postService';

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const [featuredCommunities, setFeaturedCommunities] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);

  useEffect(() => {
    const loadLandingData = async () => {
      try {
        const [comms, postFeed] = await Promise.all([
          communityService.getCommunities(),
          postService.getPosts({ pageSize: 3, feedType: 'popular' }),
        ]);
        setFeaturedCommunities(comms.slice(0, 3));
        setRecentPosts(postFeed.posts.slice(0, 3));
      } catch (err) {
        console.error('Failed to load landing data:', err);
      }
    };
    loadLandingData();
  }, []);

  return (
    <div className="min-h-screen bg-background text-on-surface font-sans selection:bg-primary-fixed selection:text-on-primary-fixed">
      
      {/* Landing Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-surface-container-lowest/80 backdrop-blur-md border-b border-outline-variant/30 h-16">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold text-lg">
              R
            </div>
            <span className="text-2xl font-black tracking-tight text-primary font-headline-lg">RECTO</span>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/"
                className="bg-primary text-on-primary px-5 py-2 rounded-full font-label-md text-label-md font-semibold hover:bg-primary-container transition-colors shadow-sm"
              >
                Go to Feed
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-on-surface hover:text-primary font-label-md text-label-md font-medium transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="bg-primary text-on-primary px-5 py-2 rounded-full font-label-md text-label-md font-semibold hover:bg-primary-container transition-colors shadow-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section matching Stitch Landing Page */}
      <section className="pt-32 pb-20 px-6 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-fixed text-primary font-label-md text-xs font-semibold mb-6 shadow-sm">
          <span className="material-symbols-outlined text-sm">sparkles</span>
          <span>A New Paradigm in Community Discussions</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-on-surface tracking-tight leading-[1.1] mb-6 font-display-lg">
          Share ideas. <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-primary-container">
            Join communities.
          </span> <br />
          Be heard.
        </h1>

        <p className="text-lg sm:text-xl text-on-surface-variant max-w-2xl mx-auto mb-10 leading-relaxed font-body-lg">
          RECTO is the community-first social platform engineered for developers, designers, and innovators. Fast discussions, no clutter, pure exchange of knowledge.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to={isAuthenticated ? "/" : "/register"}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md text-base font-bold transition-all duration-200 shadow-xl shadow-primary/25 hover:shadow-2xl hover:scale-[1.02]"
          >
            Get Started Free
          </Link>
          <Link
            to="/explore"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-surface-container-lowest border border-outline-variant/40 hover:border-primary text-on-surface font-label-md text-base font-semibold transition-all duration-200"
          >
            Explore Public Hubs
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-8 shadow-sm hover:border-primary/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-2xl">bolt</span>
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-3">High-Velocity Discussions</h3>
            <p className="text-on-surface-variant text-body-md leading-relaxed">
              Experience responsive nested comment hierarchies with instant optimistic updates and real-time alerts.
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-8 shadow-sm hover:border-primary/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-secondary-fixed text-secondary flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-2xl">hub</span>
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-3">Curated Interest Hubs</h3>
            <p className="text-on-surface-variant text-body-md leading-relaxed">
              Find deep-dive channels dedicated to design systems, front-end architecture, AI models, and startups.
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-8 shadow-sm hover:border-primary/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-tertiary-fixed text-tertiary flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-2xl">verified_user</span>
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-3">Creator Profiles & Identity</h3>
            <p className="text-on-surface-variant text-body-md leading-relaxed">
              Build your technical credibility with verified handles, curated portfolios, and bookmarkable threads.
            </p>
          </div>

        </div>
      </section>

      {/* Featured Communities */}
      {featuredCommunities.length > 0 && (
        <section className="py-16 px-6 max-w-7xl mx-auto bg-surface-container-low/40 rounded-3xl my-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-on-surface mb-3 font-headline-lg">Trending Communities</h2>
            <p className="text-on-surface-variant text-body-md">
              Join thousands of experts already collaborating inside active hubs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCommunities.map((c) => (
              <Link
                key={c.id}
                to={`/c/${c.slug}`}
                className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-6 hover:border-primary transition-all shadow-sm group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <img src={c.icon} alt={c.name} className="w-12 h-12 rounded-2xl object-cover border border-outline-variant/30" />
                  <div>
                    <h4 className="font-bold text-on-surface group-hover:text-primary transition-colors">r/{c.name}</h4>
                    <p className="text-xs text-outline">{c.member_count.toLocaleString()} members</p>
                  </div>
                </div>
                <p className="text-sm text-on-surface-variant line-clamp-2">{c.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-outline-variant/30 py-12 px-6 max-w-7xl mx-auto mt-20">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-outline">
          <div className="flex items-center gap-2">
            <span className="font-bold text-primary text-lg">RECTO</span>
            <span>— The Modern Social Forum</span>
          </div>
          <div className="flex gap-6">
            <Link to="/explore" className="hover:text-on-surface">Explore</Link>
            <Link to="/communities" className="hover:text-on-surface">Communities</Link>
            <Link to="/login" className="hover:text-on-surface">Log In</Link>
            <Link to="/register" className="hover:text-on-surface">Register</Link>
          </div>
          <p>© 2026 RECTO. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
};
