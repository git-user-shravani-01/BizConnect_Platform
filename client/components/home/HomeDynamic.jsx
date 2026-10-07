"use client";

import { useEffect, useState } from "react";
import { FiBriefcase, FiTool, FiShoppingBag, FiGrid } from "react-icons/fi";

import api from "@/services/api";

import Hero from "@/components/home/Hero/Hero";
import SearchSection from "@/components/home/SearchSection/SearchSection";
import Stats from "@/components/home/Stats/Stats";
import PopularCategories from "@/components/home/PopularCategories/PopularCategories";
import FeaturedBusinesses from "@/components/home/FeaturedBusinesses/FeaturedBusinesses";
import RecentlyUpdated from "@/components/home/RecentlyUpdated/RecentlyUpdated";
import PopularServices from "@/components/home/PopularServices/PopularServices";
import TrendingProducts from "@/components/home/TrendingProducts/TrendingProducts";
import PopularCities from "@/components/home/PopularCities/PopularCities";
import BusinessBanner from "@/components/home/BusinessBanner/BusinessBanner";

export default function HomeDynamic() {
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);

  /* =====================================================
     LOAD HOMEPAGE DATA
  ===================================================== */

  useEffect(() => {
    let active = true;

    const loadHome = async () => {
      try {
        const response = await api.get("/home");

        const data = response?.data?.data || response?.data || {};

        if (active) {
          setHome(data);
        }
      } catch (error) {
        console.error("Homepage API Error:", error);

        if (active) {
          setHome({
            businesses: [],
            categories: [],
            services: [],
            recentlyUpdated: [],
            cities: [],
            stats: {
              businesses: 0,
              services: 0,
              products: 0,
              categories: 0,
            },
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadHome();

    return () => {
      active = false;
    };
  }, []);

  /* =====================================================
     BUSINESSES
  ===================================================== */

  const businesses = Array.isArray(home?.businesses) ? home.businesses : [];

  /* =====================================================
     DEFAULT CATEGORIES

     Temporary frontend data.

     Later:
     Database/API data will replace these values.
  ===================================================== */

  const defaultCategories = [
    {
      id: "automotive",
      name: "Automotive",
      businessCount: 0,
    },
    {
      id: "restaurant",
      name: "Restaurant",
      businessCount: 0,
    },
    {
      id: "hospital",
      name: "Hospital",
      businessCount: 0,
    },
    {
      id: "education",
      name: "Education",
      businessCount: 0,
    },
    {
      id: "beauty",
      name: "Beauty",
      businessCount: 0,
    },
    {
      id: "construction",
      name: "Construction",
      businessCount: 0,
    },
    {
      id: "electronics",
      name: "Electronics",
      businessCount: 0,
    },
    {
      id: "home-services",
      name: "Home Services",
      businessCount: 0,
    },
    {
      id: "grocery",
      name: "Grocery",
      businessCount: 0,
    },
    {
      id: "real-estate",
      name: "Real Estate",
      businessCount: 0,
    },
  ];

  const apiCategories = Array.isArray(home?.categories) ? home.categories : [];

  const normalizeCategory = (item, index) => ({
    ...item,

    id: item?._id || item?.id || `category-${index}`,

    name: item?.name || item?.title || item?.categoryName || "Category",

    businessCount: Number(
      item?.businessCount ?? item?.count ?? item?.businesses ?? 0,
    ),
  });

  const normalizedApiCategories = apiCategories.map(normalizeCategory);

  const categories = [...defaultCategories];

  normalizedApiCategories.forEach((apiCategory) => {
    const existingIndex = categories.findIndex(
      (category) =>
        String(category.name).toLowerCase() ===
        String(apiCategory.name).toLowerCase(),
    );

    if (existingIndex !== -1) {
      categories[existingIndex] = {
        ...categories[existingIndex],
        ...apiCategory,
      };
    } else {
      categories.push(apiCategory);
    }
  });

  /* =====================================================
     DEFAULT SERVICES

     These are displayed immediately.

     Count starts at 0.

     Later the count will come from database/API.
  ===================================================== */

  const defaultServices = [
    {
      id: "car-service",
      name: "Car Service",
      businessCount: 0,
    },
    {
      id: "home-cleaning",
      name: "Home Cleaning",
      businessCount: 0,
    },
    {
      id: "hair-spa",
      name: "Hair Spa",
      businessCount: 0,
    },
    {
      id: "dentist",
      name: "Dentist",
      businessCount: 0,
    },
    {
      id: "electrician",
      name: "Electrician",
      businessCount: 0,
    },
    {
      id: "plumbing",
      name: "Plumbing",
      businessCount: 0,
    },
    {
      id: "interior-design",
      name: "Interior Design",
      businessCount: 0,
    },
    {
      id: "ac-repair",
      name: "AC Repair",
      businessCount: 0,
    },
  ];

  const apiServices = Array.isArray(home?.services) ? home.services : [];

  const normalizeService = (item, index) => ({
    ...item,

    id: item?._id || item?.id || item?.serviceId || `service-${index}`,

    name: item?.name || item?.title || item?.serviceName || "Service",

    businessCount: Number(
      item?.businessCount ??
        item?.count ??
        item?.businesses ??
        item?.providerCount ??
        0,
    ),
  });

  const normalizedApiServices = apiServices.map(normalizeService);

  /* SERVICES */

  const services = [...defaultServices];

  normalizedApiServices.forEach((apiService) => {
    const existingIndex = services.findIndex(
      (service) =>
        String(service.name).toLowerCase() ===
        String(apiService.name).toLowerCase(),
    );

    if (existingIndex !== -1) {
      services[existingIndex] = {
        ...services[existingIndex],
        ...apiService,
      };
    } else {
      services.push(apiService);
    }
  });

  /* =====================================================
   PRODUCTS
===================================================== */

  const products = Array.isArray(home?.products)
    ? home.products.map((item, index) => ({
        ...item,

        id: item?._id || item?.id || item?.productId || `product-${index}`,

        name: item?.name || item?.productName || item?.title || "Product",

        price: item?.price ?? item?.sellingPrice ?? item?.amount ?? 0,

        stock: item?.stock ?? item?.quantity ?? item?.availableStock ?? 0,

        /*
         * DO NOT create a fake image path here.
         *
         * Keep every possible backend image field.
         */
        image:
          item?.image ??
          item?.imageUrl ??
          item?.imageURL ??
          item?.imagePath ??
          item?.productImage ??
          item?.productImageUrl ??
          item?.thumbnail ??
          item?.thumbnailUrl ??
          item?.photo ??
          item?.photoUrl ??
          item?.coverImage ??
          item?.coverImageUrl ??
          item?.picture ??
          item?.pictureUrl ??
          (Array.isArray(item?.images) ? item.images[0] : item?.images) ??
          (Array.isArray(item?.photos) ? item.photos[0] : item?.photos) ??
          (Array.isArray(item?.productImages)
            ? item.productImages[0]
            : item?.productImages) ??
          null,

        businessName:
          item?.businessName ||
          item?.business?.name ||
          item?.business?.businessName ||
          "Business",

        slug: item?.slug || item?._id || item?.id || `product-${index}`,
      }))
    : [];

  /* =====================================================
     RECENTLY UPDATED
  ===================================================== */

  const recent = Array.isArray(home?.recentlyUpdated)
    ? home.recentlyUpdated
    : [];

  /* =====================================================
     STATS
  ===================================================== */

  const stats = [
    {
      id: "businesses",
      number: String(home?.stats?.businesses ?? businesses.length),
      title: "Businesses",
      icon: FiBriefcase,
      color: "#EAF7F1",
      iconColor: "#07864F",
    },

    {
      id: "services",
      number: String(home?.stats?.services ?? 0),
      title: "Services",
      icon: FiTool,
      color: "#EEF2FF",
      iconColor: "#4F46E5",
    },

    {
      id: "products",
      number: String(home?.stats?.products ?? 0),
      title: "Products",
      icon: FiShoppingBag,
      color: "#FFF4E8",
      iconColor: "#F97316",
    },

    {
      id: "categories",
      number: String(home?.stats?.categories ?? categories.length),
      title: "Categories",
      icon: FiGrid,
      color: "#EEF6FF",
      iconColor: "#2563EB",
    },
  ];

  /* =====================================================
     CITIES
  ===================================================== */

  const defaultCities = [
    {
      id: "mumbai",
      name: "Mumbai",
      businessCount: 0,
    },
    {
      id: "delhi",
      name: "Delhi",
      businessCount: 0,
    },
    {
      id: "bangalore",
      name: "Bangalore",
      businessCount: 0,
    },
    {
      id: "hyderabad",
      name: "Hyderabad",
      businessCount: 0,
    },
    {
      id: "pune",
      name: "Pune",
      businessCount: 0,
    },
    {
      id: "chennai",
      name: "Chennai",
      businessCount: 0,
    },
    {
      id: "ahmedabad",
      name: "Ahmedabad",
      businessCount: 0,
    },
    {
      id: "kolkata",
      name: "Kolkata",
      businessCount: 0,
    },
  ];

  const apiCities = Array.isArray(home?.cities) ? home.cities : [];

  const cities = defaultCities.map((defaultCity) => {
    const apiCity = apiCities.find(
      (city) =>
        String(city?.name || city?.city || "").toLowerCase() ===
        defaultCity.name.toLowerCase(),
    );

    return apiCity
      ? {
          ...defaultCity,
          ...apiCity,
          name: apiCity.name || apiCity.city || defaultCity.name,
        }
      : defaultCity;
  });

  /* =====================================================
     PAGE
  ===================================================== */

  return (
    <>
      <Hero />

      <SearchSection />

      <Stats data={stats} loading={loading} />

      <PopularCategories data={categories} loading={loading} />

      <FeaturedBusinesses data={businesses} loading={loading} />

      {recent.length > 0 && <RecentlyUpdated data={recent} loading={loading} />}

      <PopularServices data={services} loading={loading} />

      <TrendingProducts data={products} loading={loading} />

      <PopularCities data={cities} loading={loading} />

      <BusinessBanner />
    </>
  );
}
