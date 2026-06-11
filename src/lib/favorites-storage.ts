
// Favorites storage
//
// Lightweight, dependency-free persistence layer that lets a visitor "favorite"
// individual artworks. Favorites live in localStorage so they survive reloads
// without requiring an account or a backend round-trip. A custom DOM event is
// dispatched on every mutation so that any number of mounted components (gallery
// cards, the lightbox dialog, the favorites counter) stay in sync with a single
// source of truth. Mirrors the shape/style of achievement-storage.ts.

const FAVORITES_KEY = 'lgs-art-favorites';

// Fired whenever the favorites set changes. Components listen for this so a
// heart toggled on a card is reflected instantly inside the open dialog, etc.
export const FAVORITES_CHANGED_EVENT = 'lgs-favorites-changed';

const read = (): string[] => {
  const stored = localStorage.getItem(FAVORITES_KEY);
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    // Guard against malformed data written by an older/other build.
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch (e) {
    console.error('Failed to parse stored favorites:', e);
    return [];
  }
};

const write = (ids: string[]): void => {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  // Notify listeners in this tab (the native 'storage' event only fires across
  // tabs, so we roll our own for same-tab reactivity).
  window.dispatchEvent(new CustomEvent(FAVORITES_CHANGED_EVENT));
};

export const favoritesStorage = {
  getAll: (): string[] => read(),

  isFavorite: (id: string): boolean => read().includes(id),

  count: (): number => read().length,

  // Toggle a single artwork's favorite state and return the new state (true if
  // it is now favorited). Idempotent and safe to call from event handlers.
  toggle: (id: string): boolean => {
    const ids = read();
    const index = ids.indexOf(id);
    if (index === -1) {
      ids.push(id);
      write(ids);
      return true;
    }
    ids.splice(index, 1);
    write(ids);
    return false;
  },

  clear: (): void => {
    localStorage.removeItem(FAVORITES_KEY);
    window.dispatchEvent(new CustomEvent(FAVORITES_CHANGED_EVENT));
  },
};
