import { useCallback, useEffect, useRef, useState } from 'react';
import TinderCard from 'react-tinder-card';
import {
  clearSessionVotes,
  fetchItems,
  fetchSessionVotes,
  postVote,
} from '../api';
import {
  getSessionId,
  replaceMyVotesCache,
  resetLocalSession,
  saveMyVote,
} from '../session';
import MovieCard from './MovieCard';
import SkeletonCard from './SkeletonCard';
import ProgressBar from './ProgressBar';

export default function SwipeView({ onGoToResults, onSessionRestart }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [error, setError] = useState(null);
  const [voteProgress, setVoteProgress] = useState({ done: 0, total: 0 });
  const [topEnterToken, setTopEnterToken] = useState(0);
  const [restarting, setRestarting] = useState(false);
  const [voteError, setVoteError] = useState(null);
  const [recoverKey, setRecoverKey] = useState(0);

  const topCardRef = useRef(null);
  const stackRef = useRef(null);
  const rafRef = useRef(null);
  const currentIndexRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const votePromiseRef = useRef(null);
  const sessionId = useRef(getSessionId());

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  const readDragX = useCallback(() => {
    const el = stackRef.current?.querySelector('.tinder-card-root');
    if (!el) return 0;
    const transform = window.getComputedStyle(el).transform;
    if (!transform || transform === 'none') return 0;
    return new DOMMatrix(transform).m41;
  }, []);

  const startDragTracking = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const loop = () => {
      setDragX(readDragX());
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();
  }, [readDragX]);

  const stopDragTracking = useCallback((force = false) => {
    if (isAnimatingRef.current && !force) return;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (force) setDragX(0);
  }, []);

  useEffect(() => () => stopDragTracking(), [stopDragTracking]);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [remaining, sessionVotes] = await Promise.all([
      fetchItems(sessionId.current),
      fetchSessionVotes(sessionId.current),
    ]);
    replaceMyVotesCache(sessionVotes);
    setItems(remaining);
    setVoteProgress({
      done: sessionVotes.length,
      total: sessionVotes.length + remaining.length,
    });
    return remaining;
  }, []);

  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;
      loadMovies()
        .catch((err) => {
          if (!cancelled) {
            setError(
              err.message ||
                'Could not load movies. Is the server running on port 3001?'
            );
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [loadMovies]);

  const restartSession = useCallback(async () => {
    if (restarting) return;

    const confirmed = window.confirm(
      'Start a new session? Your swipes and My Votes will reset so you can test from the beginning.'
    );
    if (!confirmed) return;

    setRestarting(true);
    setError(null);

    try {
      await clearSessionVotes(sessionId.current).catch(() => {});
      resetLocalSession();
      onSessionRestart?.();
    } catch (err) {
      setError(err.message || 'Could not restart session');
      setRestarting(false);
    }
  }, [onSessionRestart, restarting]);

  const total = items.length;
  const finished = !loading && voteProgress.total > 0 && currentIndex >= total;

  const submitVote = useCallback(async (item, choice) => {
    try {
      await postVote({
        itemId: item.id,
        choice,
        sessionId: sessionId.current,
      });
      saveMyVote({
        itemId: item.id,
        choice,
        title: item.title,
        year: item.year,
        genre: item.genre,
        image_url: item.image_url,
      });
      setVoteError(null);
      return true;
    } catch (err) {
      setVoteError(err.message || 'Vote not saved. Check your connection.');
      return false;
    }
  }, []);

  const advanceStack = useCallback(() => {
    const next = currentIndexRef.current + 1;
    currentIndexRef.current = next;
    setCurrentIndex(next);
    setTopEnterToken((t) => t + 1);
    setDragX(0);
    isAnimatingRef.current = false;
    stopDragTracking(true);
  }, [stopDragTracking]);

  const handleSwipe = useCallback(
    (direction) => {
      if (isAnimatingRef.current) return;
      isAnimatingRef.current = true;

      const idx = currentIndexRef.current;
      const item = items[idx];
      if (!item) {
        isAnimatingRef.current = false;
        return;
      }

      const choice = direction === 'right' ? 'yes' : 'no';
      votePromiseRef.current = submitVote(item, choice);
      startDragTracking();
    },
    [items, submitVote, startDragTracking]
  );

  const handleCardLeft = useCallback(async () => {
    const pending = votePromiseRef.current;
    const ok = pending ? await pending : false;
    votePromiseRef.current = null;

    if (ok) {
      advanceStack();
      return;
    }

    setVoteError((msg) => msg || 'Vote not saved. Swipe again to retry.');
    isAnimatingRef.current = false;
    setRecoverKey((k) => k + 1);
    stopDragTracking(true);
  }, [advanceStack, stopDragTracking]);

  const swipe = useCallback(
    async (direction) => {
      if (isAnimatingRef.current) return;

      const idx = currentIndexRef.current;
      const item = items[idx];
      if (!item) return;

      const choice = direction === 'right' ? 'yes' : 'no';
      isAnimatingRef.current = true;
      const ok = await submitVote(item, choice);
      if (!ok) {
        isAnimatingRef.current = false;
        return;
      }

      votePromiseRef.current = Promise.resolve(true);
      startDragTracking();
      topCardRef.current?.swipe?.(direction);
    },
    [items, submitVote, startDragTracking]
  );

  const visible = items.slice(currentIndex, currentIndex + 3);
  const topItem = visible[visible.length - 1];

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-4">
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
        <div className="empty-state max-w-sm">
          <span className="text-4xl block mb-3">⚠️</span>
          <p className="text-[#ef4444] font-medium mb-2">{error}</p>
          <p className="text-sm text-[#9ca3af]">
            Run <code className="text-[#f9fafb]">npm run dev</code> from the project
            root (starts API + client).
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-ghost"
        >
          Retry
        </button>
      </div>
    );
  }

  if (total === 0) {
    if (voteProgress.done > 0) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-5">
          <div className="empty-state max-w-sm">
            <span className="text-5xl block mb-3">🏆</span>
            <h2 className="text-xl font-bold text-[#f9fafb] mb-2">All done!</h2>
            <p className="text-sm text-[#9ca3af] leading-relaxed">
              You&apos;ve rated all {voteProgress.done} movies in your queue. See
              how your picks compare to everyone else.
            </p>
          </div>
          <button type="button" onClick={onGoToResults} className="btn-primary">
            View Results
          </button>
          <RestartButton onClick={restartSession} loading={restarting} />
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
        <div className="empty-state max-w-sm">
          <span className="text-4xl block mb-3">🎞️</span>
          <p className="text-[#f9fafb] font-medium mb-2">No movies in the database</p>
          <p className="text-sm text-[#9ca3af]">
            Run <code className="text-[#f9fafb]">npm run seed</code> from the project root.
          </p>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-5">
        <div className="empty-state max-w-sm">
          <span className="text-5xl block mb-3">🏆</span>
          <h2 className="text-xl font-bold text-[#f9fafb] mb-2">All done!</h2>
          <p className="text-sm text-[#9ca3af] leading-relaxed">
            You&apos;ve rated all {voteProgress.total} movies. See how your picks
            compare to everyone else.
          </p>
        </div>
        <button type="button" onClick={onGoToResults} className="btn-primary">
          View Results
        </button>
        <RestartButton onClick={restartSession} loading={restarting} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center px-4 pt-3 pb-3 min-h-0">
      <div className="w-full flex items-center justify-between gap-2 mb-2.5 px-0.5">
        <p className="text-[11px] text-[#6b7280] text-center flex-1">
          Drag the card or tap ✗ / ✓
        </p>
        <RestartButton onClick={restartSession} loading={restarting} compact />
      </div>
      {voteError && (
        <p
          className="w-full max-w-[390px] mb-2 px-3 py-2 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/30 text-[#fca5a5] text-xs text-center"
          role="alert"
        >
          {voteError}
        </p>
      )}
      <div
        ref={stackRef}
        className="relative w-full max-w-[390px] h-[min(calc(100dvh-268px),600px)] shrink-0"
        onPointerDown={startDragTracking}
        onPointerUp={stopDragTracking}
        onPointerLeave={stopDragTracking}
        onPointerCancel={stopDragTracking}
      >
        {visible.map((item, stackIndex) => {
          const isTop = item.id === topItem?.id;
          const depth = visible.length - 1 - stackIndex;
          const scale = 1 - depth * 0.05;
          const translateY = depth * 14;

          if (!isTop) {
            return (
              <div
                key={item.id}
                className="card-stack-behind absolute inset-0 w-full h-full pointer-events-none"
                style={{
                  zIndex: stackIndex,
                  transform: `scale(${scale}) translateY(${translateY}px)`,
                  opacity: 0.92 - depth * 0.08,
                }}
              >
                <MovieCard item={item} />
              </div>
            );
          }

          return (
            <TinderCard
              key={`top-${item.id}-${recoverKey}`}
              ref={topCardRef}
              className="absolute inset-0 w-full h-full tinder-card-root"
              style={{ zIndex: 10 }}
              flickOnSwipe
              onSwipe={handleSwipe}
              onCardLeftScreen={handleCardLeft}
              preventSwipe={['up', 'down']}
              swipeRequirementType="position"
              swipeThreshold={60}
            >
              <div
                className={`w-full h-full ${
                  topEnterToken > 0 ? 'card-stack-top-enter' : ''
                }`}
              >
                <MovieCard item={item} dragX={dragX} />
              </div>
            </TinderCard>
          );
        })}

        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-between px-3 z-30"
          style={{ opacity: Math.min(Math.abs(dragX) / 90, 0.85) }}
          aria-hidden
        >
          <span
            className="text-[#ef4444] font-black text-lg tracking-widest drop-shadow-lg transition-opacity duration-75"
            style={{ opacity: dragX < -15 ? 1 : 0 }}
          >
            NO
          </span>
          <span
            className="text-[#22c55e] font-black text-lg tracking-widest drop-shadow-lg transition-opacity duration-75"
            style={{ opacity: dragX > 15 ? 1 : 0 }}
          >
            YES
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-12 mt-5 shrink-0 relative z-10">
        <button
          type="button"
          aria-label="Vote no"
          onClick={() => swipe('left')}
          className="btn-vote btn-vote-no"
          style={{ transform: dragX < -30 ? 'scale(1.06)' : undefined }}
        >
          <span className="btn-vote-ring">✗</span>
          <span className="text-[11px] font-semibold text-[#f87171] uppercase tracking-wide">
            Skip
          </span>
        </button>
        <button
          type="button"
          aria-label="Vote yes"
          onClick={() => swipe('right')}
          className="btn-vote btn-vote-yes"
          style={{ transform: dragX > 30 ? 'scale(1.06)' : undefined }}
        >
          <span className="btn-vote-ring">✓</span>
          <span className="text-[11px] font-semibold text-[#4ade80] uppercase tracking-wide">
            Yes
          </span>
        </button>
      </div>

      <ProgressBar
        current={voteProgress.done + currentIndex}
        total={voteProgress.total}
        className="mt-4"
      />
    </div>
  );
}

function RestartButton({ onClick, loading, compact = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={`btn-ghost disabled:opacity-50 ${compact ? 'text-[11px] min-h-[32px] px-3' : ''}`}
    >
      {loading ? 'Restarting…' : 'Start over'}
    </button>
  );
}
