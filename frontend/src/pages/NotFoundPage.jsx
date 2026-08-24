import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-primary-fixed text-primary flex items-center justify-center mb-6 shadow-md">
        <span className="material-symbols-outlined text-4xl">travel_explore</span>
      </div>
      <h1 className="font-headline-lg text-4xl sm:text-5xl font-black text-on-surface mb-3">
        404 - Page Not Found
      </h1>
      <p className="text-body-lg text-on-surface-variant max-w-md mb-8">
        The thread, community, or page you are looking for might have been moved or doesn't exist.
      </p>
      <Link
        to="/"
        className="bg-primary hover:bg-primary-container text-on-primary px-8 py-3 rounded-full font-semibold transition-all shadow-md shadow-primary/20"
      >
        Return to Home Feed
      </Link>
    </div>
  );
};
