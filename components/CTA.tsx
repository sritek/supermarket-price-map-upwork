'use client';

import { useState } from 'react';

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
  }
}

export default function CTA() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const trackEvent = (eventName: string) => {
    if (typeof window !== 'undefined' && window.plausible) {
      window.plausible(eventName);
    }
  };

  const handleExpand = () => {
    setIsExpanded(true);
    trackEvent('cta_click');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    trackEvent('cta_submit');

    // Simulate submission delay (in production, this would POST to an API)
    await new Promise((resolve) => setTimeout(resolve, 800));

    setSubmitted(true);
    setIsLoading(false);
  };

  const handleClose = () => {
    setIsExpanded(false);
    setEmail('');
  };

  if (submitted) {
    return (
      <div className="fixed bottom-6 right-6 z-40">
        <div className="bg-white rounded-xl shadow-lg border border-stone-200 px-5 py-4 max-w-xs">
          <div className="flex items-center gap-2 text-green-600">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span className="font-medium text-sm">Thanks for your interest!</span>
          </div>
        </div>
      </div>
    );
  }

  if (isExpanded) {
    return (
      <div className="fixed bottom-6 right-6 z-40">
        <div className="bg-white rounded-xl shadow-lg border border-stone-200 p-5 w-72">
          <div className="flex items-start justify-between mb-3">
            <h3 className="font-semibold text-stone-900 text-sm">
              Want more products?
            </h3>
            <button
              onClick={handleClose}
              className="text-stone-400 hover:text-stone-600 transition-colors -mt-1 -mr-1 p-1"
              aria-label="Close"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-xs text-stone-500 mb-4">
            Leave your email to be notified when we add more product comparisons.
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent
                         placeholder:text-stone-400"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 
                         rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50
                         disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spinner" />
                  Submitting...
                </>
              ) : (
                'Notify me'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <button
        onClick={handleExpand}
        className="cta-pulse bg-white rounded-full shadow-lg border border-stone-200 
                   px-5 py-3 flex items-center gap-2 hover:shadow-xl transition-shadow
                   group"
      >
        <span className="text-sm font-medium text-stone-700 group-hover:text-stone-900">
          Interested in more?
        </span>
        <svg
          className="w-4 h-4 text-green-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>
    </div>
  );
}
