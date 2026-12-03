// Keeps the login token. localStorage keeps the user logged in after a reload. The Backend sends
// the token in the response body (not as an httpOnly cookie), so this is where it has to live; the
// trade-off is that any script on the page can read it, so never add untrusted scripts.

const STORAGE_KEY = 'localHeroes.token';

type Listener = (token: string | null) => void;
const listeners = new Set<Listener>();

export function getToken(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function setToken(token: string | null): void {
  if (token === null) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, token);
  }
  listeners.forEach((listener) => listener(token));
}

/** Called whenever the token changes (login, logout, or an expired token). Returns unsubscribe. */
export function subscribeToToken(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
