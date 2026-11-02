"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FaArrowLeft,
  FaMapMarkerAlt,
  FaPhone,
  FaStar,
  FaBriefcase,
  FaTools,
  FaShoppingBag,
  FaArrowRight,
} from "react-icons/fa";

import api from "@/services/api";
import { API_ORIGIN } from "@/services/apiConfig";

import "./category-detail.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const imageUrl = (value, fallback) => {
  if (!value) return fallback;

  const image = Array.isArray(value) ? value[0] : value;

  if (!image || typeof image !== "string") {
    return fallback;
  }

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  if (image.startsWith("/uploads/")) {
    return `${API_ORIGIN}${image}`;
  }

  if (image.startsWith("uploads/")) {
    return `${API_ORIGIN}/${image}`;
  }

  if (image.startsWith("/")) {
    return image;
  }

  return `/${image}`;
};

const businessFallbacks = [
  "/images/businesses/automative/car-service-1.jpg",
  "/images/businesses/automative/car-service-2.jpg",
  "/images/businesses/automative/car-service-3.jpg",
];

const getId = (item) => item?._id || item?.id || "";

const categoryMatches = (business, category) => {
  const categoryId = String(getId(category)).toLowerCase();
  const categoryName = String(category?.name || "").toLowerCase();
  const categorySlug = String(category?.slug || "").toLowerCase();

  const businessCategory = business?.category;

  if (typeof businessCategory === "object") {
    const businessCategoryId = String(
      businessCategory?._id || businessCategory?.id || "",
    ).toLowerCase();

    const businessCategoryName = String(
      businessCategory?.name || "",
    ).toLowerCase();

    const businessCategorySlug = String(
      businessCategory?.slug || "",
    ).toLowerCase();

    return (
      businessCategoryId === categoryId ||
      businessCategoryName === categoryName ||
      businessCategorySlug === categorySlug
    );
  }

  const value = String(businessCategory || "").toLowerCase();

  return (
    value === categoryId || value === categoryName || value === categorySlug
  );
};

const serviceMatches = (service, category) => {
  const categoryId = String(getId(category)).toLowerCase();
  const categoryName = String(category?.name || "").toLowerCase();
  const categorySlug = String(category?.slug || "").toLowerCase();

  const serviceCategory = service?.category;

  if (typeof serviceCategory === "object") {
    const id = String(
      serviceCategory?._id || serviceCategory?.id || "",
    ).toLowerCase();

    const name = String(serviceCategory?.name || "").toLowerCase();
    const slug = String(serviceCategory?.slug || "").toLowerCase();

    return id === categoryId || name === categoryName || slug === categorySlug;
  }

  const value = String(serviceCategory || "").toLowerCase();

  return (
    value === categoryId || value === categoryName || value === categorySlug
  );
};

const productMatches = (product, category) => {
  const categoryId = String(getId(category)).toLowerCase();
  const categoryName = String(category?.name || "").toLowerCase();
  const categorySlug = String(category?.slug || "").toLowerCase();

  const productCategory = product?.category;

  if (typeof productCategory === "object") {
    const id = String(
      productCategory?._id || productCategory?.id || "",
    ).toLowerCase();

    const name = String(productCategory?.name || "").toLowerCase();
    const slug = String(productCategory?.slug || "").toLowerCase();

    return id === categoryId || name === categoryName || slug === categorySlug;
  }

  const value = String(productCategory || "").toLowerCase();

  return (
    value === categoryId || value === categoryName || value === categorySlug
  );
};

