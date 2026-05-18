import { useCallback, useEffect, useState } from 'react';
import { fetchSessionVotes } from '../api';
import { getSessionId, replaceMyVotesCache } from '../session';
import Poster from './Poster';

export default function MyVotesView({ active, refreshKey = 0 }) {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadVotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSessionVotes(getSessionId());
      setVotes(data);
      replaceMyVotesCache(data);
    } catch (err) {
      setError(err.message || 'Could not load your votes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) loadVotes();
    });
    return () => {
      cancelled = true;
    };
  }, [active, refreshKey, loadVotes]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="panel-card w-full max-w-sm h-24 skeleton-shimmer" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-3">
        <p className="text-[#ef4444] text-sm">{error}</p>
        <button type="button" onClick={loadVotes} className="btn-ghost">
          Try again
        </button>
      </div>
    );
  }

  if (votes.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="empty-state max-w-sm">
          <span className="text-4xl block mb-3">🎬</span>
          <p className="text-[#f9fafb] font-medium mb-1">No votes yet</p>
          <p className="text-sm text-[#6b7280]">
            Head to Swipe and rate some movies.
          </p>
        </div>
      </div>
    );
  }

  const yesCount = votes.filter((v) => v.choice === 'yes').length;

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div className="px-4 pt-3 pb-2 shrink-0 flex gap-3">
        <div className="flex-1 panel-card stat-card-yes px-3 py-3 text-center">
          <p className="text-2xl font-bold text-[#4ade80] tabular-nums">{yesCount}</p>
          <p className="text-[10px] text-[#6b7280] uppercase tracking-wider mt-0.5">
            Worth it
          </p>
        </div>
        <div className="flex-1 panel-card stat-card-no px-3 py-3 text-center">
          <p className="text-2xl font-bold text-[#f87171] tabular-nums">
            {votes.length - yesCount}
          </p>
          <p className="text-[10px] text-[#6b7280] uppercase tracking-wider mt-0.5">
            Skip
          </p>
        </div>
      </div>
      <ul className="flex-1 scroll-panel px-4 pb-4 space-y-2.5">
        {votes.map((vote) => (
          <li
            key={vote.itemId}
            className="panel-card panel-card-interactive flex items-center gap-3 p-2.5"
          >
            <div className="w-11 h-[58px] rounded-lg overflow-hidden shrink-0 border border-[#2a2a2a]">
              <Poster
                title={vote.title}
                genre={vote.genre}
                imageUrl={vote.image_url}
                size="list"
                className="w-full h-full"
                imgClassName="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-[#f9fafb] truncate">
                {vote.title}
              </p>
              <p className="text-[11px] text-[#6b7280]">
                {vote.year} · {vote.genre}
              </p>
            </div>
            <span
              className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-base font-bold ${
                vote.choice === 'yes'
                  ? 'bg-[#22c55e]/15 text-[#22c55e] ring-1 ring-[#22c55e]/30'
                  : 'bg-[#ef4444]/15 text-[#ef4444] ring-1 ring-[#ef4444]/30'
              }`}
            >
              {vote.choice === 'yes' ? '✓' : '✗'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
