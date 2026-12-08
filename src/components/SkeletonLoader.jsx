import React from 'react';

export default function SkeletonLoader({ type = 'card', count = 1 }) {
  const items = Array.from({ length: count });

  if (type === 'gauge') {
    return (
      <div className="glass-panel rounded-3xl p-6 space-y-4 animate-in fade-in duration-200">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-4 w-28 rounded-lg skeleton-shimmer" />
            <div className="h-6 w-44 rounded-xl skeleton-shimmer" />
          </div>
          <div className="h-8 w-24 rounded-full skeleton-shimmer" />
        </div>
        <div className="h-64 w-full rounded-2xl skeleton-shimmer" />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="h-12 rounded-2xl skeleton-shimmer" />
          <div className="h-12 rounded-2xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-3 animate-in fade-in duration-200">
        {items.map((_, i) => (
          <div key={i} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="space-y-2 flex-1">
              <div className="h-4 w-1/3 rounded-lg skeleton-shimmer" />
              <div className="h-3 w-1/2 rounded-md skeleton-shimmer" />
            </div>
            <div className="h-8 w-16 rounded-xl skeleton-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  // Default card
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {items.map((_, i) => (
        <div key={i} className="glass-panel rounded-3xl p-6 space-y-3">
          <div className="h-5 w-40 rounded-xl skeleton-shimmer" />
          <div className="h-20 w-full rounded-2xl skeleton-shimmer" />
          <div className="flex justify-between pt-2">
            <div className="h-4 w-24 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-16 rounded-lg skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}
