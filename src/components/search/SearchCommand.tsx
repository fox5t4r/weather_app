"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Search, MapPin, Star, Clock, X, Trash2 } from "lucide-react";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import type { GeocodingResult, FavoriteCity } from "@/types/weather";
import { useFavorites } from "@/hooks/useFavorites";

interface SearchCommandProps {
  onSelect: (city: FavoriteCity) => void;
  currentCity?: string;
}

export default function SearchCommand({ onSelect, currentCity }: SearchCommandProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { favorites, recentSearches, isFavorite, toggleFavorite, addRecentSearch, removeRecentSearch, clearRecentSearches } = useFavorites();

  // Ctrl+K / `/` 단축키로 검색창 열기
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const searchCities = useCallback(async (q: string) => {
    if (q.trim().length < 1) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error("검색 실패");
      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchCities(query), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, searchCities]);

  function handleSelect(city: FavoriteCity) {
    addRecentSearch(city);
    onSelect(city);
    setIsOpen(false);
    setQuery("");
    setResults([]);
  }

  function handleToggleFavorite(e: React.MouseEvent, city: FavoriteCity) {
    e.stopPropagation();
    toggleFavorite(city);
  }

  const showDefaultList = query.trim().length === 0;

  return (
    <>
      {/* 검색 트리거 버튼 */}
      <button
        onClick={() => setIsOpen(true)}
        className="glass-card flex w-full items-center gap-3 px-4 py-3 text-left transition-all duration-200 hover:bg-white/20 active:scale-[0.99]"
        aria-label="도시 검색 (Ctrl+K)"
      >
        <Search className="h-4 w-4 shrink-0" style={{ color: "var(--text-secondary)" }} />
        <span className="flex-1 text-sm" style={{ color: currentCity ? "var(--text-primary)" : "var(--text-muted)" }}>
          {currentCity ?? "도시를 검색하세요..."}
        </span>
        <kbd
          className="hidden rounded px-1.5 py-0.5 text-xs sm:inline-flex"
          style={{ color: "var(--text-muted)", border: "1px solid var(--glass-border)" }}
        >
          Ctrl K
        </kbd>
      </button>

      {/* 검색 팔레트 오버레이 */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setIsOpen(false); }}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
            style={{ background: "rgba(15,20,40,0.92)", border: "1px solid rgba(255,255,255,0.15)" }}
          >
            <Command shouldFilter={false}>
              {/* 검색 입력 행 — 돋보기 + input + X 버튼을 한 줄로 직접 구성 */}
              <div
                className="flex items-center gap-2 border-b px-4"
                style={{ borderColor: "rgba(255,255,255,0.1)", height: "52px" }}
              >
                <Search className="h-4 w-4 shrink-0 text-white/50" aria-hidden="true" />
                <input
                  autoFocus
                  placeholder="도시명 검색 (예: 서울, Tokyo, New York)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none border-none"
                  aria-label="도시 검색"
                />
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white/40 transition-colors hover:bg-white/10 hover:text-white/80"
                  aria-label="검색창 닫기"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <CommandList className="max-h-80 overflow-y-auto">
                {isSearching && (
                  <div className="py-6 text-center text-sm text-white/50">검색 중...</div>
                )}

                {!isSearching && query.trim().length > 0 && results.length === 0 && (
                  <div className="py-6 text-center text-sm text-white/50">
                    검색 결과가 없습니다.
                  </div>
                )}

                {/* 검색 결과 */}
                {!isSearching && results.length > 0 && (
                  <CommandGroup heading={<span className="text-xs text-white/40 uppercase tracking-wider">검색 결과</span>}>
                    {results.map((result, idx) => {
                      const city: FavoriteCity = {
                        name: result.name,
                        localName: result.localName,
                        country: result.country,
                        state: result.state,
                        lat: result.lat,
                        lon: result.lon,
                      };
                      const favorited = isFavorite(result.lat, result.lon);
                      return (
                        <CommandItem
                          key={`${result.lat}-${result.lon}-${idx}`}
                          onSelect={() => handleSelect(city)}
                          className="flex items-center justify-between px-3 py-2.5 cursor-pointer rounded-lg text-white/80 hover:bg-white/10 hover:text-white aria-selected:bg-white/10"
                        >
                          <div className="flex items-center gap-2.5">
                            <MapPin className="h-4 w-4 shrink-0 text-white/40" />
                            <div>
                              <span className="font-medium">{result.localName || result.name}</span>
                              <span className="ml-1.5 text-xs text-white/40">
                                {result.state ? `${result.state}, ` : ""}{result.country}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => handleToggleFavorite(e, city)}
                            className="ml-2 p-1 rounded transition-colors hover:bg-white/10"
                            aria-label={favorited ? "즐겨찾기 해제" : "즐겨찾기 추가"}
                          >
                            <Star
                              className="h-4 w-4"
                              fill={favorited ? "#FF9F43" : "none"}
                              stroke={favorited ? "#FF9F43" : "currentColor"}
                            />
                          </button>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                )}

                {/* 기본 목록 (검색어 없을 때) */}
                {showDefaultList && (
                  <>
                    {favorites.length > 0 && (
                      <CommandGroup heading={<span className="text-xs text-white/40 uppercase tracking-wider">즐겨찾기</span>}>
                        {favorites.map((city) => (
                          <CommandItem
                            key={`fav-${city.lat}-${city.lon}`}
                            onSelect={() => handleSelect(city)}
                            className="flex items-center justify-between px-3 py-2.5 cursor-pointer rounded-lg text-white/80 hover:bg-white/10 hover:text-white aria-selected:bg-white/10"
                          >
                            <div className="flex items-center gap-2.5">
                              <Star className="h-4 w-4 shrink-0 text-yellow-400" fill="#FF9F43" />
                              <span className="font-medium">{city.localName || city.name}</span>
                              <span className="text-xs text-white/40">{city.country}</span>
                            </div>
                            <button
                              onClick={(e) => handleToggleFavorite(e, city)}
                              className="ml-2 p-1 rounded transition-colors hover:bg-white/10 text-white/40 hover:text-white/80"
                              aria-label="즐겨찾기 해제"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}

                    {favorites.length > 0 && recentSearches.length > 0 && (
                      <CommandSeparator className="bg-white/10" />
                    )}

                    {recentSearches.length > 0 && (
                      <CommandGroup
                        heading={
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-white/40 uppercase tracking-wider">최근 검색</span>
                            <button
                              onClick={clearRecentSearches}
                              className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1"
                            >
                              <Trash2 className="h-3 w-3" />
                              전체 삭제
                            </button>
                          </div>
                        }
                      >
                        {recentSearches.map((city) => (
                          <CommandItem
                            key={`recent-${city.lat}-${city.lon}`}
                            onSelect={() => handleSelect(city)}
                            className="flex items-center justify-between px-3 py-2.5 cursor-pointer rounded-lg text-white/80 hover:bg-white/10 hover:text-white aria-selected:bg-white/10"
                          >
                            <div className="flex items-center gap-2.5">
                              <Clock className="h-4 w-4 shrink-0 text-white/30" />
                              <span className="font-medium">{city.localName || city.name}</span>
                              <span className="text-xs text-white/40">{city.country}</span>
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); removeRecentSearch(city.lat, city.lon); }}
                              className="ml-2 p-1 rounded transition-colors hover:bg-white/10 text-white/30 hover:text-white/70"
                              aria-label="최근 검색 삭제"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}

                    {favorites.length === 0 && recentSearches.length === 0 && (
                      <div className="py-8 text-center text-sm text-white/40">
                        도시명을 입력하여 검색하세요
                      </div>
                    )}
                  </>
                )}
              </CommandList>
            </Command>
          </div>
        </div>
      )}
    </>
  );
}
