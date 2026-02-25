"use client";

import { useLocalStorage } from "./useLocalStorage";
import type { FavoriteCity } from "@/types/weather";

const MAX_FAVORITES = 5;
const MAX_RECENT = 3;

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<FavoriteCity[]>("wf_favorites", []);
  const [recentSearches, setRecentSearches] = useLocalStorage<FavoriteCity[]>("wf_recent", []);

  function isFavorite(lat: number, lon: number): boolean {
    return favorites.some((f) => Math.abs(f.lat - lat) < 0.01 && Math.abs(f.lon - lon) < 0.01);
  }

  function toggleFavorite(city: FavoriteCity) {
    if (isFavorite(city.lat, city.lon)) {
      setFavorites((prev) => prev.filter((f) => !(Math.abs(f.lat - city.lat) < 0.01 && Math.abs(f.lon - city.lon) < 0.01)));
    } else {
      if (favorites.length >= MAX_FAVORITES) return;
      setFavorites((prev) => [...prev, city]);
    }
  }

  function addRecentSearch(city: FavoriteCity) {
    setRecentSearches((prev) => {
      const filtered = prev.filter((r) => !(Math.abs(r.lat - city.lat) < 0.01 && Math.abs(r.lon - city.lon) < 0.01));
      return [city, ...filtered].slice(0, MAX_RECENT);
    });
  }

  function removeRecentSearch(lat: number, lon: number) {
    setRecentSearches((prev) => prev.filter((r) => !(Math.abs(r.lat - lat) < 0.01 && Math.abs(r.lon - lon) < 0.01)));
  }

  function clearRecentSearches() {
    setRecentSearches([]);
  }

  return {
    favorites,
    recentSearches,
    isFavorite,
    toggleFavorite,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    canAddFavorite: favorites.length < MAX_FAVORITES,
  };
}