export default function CategoryDetailPage() {
  const params = useParams();
  const router = useRouter();

  const categoryId = params?.id;

  const [category, setCategory] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!categoryId) return;

    let active = true;

    const loadCategoryPage = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          categoriesResponse,
          businessesResponse,
          servicesResponse,
          productsResponse,
        ] = await Promise.allSettled([
          api.get("/categories"),
          api.get("/businesses"),
          api.get("/services"),
          api.get("/products"),
        ]);

        if (!active) return;

        const categories =
          categoriesResponse.status === "fulfilled" &&
          Array.isArray(categoriesResponse.value?.data?.data)
            ? categoriesResponse.value.data.data
            : [];

        const foundCategory = categories.find(
          (item) => String(item?._id || item?.id) === String(categoryId),
        );

        if (!foundCategory) {
          setError("Category not found.");
          setLoading(false);
          return;
        }

        setCategory(foundCategory);

        const allBusinesses =
          businessesResponse.status === "fulfilled" &&
          Array.isArray(businessesResponse.value?.data?.data)
            ? businessesResponse.value.data.data
            : [];

        const allServices =
          servicesResponse.status === "fulfilled" &&
          Array.isArray(servicesResponse.value?.data?.data)
            ? servicesResponse.value.data.data
            : [];

        const allProducts =
          productsResponse.status === "fulfilled" &&
          Array.isArray(productsResponse.value?.data?.data)
            ? productsResponse.value.data.data
            : [];

        setBusinesses(
          allBusinesses.filter((business) =>
            categoryMatches(business, foundCategory),
          ),
        );

        setServices(
          allServices.filter((service) =>
            serviceMatches(service, foundCategory),
          ),
        );

        setProducts(
          allProducts.filter((product) =>
            productMatches(product, foundCategory),
          ),
        );
      } catch (err) {
        console.error("Category detail error:", err);
        setError("Unable to load this category.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCategoryPage();

    return () => {
      active = false;
    };
  }, [categoryId]);

  const categoryImage = useMemo(() => {
    return imageUrl(
      category?.image,
      "/images/businesses/automative/car-service-1.jpg",
    );
  }, [category]);

  if (loading) {
    return (
      <main className="category-detail-page">
        <div className="category-detail-loading">
          <div className="category-loading-spinner" />
          <h2>Loading category...</h2>
          <p>Finding businesses, services and products.</p>
        </div>
      </main>
    );
  }

  if (error || !category) {
    return (
      <main className="category-detail-page">
        <div className="category-detail-error">
          <h1>Category not found</h1>
          <p>{error || "This category could not be loaded."}</p>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="category-back-button"
          >
            <FaArrowLeft />
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="category-detail-page">
      <section className="category-hero">
        <div className="category-hero-inner">
          <button
            type="button"
            className="category-back-link"
            onClick={() => router.back()}
          >
            <FaArrowLeft />
            Back
          </button>

          <div className="category-hero-grid">
            <div className="category-hero-content">
              <span className="category-label">Category</span>

              <h1>{category.name}</h1>

              <p>
                {category.description ||
                  `Explore businesses, services and products available in ${category.name}.`}
              </p>

              <div className="category-stats">
                <div>
                  <strong>{businesses.length}</strong>
                  <span>Businesses</span>
                </div>

                <div>
                  <strong>{services.length}</strong>
                  <span>Services</span>
                </div>

                <div>
                  <strong>{products.length}</strong>
                  <span>Products</span>
                </div>
              </div>
            </div>

            <div className="category-hero-image-wrapper">
              <img
                src={categoryImage}
                alt={category.name}
                className="category-hero-image"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="category-content">
        <div className="category-content-inner">
          <div className="category-section-header">
            <div>
              <span>Discover</span>
              <h2>Businesses in {category.name}</h2>
            </div>

            <Link
              href={`/search?type=business&category=${encodeURIComponent(
                category.name,
              )}`}
            >
              View All
              <FaArrowRight />
            </Link>
          </div>

          {businesses.length > 0 ? (
            <div className="category-business-grid">
              {businesses.map((business, index) => {
                const id = getId(business);

                return (
                  <Link
                    href={`/businesses/${id}`}
                    key={id || index}
                    className="category-business-card"
                  >
                    <div className="category-business-image-wrapper">
                      <img
                        src={imageUrl(
                          business.logo ||
                            business.coverImage ||
                            business.image ||
                            business.images,
                          businessFallbacks[index % businessFallbacks.length],
                        )}
                        alt={business.businessName || "Business"}
                        className="category-business-image"
                      />
                    </div>

                    <div className="category-business-body">
                      <div className="category-business-title-row">
                        <h3>
                          {business.businessName || business.name || "Business"}
                        </h3>

                        {business.isVerified || business.verified ? (
                          <span className="verified-badge">Verified</span>
                        ) : null}
                      </div>

                      <p className="category-business-location">
                        <FaMapMarkerAlt />
                        {business.city || "Location unavailable"}
                        {business.state ? `, ${business.state}` : ""}
                      </p>

                      <p className="category-business-description">
                        {business.description ||
                          "Business information available on BizConnect."}
                      </p>

                      <div className="category-business-meta">
                        <span>
                          <FaStar />
                          {Number(
                            business.rating || business.averageRating || 0,
                          ).toFixed(1)}
                        </span>

                        <span>
                          <FaPhone />
                          {business.phone ||
                            business.mobile ||
                            "Contact available"}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="category-empty">
              <FaBriefcase />
              <h3>No businesses found yet</h3>
              <p>
                There are currently no businesses assigned to this category.
              </p>
            </div>
          )}

          <div className="category-two-column">
            <section className="category-related-section">
              <div className="category-section-header small">
                <div>
                  <span>What you can find</span>
                  <h2>Services</h2>
                </div>
              </div>

              {services.length > 0 ? (
                <div className="category-related-list">
                  {services.slice(0, 6).map((service, index) => {
                    const id = getId(service);

                    return (
                      <Link
                        href={`/services/${id}`}
                        key={id || index}
                        className="category-related-card"
                      >
                        <div className="related-icon">
                          <FaTools />
                        </div>

                        <div>
                          <h3>
                            {service.serviceName ||
                              service.name ||
                              service.title ||
                              "Service"}
                          </h3>

                          <p>
                            {service.description ||
                              "Explore this service on BizConnect."}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="category-mini-empty">
                  No services currently assigned.
                </div>
              )}
            </section>

            <section className="category-related-section">
              <div className="category-section-header small">
                <div>
                  <span>Related products</span>
                  <h2>Products</h2>
                </div>
              </div>

              {products.length > 0 ? (
                <div className="category-related-list">
                  {products.slice(0, 6).map((product, index) => {
                    const id = getId(product);

                    return (
                      <Link
                        href={`/products/${id}`}
                        key={id || index}
                        className="category-related-card"
                      >
                        <div className="related-icon">
                          <FaShoppingBag />
                        </div>

                        <div>
                          <h3>
                            {product.productName ||
                              product.name ||
                              product.title ||
                              "Product"}
                          </h3>

                          <p>
                            {product.price
                              ? `₹${product.price}`
                              : "View product details"}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="category-mini-empty">
                  No products currently assigned.
                </div>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
