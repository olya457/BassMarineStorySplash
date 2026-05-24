import React, {createContext, useCallback, useContext, useMemo} from 'react';
import {storageKeys} from '../storage/keys';
import {usePersistentState} from '../hooks/usePersistentState';

type AppStateValue = {
  favoriteArticles: string[];
  savedFacts: string[];
  discoveredRegions: string[];
  fishCoins: number;
  unlockedWallpapers: string[];
  toggleArticleFavorite: (id: string) => void;
  toggleSavedFact: (id: string) => void;
  removeSavedFact: (id: string) => void;
  markRegionDiscovered: (id: string) => void;
  addFishCoins: (amount: number) => void;
  unlockWallpaper: (id: string, cost: number) => boolean;
};

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({children}: {children: React.ReactNode}) {
  const [favoriteArticles, setFavoriteArticles] = usePersistentState<string[]>(
    storageKeys.favoriteArticles,
    [],
  );
  const [savedFacts, setSavedFacts] = usePersistentState<string[]>(
    storageKeys.savedFacts,
    [],
  );
  const [discoveredRegions, setDiscoveredRegions] = usePersistentState<string[]>(
    storageKeys.discoveredRegions,
    [],
  );
  const [fishCoins, setFishCoins] = usePersistentState<number>(
    storageKeys.fishCoins,
    15,
  );
  const [unlockedWallpapers, setUnlockedWallpapers] = usePersistentState<
    string[]
  >(storageKeys.unlockedWallpapers, []);

  const toggleArticleFavorite = useCallback(
    (id: string) => {
      setFavoriteArticles(previous =>
        previous.includes(id)
          ? previous.filter(item => item !== id)
          : [...previous, id],
      );
    },
    [setFavoriteArticles],
  );

  const toggleSavedFact = useCallback(
    (id: string) => {
      setSavedFacts(previous =>
        previous.includes(id)
          ? previous.filter(item => item !== id)
          : [...previous, id],
      );
    },
    [setSavedFacts],
  );

  const removeSavedFact = useCallback(
    (id: string) => {
      setSavedFacts(previous => previous.filter(item => item !== id));
    },
    [setSavedFacts],
  );

  const markRegionDiscovered = useCallback(
    (id: string) => {
      setDiscoveredRegions(previous =>
        previous.includes(id) ? previous : [...previous, id],
      );
    },
    [setDiscoveredRegions],
  );

  const addFishCoins = useCallback(
    (amount: number) => {
      setFishCoins(previous => Math.max(0, previous + amount));
    },
    [setFishCoins],
  );

  const unlockWallpaper = useCallback(
    (id: string, cost: number) => {
      if (unlockedWallpapers.includes(id) || fishCoins < cost) {
        return false;
      }

      setFishCoins(previous => previous - cost);
      setUnlockedWallpapers(previous => [...previous, id]);
      return true;
    },
    [fishCoins, setFishCoins, setUnlockedWallpapers, unlockedWallpapers],
  );

  const value = useMemo(
    () => ({
      favoriteArticles,
      savedFacts,
      discoveredRegions,
      fishCoins,
      unlockedWallpapers,
      toggleArticleFavorite,
      toggleSavedFact,
      removeSavedFact,
      markRegionDiscovered,
      addFishCoins,
      unlockWallpaper,
    }),
    [
      addFishCoins,
      discoveredRegions,
      favoriteArticles,
      fishCoins,
      markRegionDiscovered,
      removeSavedFact,
      savedFacts,
      toggleArticleFavorite,
      toggleSavedFact,
      unlockWallpaper,
      unlockedWallpapers,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);

  if (!context) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }

  return context;
}
