const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:3001');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

export function fetchItems(sessionId) {
  const query =
    sessionId != null
      ? `?sessionId=${encodeURIComponent(sessionId)}`
      : '';
  return request(`/items${query}`);
}

export function postVote({ itemId, choice, sessionId }) {
  return request('/vote', {
    method: 'POST',
    body: JSON.stringify({ itemId, choice, sessionId }),
  });
}

export function fetchResults() {
  return request(`/results?_=${Date.now()}`);
}

export function fetchSessionVotes(sessionId) {
  return request(`/votes?sessionId=${encodeURIComponent(sessionId)}`);
}

export function clearSessionVotes(sessionId) {
  return request('/session', {
    method: 'DELETE',
    body: JSON.stringify({ sessionId }),
  });
}
