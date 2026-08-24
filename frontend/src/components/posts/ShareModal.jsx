import React, { useState } from 'react';

export const ShareModal = ({ post, isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!isOpen || !post) return null;

  const postUrl = `${window.location.origin}/p/${post.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(postUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareTwitter = () => {
    const text = encodeURIComponent(`Check out "${post.title}" on RECTO:\n${postUrl}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  };

  const handleShareLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 max-w-md w-full shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-outline hover:text-on-surface p-1 rounded-full hover:bg-surface-container-low transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2">Share Post</h3>
        <p className="text-body-md text-on-surface-variant mb-5">
          Share this thread with your network across your favorite platforms.
        </p>

        {/* Share buttons */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={handleShareTwitter}
            className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border border-outline-variant/40 hover:bg-surface-container-low transition-colors text-on-surface font-medium text-body-md"
          >
            <span className="font-bold text-base">𝕏</span>
            <span>Share to X</span>
          </button>
          <button
            onClick={handleShareLinkedIn}
            className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border border-outline-variant/40 hover:bg-surface-container-low transition-colors text-on-surface font-medium text-body-md"
          >
            <span className="material-symbols-outlined text-primary text-xl">share</span>
            <span>LinkedIn</span>
          </button>
        </div>

        {/* Copy Link Input */}
        <div className="flex items-center gap-2 bg-surface-container-low p-2 rounded-2xl border border-outline-variant/40">
          <input
            type="text"
            readOnly
            value={postUrl}
            className="flex-1 bg-transparent px-2 text-body-md text-on-surface outline-none truncate"
          />
          <button
            onClick={handleCopy}
            className={`px-4 py-2 rounded-xl text-label-md font-semibold transition-all ${
              copied
                ? 'bg-tertiary text-on-tertiary'
                : 'bg-primary text-on-primary hover:bg-primary-container'
            }`}
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>
    </div>
  );
};
