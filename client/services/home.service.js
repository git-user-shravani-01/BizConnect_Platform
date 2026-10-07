import api from "./api";

const extract = (response) => {
  const payload = response?.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;

  return [];
};

const get = async (url) => {
  const response = await api.get(url);
  return extract(response);
};

export const getFeaturedBusinesses = () => get("/businesses/featured");
export const getRecentlyUpdatedBusinesses = () => get("/businesses/recent");
export const getCategories = () => get("/categories");
export const getServices = () => get("/services");
export const getProducts = () => get("/products");

export const getHomeData = async () => {
  const results = await Promise.allSettled([
    getFeaturedBusinesses(),
    getRecentlyUpdatedBusinesses(),
    getCategories(),
    getServices(),
    getProducts(),
  ]);

  return {
    businesses: results[0].status === "fulfilled" ? results[0].value : [],
    recent: results[1].status === "fulfilled" ? results[1].value : [],
    categories: results[2].status === "fulfilled" ? results[2].value : [],
    services: results[3].status === "fulfilled" ? results[3].value : [],
    products: results[4].status === "fulfilled" ? results[4].value : [],
  };
};
