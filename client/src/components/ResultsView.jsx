import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchResults } from '../api';
import MovieDetailModal from './MovieDetailModal';
import Poster from './Poster';
import SortChips from './SortChips';
import { GENRE_COLORS } from '../utils/poster';

function normalize(row) {
  return {
    ...row,
    yes_count: Number(row.yes_count) || 0,
    no_count: Number(row.no_count) || 0,
    total: Number(row.total) || 0,
  };
}

/** |yes − no|; smaller = closer to a 50/50 split (assignment spec). */
function divisiveness(row) {
  return Math.abs(row.yes_count - row.no_count);
}

function sortResults(data, sortBy) {
  const copy = data.map(normalize);

  switch (sortBy) {
    case 'divisive': {
      const voted = copy.filter((r) => r.total > 0);
      return voted.sort((a, b) => {
        const aSpread = divisiveness(a);
        const bSpread = divisiveness(b);
        if (aSpread !== bSpread) return aSpread - bSpread;
        if (b.total !== a.total) return b.total - a.total;
        return a.title.localeCompare(b.title);
      });
    }
    case 'skipped':
      return copy.sort((a, b) => {
        if (a.total !== b.total) return a.total - b.total;
        return a.title.localeCompare(b.title);
      });
    case 'loved':
    default: {
      const voted = copy.filter((r) => r.total > 0);
      return voted.sort((a, b) => {
        if (b.yes_count !== a.yes_count) return b.yes_count - a.yes_count;
        const aPct = a.yes_count / a.total;
        const bPct = b.yes_count / b.total;
        if (bPct !== aPct) return bPct - aPct;
        if (b.total !== a.total) return b.total - a.total;
        return a.title.localeCompare(b.title);
      });
    }
  }
}

