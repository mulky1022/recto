import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { RightSidebar } from '../components/common/RightSidebar';
import { BottomNav } from '../components/common/BottomNav';
import { PostComposerModal } from '../components/common/PostComposerModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export const MainLayout = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useNotification();
  const location = useLocation();

  const [isPostComposerOpen, setIsPostComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const handleOpenComposer = (postToEdit = null) => {
    if (!isAuthenticated) {
      showToast('Please log in to create a post', 'info');
      return;
    }
    setEditingPost(postToEdit);
    setIsPostComposerOpen(true);
  };

  const isFullWidthPage = location.pathname.startsWith('/messages') || location.pathname.startsWith('/settings');

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col font-sans transition-colors duration-200">
      
      {/* Top Navbar */}
      <Navbar onOpenPostComposer={() => handleOpenComposer()} />

      {/* Main Container */}
      <div className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 lg:pb-10 flex gap-6 lg:gap-8">
        
        {/* Left Sidebar */}
        <Sidebar onOpenPostComposer={() => handleOpenComposer()} />

        {/* Center Main Content */}
        <main className={`flex-1 min-w-0 ${isFullWidthPage ? 'max-w-full' : ''}`}>
          <Outlet context={{ onOpenComposer: handleOpenComposer }} />
        </main>

        {/* Right Sidebar (Hidden on full-width views or small screens) */}
        {!isFullWidthPage && <RightSidebar />}

      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav onOpenPostComposer={() => handleOpenComposer()} />

      {/* Post Composer Modal */}
      <PostComposerModal
        isOpen={isPostComposerOpen}
        onClose={() => {
          setIsPostComposerOpen(false);
          setEditingPost(null);
        }}
        editingPost={editingPost}
        onPostCreated={(post) => {
          // Trigger custom event so feeds can prepend new post
          window.dispatchEvent(new CustomEvent('recto_post_created', { detail: post }));
        }}
      />

    </div>
  );
};
