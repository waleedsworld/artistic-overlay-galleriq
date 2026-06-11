
import { useCallback, useEffect, useState } from "react";
import { FAVORITES_CHANGED_EVENT, favoritesStorage } from "@/lib/favorites-storage";

// useFavorites
//
// React binding for favorites-storage. Exposes the current set of favorited
// artwork ids plus a stable toggle callback. The hook subscribes both to our
// same-tab custom event and the browser's cross-tab 'storage' event, so the UI
// reacts no matter where the change originated (another card, the dialog, or a
// second browser tab).
export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(
    () => new Set(favoritesStorage.getAll())
  );

  useEffect(() => {
    const sync = () => setFavorites(new Set(favoritesStorage.getAll()));
    window.addEventListener(FAVORITES_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FAVORITES_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    favoritesStorage.toggle(id);
  }, []);

  const isFavorite = useCallback(
    (id: string) => favorites.has(id),
    [favorites]
  );

  return {
    favorites,
    count: favorites.size,
    isFavorite,
    toggleFavorite,
  };
}
