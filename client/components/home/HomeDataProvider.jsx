"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  getCategories,
  getFeaturedBusinesses,
  getProducts,
  getRecentlyUpdatedBusinesses,
  getServices,
} from "@/services/home.service";

const HomeDataContext = createContext(null);

const safeArray = (value) => (Array.isArray(value) ? value : []);

export function useHomeData() {
  const context = useContext(HomeDataContext);

  if (!context) {
    throw new Error("useHomeData must be used inside HomeDataProvider.");
  }

  return context;
}

export default function HomeDataProvider({ children }) {
  const [data, setData] = useState({
    businesses: [],
    recent: [],
    categories: [],
    services: [],
    products: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const results = await Promise.allSettled([
        getFeaturedBusinesses(),
        getRecentlyUpdatedBusinesses(),
        getCategories(),
        getServices(),
        getProducts(),
      ]);

      if (!active) return;

      setData({
        businesses:
          results[0].status === "fulfilled"
            ? safeArray(results[0].value)
            : [],
        recent:
          results[1].status === "fulfilled"
            ? safeArray(results[1].value)
            : [],
        categories:
          results[2].status === "fulfilled"
            ? safeArray(results[2].value)
            : [],
        services:
          results[3].status === "fulfilled"
            ? safeArray(results[3].value)
            : [],
        products:
          results[4].status === "fulfilled"
            ? safeArray(results[4].value)
            : [],
      });

      setLoading(false);
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      ...data,
      loading,
    }),
    [data, loading],
  );

  return (
    <HomeDataContext.Provider value={value}>
      {children}
    </HomeDataContext.Provider>
  );
}
