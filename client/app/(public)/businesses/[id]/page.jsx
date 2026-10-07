"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FiAward,
  FiCalendar,
  FiCamera,
  FiCheckCircle,
  FiClock,
  FiGlobe,
  FiHeart,
  FiMail,
  FiMapPin,
  FiMessageCircle,
  FiNavigation,
  FiPhone,
  FiSearch,
  FiShare2,
  FiShield,
  FiStar,
  FiTool,
  FiUsers,
  FiX,
} from "react-icons/fi";
import "./business-details.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

const unwrap = (response) => {
  const body = response?.data ?? response;
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(body?.businesses)) return body.businesses;
  if (Array.isArray(body?.services)) return body.services;
  if (Array.isArray(body?.products)) return body.products;
  if (Array.isArray(body?.reviews)) return body.reviews;
  return body?.data || body || null;
};

const idOf = (item) => String(item?._id || item?.id || "");

const sameId = (a, b) => a && b && String(a) === String(b);

const first = (...values) =>
  values.find(
    (value) =>
      value !== undefined && value !== null && String(value).trim() !== "",
  );

const imageUrl = (
  value,
  fallback = "/images/businesses/automative/car-service-1.jpg",
) => {
  if (!value) return fallback;
  const raw = String(value).trim();

  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith("data:")) return raw;
  if (raw.startsWith("/images/")) return raw;
  if (raw.startsWith("/_next/")) return raw;

  if (raw.startsWith("/uploads/")) return `${API_ORIGIN}${raw}`;
  if (raw.startsWith("uploads/")) return `${API_ORIGIN}/${raw}`;
  if (raw.startsWith("/updates/")) return `${API_ORIGIN}${raw}`;
  if (raw.startsWith("updates/")) return `${API_ORIGIN}/${raw}`;

  return `${API_ORIGIN}/${raw.replace(/^\/+/, "")}`;
};

const money = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "Contact for price";
  return `₹${n.toLocaleString("en-IN")}`;
};

const categoryName = (category) =>
  typeof category === "string"
    ? category
    : first(
        category?.name,
        category?.title,
        category?.categoryName,
        category?.label,
      ) || "Business";

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const businessMatches = (item, businessId) => {
  const relation = item?.business;
  const relationId =
    typeof relation === "object" ? relation?._id || relation?.id : relation;

  return sameId(relationId, businessId);
};

const getGallery = (business) => {
  const candidates = [
    ...(Array.isArray(business?.gallery) ? business.gallery : []),
    ...(Array.isArray(business?.images) ? business.images : []),
    ...(Array.isArray(business?.photos) ? business.photos : []),
  ].filter(Boolean);

  const single = first(
    business?.image,
    business?.bannerImage,
    business?.coverImage,
    business?.profileImage,
    business?.logo,
  );

  if (single) candidates.unshift(single);

  return [...new Set(candidates.map(String))];
};

function LoadingState() {
  return (
    <main className="business-public-page">
      <div className="business-loading">
        <div className="business-spinner" />
        <h2>Loading business...</h2>
        <p>Getting business information, services and products.</p>
      </div>
    </main>
  );
}