export default function ResultsView({ active }) {
  const [results, setResults] = useState([]);
  const [sortBy, setSortBy] = useState('loved');
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [selected, setSelected] = useState(null);

  const loadResults = useCallback(async ({ isRefresh = false } = {}) => {
    if (!isRefresh) setInitialLoading(true);
    if (isRefresh) setRefreshing(true);
    try {
      const data = await fetchResults();
      setResults(data.map(normalize));
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Could not load results');
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!active) return undefined;

    queueMicrotask(() => loadResults());

    const interval = setInterval(() => loadResults({ isRefresh: true }), 15000);
    return () => clearInterval(interval);
  }, [active, loadResults]);

  const sorted = useMemo(() => sortResults(results, sortBy), [results, sortBy]);

  const divisiveNeedsSplit = useMemo(() => {
    if (sortBy !== 'divisive') return false;
    return (
      sorted.length > 0 &&
      !sorted.some((r) => r.yes_count > 0 && r.no_count > 0)
    );
  }, [sortBy, sorted]);

  const stats = useMemo(() => {
    const voted = results.filter((r) => r.total > 0);
    const totalVotes = results.reduce((n, r) => n + r.total, 0);
    return { voted: voted.length, totalVotes };
  }, [results]);

  const handleRefresh = () => {
    loadResults({ isRefresh: true });
  };

  const showList = !initialLoading && !error && stats.totalVotes > 0;

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div className="px-4 pt-3 pb-2 shrink-0 space-y-2">
        <SortChips value={sortBy} onChange={setSortBy} />
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] text-[#6b7280]">
            {stats.totalVotes} vote{stats.totalVotes !== 1 ? 's' : ''} on{' '}
            {stats.voted} movie{stats.voted !== 1 ? 's' : ''}
          </p>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing || initialLoading}
            className="btn-ghost text-[11px] min-h-[32px] px-3 text-[#4ade80] border-[#22c55e]/30 disabled:opacity-40"
          >
            {refreshing ? 'Refreshing…' : '↻ Refresh'}
          </button>
        </div>
        {sortBy === 'skipped' && showList && (
          <p className="text-[10px] text-[#6b7280] text-center">
            Least-voted first — movies with 0 votes have not been swiped yet.
          </p>
        )}
        {divisiveNeedsSplit && (
          <p className="text-[10px] text-amber-400/90 text-center px-1">
            No split opinions yet. Divisive needs both yes and no votes on the
            same movie (try another browser or incognito).
          </p>
        )}
        {lastUpdated && (
          <p className="text-[10px] text-[#4b5563] text-center">
            Updated {lastUpdated.toLocaleTimeString()} · auto-refresh 15s
          </p>
        )}
      </div>

      <div className="flex-1 scroll-panel px-4 pb-4">
        {initialLoading && (
          <div className="space-y-3 py-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="panel-card h-24 skeleton-shimmer" />
            ))}
          </div>
        )}

        {!initialLoading && error && (
          <div className="text-center py-10 space-y-3">
            <p className="text-[#ef4444]">{error}</p>
            <button type="button" onClick={handleRefresh} className="btn-ghost">
              Try again
            </button>
          </div>
        )}

        {!initialLoading && !error && stats.totalVotes === 0 && (
          <div className="empty-state mt-4">
            <p className="text-4xl mb-3">📊</p>
            <p className="text-[#f9fafb] font-medium mb-1">No votes yet</p>
            <p className="text-sm text-[#6b7280]">
              Swipe on some movies first — results will show up here.
            </p>
          </div>
        )}

        {showList && (
          <ul
            className={`space-y-3 transition-opacity ${
              refreshing ? 'opacity-60' : 'opacity-100'
            }`}
          >
            {sorted.map((item, index) => {
              const hasVotes = item.total > 0;
              const yesPct = hasVotes
                ? Math.round((item.yes_count / item.total) * 100)
                : 0;
              const noPct = hasVotes ? 100 - yesPct : 0;
              const accent = GENRE_COLORS[item.genre] || '333333';
              const rank = index + 1;
              const rankClass =
                rank === 1
                  ? 'rank-badge-gold'
                  : rank === 2
                    ? 'rank-badge-silver'
                    : rank === 3
                      ? 'rank-badge-bronze'
                      : '';

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="panel-card panel-card-interactive flex gap-3 p-3 w-full text-left"
                  >
                  <div className="relative w-[56px] shrink-0">
                    <span
                      className={`rank-badge absolute -top-1.5 -left-1.5 z-10 ${rankClass}`}
                    >
                      {rank}
                    </span>
                    <div
                      className="w-[56px] h-[76px] rounded-lg overflow-hidden border-2"
                      style={{ borderColor: `#${accent}55` }}
                    >
                      <Poster
                        title={item.title}
                        genre={item.genre}
                        imageUrl={item.image_url}
                        size="list"
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-0.5">
                      <h2 className="font-semibold text-[#f9fafb] text-sm leading-snug line-clamp-2">
                        {item.title}
                        <span className="text-[#6b7280] font-normal">
                          {' '}
                          ({item.year})
                        </span>
                      </h2>
                      <span
                        className={`text-sm font-bold shrink-0 tabular-nums ${
                          !hasVotes
                            ? 'text-[#6b7280]'
                            : yesPct >= 50
                              ? 'text-[#22c55e]'
                              : 'text-[#9ca3af]'
                        }`}
                      >
                        {hasVotes ? `${yesPct}% ✓` : '—'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6b7280] mb-2">{item.genre}</p>
                    <div className="h-2 rounded-full overflow-hidden flex bg-[#252525] mb-1.5 ring-1 ring-white/[0.04]">
                      {hasVotes && yesPct > 0 && (
                        <div
                          className="bg-[#22c55e] h-full transition-all duration-300"
                          style={{ width: `${yesPct}%` }}
                        />
                      )}
                      {hasVotes && noPct > 0 && (
                        <div
                          className="bg-[#ef4444] h-full transition-all duration-300"
                          style={{ width: `${noPct}%` }}
                        />
                      )}
                    </div>
                    <p className="text-[11px] text-[#6b7280]">
                      {hasVotes ? (
                        <>
                          {item.total} vote{item.total !== 1 ? 's' : ''} ·{' '}
                          {item.yes_count} yes / {item.no_count} no
                        </>
                      ) : (
                        'Not voted yet'
                      )}
                    </p>
                  </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {selected && (
        <MovieDetailModal item={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
