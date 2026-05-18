import { useState } from 'react';
import SwipeView from './components/SwipeView';
import ResultsView from './components/ResultsView';
import MyVotesView from './components/MyVotesView';

const TABS = [
  { id: 'swipe', label: 'Swipe', icon: '🎬' },
  { id: 'results', label: 'Results', icon: '📊' },
  { id: 'myvotes', label: 'My Votes', icon: '✓' },
];

const TAB_META = {
  swipe: { title: 'Movie Matchup', subtitle: 'Swipe right if it’s worth your time' },
  results: { title: 'Global Results', subtitle: 'See what everyone thinks' },
  myvotes: { title: 'My Votes', subtitle: 'Your picks this session' },
};

export default function App() {
  const [tab, setTab] = useState('swipe');
  const [swipeEpoch, setSwipeEpoch] = useState(0);
  const meta = TAB_META[tab];

  const handleSessionRestart = () => {
    setSwipeEpoch((n) => n + 1);
  };

  return (
    <div className="h-full flex flex-col max-w-[430px] mx-auto app-shell">
      <header className="shrink-0 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-white/[0.06] bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#4ade80] via-[#22c55e] to-[#15803d] flex items-center justify-center text-xl shadow-lg shadow-[#22c55e]/25 shrink-0 ring-1 ring-white/10">
            🍿
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-[1.05rem] font-bold text-[#f9fafb] leading-tight tracking-tight truncate">
              {meta.title}
            </h1>
            <p className="text-xs text-[#9ca3af] truncate mt-0.5">{meta.subtitle}</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {tab === 'swipe' && (
          <SwipeView
            key={swipeEpoch}
            onGoToResults={() => setTab('results')}
            onSessionRestart={handleSessionRestart}
          />
        )}
        {tab === 'results' && <ResultsView active={tab === 'results'} />}
        {tab === 'myvotes' && (
          <MyVotesView active={tab === 'myvotes'} refreshKey={swipeEpoch} />
        )}
      </main>

      <nav className="shrink-0 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 border-t border-white/[0.06] bg-[#0a0a0a]/90 backdrop-blur-md">
        <div className="flex gap-1 p-1 rounded-2xl bg-[#111111] border border-[#2a2a2a]">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-[#1f1f1f] text-[#22c55e] shadow-sm ring-1 ring-white/[0.08]'
                    : 'text-[#6b7280] hover:text-[#9ca3af]'
                }`}
              >
                <span className="text-lg leading-none">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
