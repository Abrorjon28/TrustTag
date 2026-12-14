import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Product, TradeSession } from '../types';
import { api } from '../api/client';
import { useAuth } from './AuthContext';

// Signed-in user's data shared by several tabs and modals: favorites, profile,
// trades and own listings. Marketplace feed state stays in its screen; other
// screens ask it to refetch via `productsVersion` / `notifyProductsChanged`.
interface ShopDataContextValue {
  favoriteProductIds: string[];
  favoriteProducts: Product[];
  fetchFavorites: () => Promise<void>;
  toggleFavorite: (productId: string) => Promise<void>;

  userProfileData: any;
  fetchUserProfile: () => Promise<void>;

  userTrades: TradeSession[];
  isLoadingTrades: boolean;
  fetchUserTrades: () => Promise<void>;

  myProducts: Product[];
  isLoadingMyProducts: boolean;
  fetchMyProducts: () => Promise<void>;

  productsVersion: number;
  notifyProductsChanged: () => void;
}

const ShopDataContext = createContext<ShopDataContextValue | undefined>(undefined);

export function ShopDataProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  const [favoriteProductIds, setFavoriteProductIds] = useState<{ ownerId: string; items: string[] }>({ ownerId: '', items: [] });
  const [favoriteProducts, setFavoriteProducts] = useState<{ ownerId: string; items: Product[] }>({ ownerId: '', items: [] });
  const [userProfileData, setUserProfileData] = useState<{ ownerId: string; data: any }>({ ownerId: '', data: null });
  const [userTrades, setUserTrades] = useState<{ ownerId: string; items: TradeSession[] }>({ ownerId: '', items: [] });
  const [isLoadingTrades, setIsLoadingTrades] = useState(false);
  const [myProducts, setMyProducts] = useState<{ ownerId: string; items: Product[] }>({ ownerId: '', items: [] });
  const [isLoadingMyProducts, setIsLoadingMyProducts] = useState(false);
  const [productsVersion, setProductsVersion] = useState(0);

  const fetchFavorites = useCallback(async () => {
    if (!userId) return;
    try {
      const favs = await api.getFavorites(userId);
      setFavoriteProducts({ ownerId: userId, items: favs });
      setFavoriteProductIds({ ownerId: userId, items: favs.map((f: any) => f.id) });
    } catch (err) {
      console.error('Failed to load favorites:', err);
    }
  }, [userId]);

  const toggleFavorite = useCallback(
    async (productId: string) => {
      if (!userId) return;
      try {
        const res = await api.toggleFavorite(userId, productId);
        setFavoriteProductIds((prev) => {
          const base = prev.ownerId === userId ? prev.items : [];
          return {
            ownerId: userId,
            items: res.isFavorite ? [...base, productId] : base.filter((id) => id !== productId),
          };
        });
        fetchFavorites();
      } catch (err) {
        console.error('Toggle favorite error:', err);
      }
    },
    [userId, fetchFavorites],
  );

  const fetchUserProfile = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await api.getUserProfile(userId);
      setUserProfileData({ ownerId: userId, data });
    } catch (err) {
      console.error('Failed to load user profile:', err);
    }
  }, [userId]);

  const fetchUserTrades = useCallback(async () => {
    if (!userId) return;
    try {
      setIsLoadingTrades(true);
      const items = await api.getUserTrades(userId);
      setUserTrades({ ownerId: userId, items });
    } catch (err) {
      console.error('Failed to fetch trades:', err);
    } finally {
      setIsLoadingTrades(false);
    }
  }, [userId]);

  const fetchMyProducts = useCallback(async () => {
    if (!userId) return;
    try {
      setIsLoadingMyProducts(true);
      const items = await api.getSellerProducts(userId);
      setMyProducts({ ownerId: userId, items });
    } catch (err) {
      console.error('Failed to fetch seller products:', err);
    } finally {
      setIsLoadingMyProducts(false);
    }
  }, [userId]);

  const notifyProductsChanged = useCallback(() => setProductsVersion((v) => v + 1), []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    api
      .getFavorites(userId)
      .then((favs) => {
        if (!active) return;
        setFavoriteProducts({ ownerId: userId, items: favs });
        setFavoriteProductIds({ ownerId: userId, items: favs.map((f: any) => f.id) });
      })
      .catch((err) => console.error('Failed to load favorites:', err));
    api
      .getUserProfile(userId)
      .then((data) => {
        if (active) setUserProfileData({ ownerId: userId, data });
      })
      .catch((err) => console.error('Failed to load user profile:', err));
    return () => {
      active = false;
    };
  }, [userId]);

  const activeFavIds = useMemo(
    () => (userId && favoriteProductIds.ownerId === userId ? favoriteProductIds.items : []),
    [userId, favoriteProductIds],
  );
  const activeFavProducts = useMemo(
    () => (userId && favoriteProducts.ownerId === userId ? favoriteProducts.items : []),
    [userId, favoriteProducts],
  );
  const activeProfileData = userId && userProfileData.ownerId === userId ? userProfileData.data : null;
  const activeTrades = useMemo(
    () => (userId && userTrades.ownerId === userId ? userTrades.items : []),
    [userId, userTrades],
  );
  const activeMyProducts = useMemo(
    () => (userId && myProducts.ownerId === userId ? myProducts.items : []),
    [userId, myProducts],
  );

  const value = useMemo(
    () => ({
      favoriteProductIds: activeFavIds,
      favoriteProducts: activeFavProducts,
      fetchFavorites,
      toggleFavorite,
      userProfileData: activeProfileData,
      fetchUserProfile,
      userTrades: activeTrades,
      isLoadingTrades,
      fetchUserTrades,
      myProducts: activeMyProducts,
      isLoadingMyProducts,
      fetchMyProducts,
      productsVersion,
      notifyProductsChanged,
    }),
    [
      activeFavIds,
      activeFavProducts,
      fetchFavorites,
      toggleFavorite,
      activeProfileData,
      fetchUserProfile,
      activeTrades,
      isLoadingTrades,
      fetchUserTrades,
      activeMyProducts,
      isLoadingMyProducts,
      fetchMyProducts,
      productsVersion,
      notifyProductsChanged,
    ],
  );

  return <ShopDataContext.Provider value={value}>{children}</ShopDataContext.Provider>;
}

export function useShopData() {
  const ctx = useContext(ShopDataContext);
  if (!ctx) throw new Error('useShopData must be used within ShopDataProvider');
  return ctx;
}
