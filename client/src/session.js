import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'swipe_session_id';
const VOTES_KEY = 'swipe_my_votes';

export function getSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = uuidv4();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function getMyVotes() {
  try {
    return JSON.parse(localStorage.getItem(VOTES_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveMyVote(vote) {
  const votes = getMyVotes().filter((v) => v.itemId !== vote.itemId);
  votes.unshift(vote);
  localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
}

/** Clears local votes and issues a new session id. */
export function resetLocalSession() {
  localStorage.removeItem(VOTES_KEY);
  localStorage.removeItem(SESSION_KEY);
  return getSessionId();
}

/** Optional offline cache — server is the source of truth for votes. */
export function replaceMyVotesCache(votes) {
  localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
}
