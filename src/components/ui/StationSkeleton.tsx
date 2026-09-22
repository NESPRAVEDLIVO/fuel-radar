
import React from 'react';

export const StationSkeleton: React.FC = () => {
  return (
    <div className="bg-[#121316] border border-zinc-800/80 rounded-xl p-4 animate-pulse">
      {/* Шапка карточки */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="space-y-2 w-3/4">
          <div className="h-4 bg-zinc-800 rounded w-20" />
          <div className="h-4 bg-zinc-800 rounded w-full" />
        </div>
        <div className="h-5 bg-zinc-800 rounded w-12" />
      </div>

      {/* Колонки цен */}
      <div className="mt-3 pt-3 border-t border-zinc-800/80 flex flex-wrap gap-1.5">
        <div className="h-6 bg-zinc-800 rounded w-20" />
        <div className="h-6 bg-zinc-800 rounded w-20" />
        <div className="h-6 bg-zinc-800 rounded w-24" />
      </div>
    </div>
  );
};