import React from 'react';

export default function MatchBadge({ score, recommendation, size = 'md' }) {
  const numScore = parseFloat(score) || 0;

  let colorClasses = 'bg-rose-50 text-rose-700 border-rose-200';
  let badgeColor = 'bg-rose-500';

  if (numScore >= 75) {
    colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    badgeColor = 'bg-emerald-500';
  } else if (numScore >= 50) {
    colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
    badgeColor = 'bg-amber-500';
  }

  const isSmall = size === 'sm';

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${colorClasses} font-semibold ${isSmall ? 'text-xs' : 'text-sm'}`}>
      <span className={`w-2 h-2 rounded-full ${badgeColor}`}></span>
      <span>{numScore.toFixed(0)}% Match</span>
      {recommendation && <span className="text-xs opacity-75 font-normal">({recommendation})</span>}
    </div>
  );
}