export default function BusinessDetailsPage() {
  const params = useParams();
  const businessId = String(params?.id || "");

  const [business, setBusiness] = useState(null);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [similarBusinesses, setSimilarBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [showGallery, setShowGallery] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      if (!businessId) {
        setError("Business ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const requests = await Promise.allSettled([
          fetch(`${API_BASE}/businesses/${encodeURIComponent(businessId)}`),
          fetch(`${API_BASE}/services`),
          fetch(`${API_BASE}/products`),
          fetch(
            `${API_BASE}/reviews?business=${encodeURIComponent(businessId)}`,
          ),
          fetch(`${API_BASE}/businesses`),
        ]);

        const [
          businessResponse,
          servicesResponse,
          productsResponse,
          reviewsResponse,
          businessesResponse,
        ] = requests;

        if (
          businessResponse.status !== "fulfilled" ||
          !businessResponse.value.ok
        ) {
          throw new Error("Business not found");
        }

        const businessPayload = await businessResponse.value.json();
        const loadedBusiness = unwrap(businessPayload);

        if (!loadedBusiness || Array.isArray(loadedBusiness)) {
          throw new Error("Business not found");
        }

        let loadedServices = [];
        let loadedProducts = [];
        let loadedReviews = [];
        let loadedBusinesses = [];

        if (
          servicesResponse.status === "fulfilled" &&
          servicesResponse.value.ok
        ) {
          loadedServices = unwrap(await servicesResponse.value.json()) || [];
        }

        if (
          productsResponse.status === "fulfilled" &&
          productsResponse.value.ok
        ) {
          loadedProducts = unwrap(await productsResponse.value.json()) || [];
        }

        if (
          reviewsResponse.status === "fulfilled" &&
          reviewsResponse.value.ok
        ) {
          loadedReviews = unwrap(await reviewsResponse.value.json()) || [];
        }

        if (
          businessesResponse.status === "fulfilled" &&
          businessesResponse.value.ok
        ) {
          loadedBusinesses =
            unwrap(await businessesResponse.value.json()) || [];
        }

        if (!active) return;

        const ownServices = Array.isArray(loadedServices)
          ? loadedServices.filter((item) => businessMatches(item, businessId))
          : [];

        const ownProducts = Array.isArray(loadedProducts)
          ? loadedProducts.filter((item) => businessMatches(item, businessId))
          : [];

        const ownReviews = Array.isArray(loadedReviews)
          ? loadedReviews.filter((item) => {
              const reviewBusiness =
                typeof item?.business === "object"
                  ? item?.business?._id || item?.business?.id
                  : item?.business;
              return !reviewBusiness || sameId(reviewBusiness, businessId);
            })
          : [];

        const businessCategoryId =
          typeof loadedBusiness?.category === "object"
            ? loadedBusiness?.category?._id || loadedBusiness?.category?.id
            : loadedBusiness?.category;

        const related = Array.isArray(loadedBusinesses)
          ? loadedBusinesses
              .filter((item) => !sameId(idOf(item), businessId))
              .filter((item) => {
                const itemCategory =
                  typeof item?.category === "object"
                    ? item?.category?._id || item?.category?.id
                    : item?.category;

                return businessCategoryId
                  ? sameId(itemCategory, businessCategoryId)
                  : true;
              })
              .slice(0, 5)
          : [];

        setBusiness(loadedBusiness);
        setServices(
          Array.isArray(loadedBusiness?.services) &&
            loadedBusiness.services.length
            ? loadedBusiness.services
            : ownServices,
        );
        setProducts(
          Array.isArray(loadedBusiness?.products) &&
            loadedBusiness.products.length
            ? loadedBusiness.products
            : ownProducts,
        );
        setReviews(
          Array.isArray(loadedBusiness?.reviews)
            ? loadedBusiness.reviews
            : ownReviews,
        );
        setSimilarBusinesses(related);
      } catch (err) {
        if (!active) return;
        console.error("Public business page error:", err);
        setError(err?.message || "Unable to load business.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPage();

    return () => {
      active = false;
    };
  }, [businessId]);

  const gallery = useMemo(() => getGallery(business), [business]);

  const name = first(business?.businessName, business?.name) || "Business";
  const category = categoryName(
    business?.category || business?.businessCategory,
  );
  const subCategory =
    first(
      business?.subCategory,
      business?.subcategory,
      business?.subCategoryName,
    ) || "";

  const city = first(business?.city, business?.location?.city) || "Pune";
  const state =
    first(business?.state, business?.location?.state) || "Maharashtra";

  const address =
    [
      first(
        business?.addressLine1,
        business?.businessAddress,
        business?.address,
      ),
      business?.addressLine2,
      business?.landmark,
      city,
      state,
      business?.pincode,
    ]
      .filter(Boolean)
      .join(", ") || `${city}, ${state}`;

  const phone =
    first(
      business?.mobile,
      business?.phone,
      business?.mobileNumber,
      business?.phoneNumber,
      business?.contactNumber,
    ) || "";

  const email = first(business?.email, business?.emailAddress) || "";
  const website = first(business?.website, business?.websiteUrl) || "";

  const rating = Number(
    first(business?.rating, business?.averageRating, business?.avgRating, 0),
  );

  const reviewCount = Number(
    first(
      business?.totalReviews,
      business?.reviewsCount,
      business?.reviewCount,
      Array.isArray(business?.reviews) ? business.reviews.length : 0,
      0,
    ),
  );

  const verified = Boolean(
    business?.verified || business?.isVerified || business?.businessVerified,
  );

  const featured = Boolean(business?.featured);

  const heroImage = imageUrl(
    first(
      business?.coverImage,
      business?.bannerImage,
      business?.image,
      business?.images?.[0],
    ),
  );

  const logoImage = first(
    business?.logo,
    business?.businessLogo,
    business?.profileImage,
  );

  const years = business?.yearEstablished
    ? Math.max(0, new Date().getFullYear() - Number(business.yearEstablished))
    : null;

  const hours = business?.businessHours || business?.hours || {};
  const weekDays = [
    ["Monday", "Monday"],
    ["Tuesday", "Tuesday"],
    ["Wednesday", "Wednesday"],
    ["Thursday", "Thursday"],
    ["Friday", "Friday"],
    ["Saturday", "Saturday"],
    ["Sunday", "Sunday"],
  ];

  const currentHours = (day) => {
    const item = hours?.[day] || hours?.[day.toLowerCase()] || {};
    if (item?.closed === true) return "Closed";
    const open = first(item?.openingTime, item?.open, business?.openingTime);
    const close = first(item?.closingTime, item?.close, business?.closingTime);
    if (open && close) return `${open} - ${close}`;
    return "Hours not added";
  };

  if (loading) return <LoadingState />;

  if (error || !business) {
    return (
      <main className="business-public-page">
        <div className="business-error">
          <div className="error-icon">×</div>
          <h1>Unable to load business</h1>
          <p>{error || "Business not found."}</p>
          <Link href="/businesses" className="primary-green-button">
            Back to Businesses
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="business-public-page">
      <div className="business-shell">
        <div className="business-breadcrumb">
          <Link href="/">Home</Link>
          <span>›</span>
          <Link href="/businesses">Businesses</Link>
          <span>›</span>
          <span>{city}</span>
          <span>›</span>
          <strong>{name}</strong>
        </div>

        <section className="business-hero-card">
          <div className="business-cover">
            <img
              src={heroImage}
              alt={`${name} cover`}
              onError={(event) => {
                event.currentTarget.src =
                  "/images/businesses/automative/car-service-1.jpg";
              }}
            />

            <div className="cover-badges">
              {verified && (
                <span className="cover-badge">
                  <FiCheckCircle /> Verified Business
                </span>
              )}
              {featured && (
                <span className="cover-badge featured">
                  <FiAward /> Featured
                </span>
              )}
            </div>
          </div>

          <div className="business-heading">
            <div className="business-logo-wrap">
              {logoImage ? (
                <img
                  src={imageUrl(logoImage)}
                  alt={`${name} logo`}
                  className="business-logo"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                    event.currentTarget.parentElement?.classList.add(
                      "logo-fallback-visible",
                    );
                  }}
                />
              ) : null}
              <div className="logo-fallback">
                {name.charAt(0).toUpperCase()}
              </div>
            </div>

            <div className="business-title-block">
              <div className="business-title-row">
                <h1>{name}</h1>
                {verified && <FiCheckCircle className="verified-icon" />}
              </div>

              <div className="business-meta">
                <span className="rating-pill">
                  <FiStar /> {rating > 0 ? rating.toFixed(1) : "0.0"}
                </span>
                <span>({reviewCount} Reviews)</span>
                <span>•</span>
                <span>
                  <FiUsers />{" "}
                  {Number(business?.happyCustomers || 0).toLocaleString(
                    "en-IN",
                  ) || "0"}
                  + Happy Customers
                </span>
              </div>

              <div className="business-location-line">
                <span>{category}</span>
                {subCategory && (
                  <>
                    <span>•</span>
                    <span>{subCategory}</span>
                  </>
                )}
                <span>•</span>
                <span>
                  {city}, {state}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="save-business-button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  const key = `bizconnect-favorite-${businessId}`;
                  const current = localStorage.getItem(key) === "1";
                  localStorage.setItem(key, current ? "0" : "1");
                  window.dispatchEvent(new Event("bizconnect-favorite"));
                }
              }}
            >
              <FiHeart /> Save
            </button>
          </div>

          <div className="business-stats">
            <div>
              <FiAward />
              <strong>{years !== null ? `${years}+` : "—"}</strong>
              <span>Years in Business</span>
            </div>
            <div>
              <FiUsers />
              <strong>
                {Number(business?.happyCustomers || 0).toLocaleString(
                  "en-IN",
                ) || "—"}
              </strong>
              <span>Happy Customers</span>
            </div>
            <div>
              <FiStar />
              <strong>{rating > 0 ? rating.toFixed(1) : "0.0"}</strong>
              <span>Average Rating</span>
            </div>
            <div>
              <FiShield />
              <strong>{verified ? "Verified" : "Listed"}</strong>
              <span>
                {verified ? "Background Checked" : "BizConnect Business"}
              </span>
            </div>
            <div>
              <FiClock />
              <strong>{business?.status === false ? "Closed" : "Open"}</strong>
              <span>
                {business?.status === false
                  ? "Currently unavailable"
                  : "Check business hours"}
              </span>
            </div>
          </div>
        </section>

        <div className="business-layout">
          <div className="business-main">
            <div className="business-tabs">
              <a href="#overview" className="active">
                Overview
              </a>
              <a href="#services">Services</a>
              <a href="#photos">Photos</a>
              <a href="#reviews">Reviews ({reviewCount})</a>
              <a href="#offers">Offers</a>
              <a href="#about">About</a>
            </div>

            <section id="overview" className="content-card about-card">
              <div>
                <h2>About {name}</h2>
                <p>
                  {business?.description ||
                    `${name} provides ${category.toLowerCase()} services in ${city}, ${state}. Explore the business profile, services and products available on BizConnect.`}
                </p>

                <div className="benefit-grid">
                  <span>
                    <FiCheckCircle /> Verified business information
                  </span>
                  <span>
                    <FiCheckCircle /> Professional service
                  </span>
                  <span>
                    <FiCheckCircle /> Transparent information
                  </span>
                  <span>
                    <FiCheckCircle /> Customer support
                  </span>
                  <span>
                    <FiCheckCircle /> Local business in {city}
                  </span>
                  <span>
                    <FiCheckCircle /> Easy enquiries
                  </span>
                </div>
              </div>

              <div className="about-image">
                <img
                  src={imageUrl(gallery[0] || heroImage)}
                  alt={`${name}`}
                  onError={(event) => {
                    event.currentTarget.src = heroImage;
                  }}
                />
                <div className="about-image-caption">
                  <FiAward />
                  <div>
                    <strong>
                      {years !== null ? `${years}+ Years` : "BizConnect"}
                    </strong>
                    <span>of business presence</span>
                  </div>
                </div>
              </div>
            </section>

            <section id="services" className="section-block">
              <div className="section-heading">
                <div>
                  <h2>Our Services</h2>
                  <p>Services offered by {name}</p>
                </div>
                <span>{services.length} Services</span>
              </div>

              {services.length ? (
                <div className="service-grid">
                  {services.slice(0, 8).map((service, index) => {
                    const serviceId = idOf(service);
                    const serviceName =
                      first(
                        service?.serviceName,
                        service?.name,
                        service?.title,
                      ) || "Service";
                    return (
                      <Link
                        key={serviceId || index}
                        href={
                          serviceId
                            ? `/services/${encodeURIComponent(serviceId)}`
                            : "/services"
                        }
                        className="service-tile"
                      >
                        <span className="service-icon">
                          <FiTool />
                        </span>
                        <strong>{serviceName}</strong>
                        <small>
                          {service?.price
                            ? money(service.price)
                            : "Contact for price"}
                        </small>
                        <p>
                          {first(
                            service?.description,
                            "Professional service available.",
                          )}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-content">
                  No services have been added by this business yet.
                </div>
              )}
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <h2>Products</h2>
                  <p>Products offered by {name}</p>
                </div>
                <span>{products.length} Products</span>
              </div>

              {products.length ? (
                <div className="product-grid">
                  {products.slice(0, 8).map((product, index) => {
                    const productId = idOf(product);
                    const productName =
                      first(
                        product?.productName,
                        product?.name,
                        product?.title,
                      ) || "Product";
                    const productImage = imageUrl(
                      first(
                        product?.image,
                        product?.images?.[0],
                        product?.imageUrl,
                      ),
                    );

                    return (
                      <Link
                        key={productId || index}
                        href={
                          productId
                            ? `/products/${encodeURIComponent(productId)}`
                            : "/products"
                        }
                        className="product-tile"
                      >
                        <div className="product-image">
                          <img
                            src={productImage}
                            alt={productName}
                            onError={(event) => {
                              event.currentTarget.src = heroImage;
                            }}
                          />
                        </div>
                        <strong>{productName}</strong>
                        <span>{money(product?.price)}</span>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-content">
                  No products have been added by this business yet.
                </div>
              )}
            </section>

            <section id="photos" className="section-block">
              <div className="section-heading">
                <div>
                  <h2>Photos</h2>
                  <p>Photos shared by {name}</p>
                </div>
                <button
                  type="button"
                  className="text-action"
                  onClick={() => setShowGallery(true)}
                >
                  View All Photos →
                </button>
              </div>

              {gallery.length ? (
                <div className="photo-grid">
                  {gallery.slice(0, 6).map((photo, index) => (
                    <button
                      key={`${photo}-${index}`}
                      type="button"
                      className="photo-card"
                      onClick={() => {
                        setActiveImage(index);
                        setShowGallery(true);
                      }}
                    >
                      <img
                        src={imageUrl(photo, heroImage)}
                        alt={`${name} ${index + 1}`}
                        onError={(event) => {
                          event.currentTarget.src = heroImage;
                        }}
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="empty-content">
                  <FiCamera /> No business photos have been uploaded yet.
                </div>
              )}
            </section>

            <section id="reviews" className="section-block reviews-section">
              <div className="section-heading">
                <div>
                  <h2>Customer Reviews</h2>
                  <p>{reviewCount} reviews on BizConnect</p>
                </div>
                <span className="big-rating">
                  {rating > 0 ? rating.toFixed(1) : "0.0"} <FiStar />
                </span>
              </div>

              {reviews.length ? (
                <div className="reviews-grid">
                  {reviews.slice(0, 6).map((review, index) => (
                    <article className="review-card" key={review?._id || index}>
                      <div className="review-head">
                        <div className="review-avatar">
                          {(
                            first(
                              review?.customerName,
                              review?.user?.name,
                              review?.name,
                              "C",
                            ) || "C"
                          )
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <strong>
                            {first(
                              review?.customerName,
                              review?.user?.name,
                              review?.name,
                              "Customer",
                            )}
                          </strong>
                          <small>
                            {formatDate(review?.createdAt) ||
                              "Verified customer"}
                          </small>
                        </div>
                        <span className="review-stars">
                          {"★".repeat(
                            Math.max(
                              0,
                              Math.min(5, Number(review?.rating || 0)),
                            ),
                          )}
                        </span>
                      </div>
                      <p>
                        {first(
                          review?.comment,
                          review?.message,
                          "Customer review.",
                        )}
                      </p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-content">
                  No reviews have been added for this business yet.
                </div>
              )}
            </section>

            <section id="offers" className="section-block">
              <div className="offer-banner">
                <div>
                  <span className="offer-tag">BizConnect</span>
                  <h2>Looking for regular service?</h2>
                  <p>
                    Contact {name} directly for current services, products and
                    offers.
                  </p>
                </div>
                <a
                  href={phone ? `tel:${phone}` : "#contact-business"}
                  className="primary-green-button"
                >
                  Contact Business
                </a>
              </div>
            </section>

            <section id="about" className="section-block">
              <div className="section-heading">
                <div>
                  <h2>Our Location</h2>
                  <p>{address}</p>
                </div>
                {phone && (
                  <a href={`tel:${phone}`} className="primary-green-button">
                    Get Directions
                  </a>
                )}
              </div>

              <div className="location-placeholder">
                <FiMapPin />
                <div>
                  <strong>{name}</strong>
                  <span>{address}</span>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Maps
                </a>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <h2>Similar Businesses You May Like</h2>
                  <p>Other businesses you can explore</p>
                </div>
                <Link href="/businesses" className="text-action">
                  View All →
                </Link>
              </div>

              {similarBusinesses.length ? (
                <div className="similar-grid">
                  {similarBusinesses.map((item, index) => {
                    const itemId = idOf(item);
                    const itemName =
                      first(item?.businessName, item?.name) || "Business";
                    return (
                      <Link
                        href={`/businesses/${encodeURIComponent(itemId)}`}
                        className="similar-card"
                        key={itemId || index}
                      >
                        <img
                          src={imageUrl(
                            first(
                              item?.image,
                              item?.coverImage,
                              item?.bannerImage,
                              item?.logo,
                            ),
                            heroImage,
                          )}
                          alt={itemName}
                          onError={(event) => {
                            event.currentTarget.src = heroImage;
                          }}
                        />
                        <strong>{itemName}</strong>
                        <span>
                          <FiStar />{" "}
                          {Number(
                            item?.rating || item?.averageRating || 0,
                          ).toFixed(1)}
                        </span>
                        <small>{first(item?.city, item?.state, "India")}</small>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-content">
                  More similar businesses will appear here as businesses
                  register on BizConnect.
                </div>
              )}
            </section>
          </div>

          <aside className="business-sidebar">
            <section id="contact-business" className="side-card contact-card">
              <div className="side-title-row">
                <div>
                  <h2>Contact Business</h2>
                  <p>Connect with {name}</p>
                </div>
                <span className="open-badge">
                  {business?.status === false ? "Closed" : "Open Now"}
                </span>
              </div>

              {phone ? (
                <a href={`tel:${phone}`} className="call-button">
                  <FiPhone /> Call Now
                </a>
              ) : (
                <button type="button" className="call-button" disabled>
                  <FiPhone /> Phone not added
                </button>
              )}

              <div className="contact-action-grid">
                <a
                  href={
                    phone
                      ? `https://wa.me/${String(phone).replace(/\D/g, "")}`
                      : "#"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <FiMessageCircle /> WhatsApp
                </a>
                <a href={email ? `mailto:${email}` : "#"}>
                  <FiMail /> Send Enquiry
                </a>
                <a
                  href={website || "#"}
                  target={website ? "_blank" : undefined}
                  rel={website ? "noreferrer" : undefined}
                >
                  <FiGlobe /> Website
                </a>
                <a href={email ? `mailto:${email}` : "#"}>
                  <FiMail /> Email
                </a>
              </div>

              <a
                className="directions-button"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noreferrer"
              >
                <FiNavigation /> Get Directions
              </a>
            </section>

            <section className="side-card green-side-card">
              <span className="small-green-label">Need a service?</span>
              <h3>Get connected with {name}</h3>
              <p>
                Explore available services, products and business information.
              </p>
              <a href="#services">View Services →</a>
            </section>

            <section className="side-card">
              <h2>Business Information</h2>
              <div className="info-list">
                <div>
                  <FiTool />
                  <span>Business Type</span>
                  <strong>{first(business?.businessType, "Business")}</strong>
                </div>
                <div>
                  <FiCalendar />
                  <span>Year Established</span>
                  <strong>{business?.yearEstablished || "Not Added"}</strong>
                </div>
                <div>
                  <FiMail />
                  <span>Email</span>
                  <strong>{email || "Not Added"}</strong>
                </div>
                <div>
                  <FiPhone />
                  <span>Phone</span>
                  <strong>{phone || "Not Added"}</strong>
                </div>
                <div>
                  <FiMapPin />
                  <span>Service Area</span>
                  <strong>{city} & Surrounding Areas</strong>
                </div>
                <div>
                  <FiGlobe />
                  <span>Languages</span>
                  <strong>
                    {first(business?.languages, "English, Hindi, Marathi")}
                  </strong>
                </div>
              </div>

              <div className="share-row">
                <span>Share this business</span>
                <div>
                  <button type="button">
                    <FiShare2 />
                  </button>
                  <button type="button">
                    <FiHeart />
                  </button>
                </div>
              </div>
            </section>

            <section className="side-card">
              <h2>Business Hours</h2>
              <div className="hours-list">
                {weekDays.map(([label, key]) => (
                  <div key={key}>
                    <strong>{label}</strong>
                    <span>{currentHours(key)}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="side-card why-card">
              <h2>Why Customers Choose Us</h2>
              <p>
                <FiCheckCircle /> Business information on one platform
              </p>
              <p>
                <FiCheckCircle /> Easy contact and enquiry options
              </p>
              <p>
                <FiCheckCircle /> Services and products in one place
              </p>
              <p>
                <FiCheckCircle /> Local business discovery
              </p>
              <p>
                <FiCheckCircle /> Secure BizConnect experience
              </p>
            </section>

            <section className="side-card claim-card">
              <h2>Is this your business?</h2>
              <p>
                Business owners can register and manage their own business
                information, services and products.
              </p>
              <Link href="/register/business" className="outline-green-button">
                Register Your Business
              </Link>
            </section>
          </aside>
        </div>
      </div>

      {showGallery && (
        <div className="gallery-modal" role="dialog" aria-modal="true">
          <button
            type="button"
            className="gallery-close"
            onClick={() => setShowGallery(false)}
            aria-label="Close gallery"
          >
            <FiX />
          </button>

          <div className="gallery-viewer">
            <img
              src={imageUrl(gallery[activeImage] || heroImage)}
              alt={`${name} gallery`}
              onError={(event) => {
                event.currentTarget.src = heroImage;
              }}
            />

            <div className="gallery-thumbs">
              {gallery.map((photo, index) => (
                <button
                  type="button"
                  key={`${photo}-${index}`}
                  className={index === activeImage ? "selected" : ""}
                  onClick={() => setActiveImage(index)}
                >
                  <img src={imageUrl(photo, heroImage)} alt="" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
