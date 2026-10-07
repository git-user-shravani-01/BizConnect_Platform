"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, MapPin, Phone, Star } from "lucide-react";
import api from "@/services/api";
import "./EntityPage.css";

const unwrap = (response) => {
  const body = response?.data;
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  return body?.data || body || null;
};

const first = (...values) =>
  values.find((v) => v !== undefined && v !== null && String(v).trim() !== "");

const titleOf = (item, type) =>
  type === "business"
    ? first(item?.businessName, item?.name, "Business")
    : type === "service"
      ? first(item?.serviceName, item?.name, "Service")
      : type === "product"
        ? first(item?.productName, item?.name, "Product")
        : first(item?.name, item?.title, item?.categoryName, "Category");

const imageOf = (item) =>
  first(
    item?.image,
    item?.coverImage,
    item?.bannerImage,
    item?.logo,
    item?.images?.[0],
    "/images/businesses/default-business.jpg",
  );

const galleryOf = (item) => {
  const values = [
    item?.image,
    item?.coverImage,
    item?.bannerImage,
    ...(Array.isArray(item?.images) ? item.images : []),
    ...(Array.isArray(item?.gallery) ? item.gallery : []),
  ].filter(Boolean);
  return [...new Set(values)];
};

const idOf = (item) => String(item?._id || item?.id || "");

function Loading() {
  return (
    <div className="entity-shell">
      <div className="entity-loading">
        <div className="entity-spinner" />
        <p>Loading details...</p>
      </div>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="entity-shell">
      <div className="entity-state">
        <h2>Unable to load this page</h2>
        <p>{message || "The requested content could not be found."}</p>
        <Link href="/" className="entity-primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function EntityPage({ type, id }) {
  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const endpoint =
          type === "business"
            ? `/businesses/${id}`
            : type === "service"
              ? `/services/${id}`
              : type === "product"
                ? `/products/${id}`
                : `/categories/${id}`;

        const response = await api.get(endpoint);
        const data = unwrap(response);

        if (!active) return;

        if (!data || (Array.isArray(data) && data.length === 0)) {
          setError("No details were returned for this item.");
          return;
        }

        setItem(Array.isArray(data) ? data[0] : data);

        if (type === "business") {
          const [servicesResponse, productsResponse] = await Promise.allSettled(
            [
              api.get(`/services?business=${encodeURIComponent(id)}&limit=8`),
              api.get(`/products?business=${encodeURIComponent(id)}&limit=8`),
            ],
          );

          const collect = (result) => {
            if (result.status !== "fulfilled") return [];
            const value = unwrap(result.value);
            return Array.isArray(value) ? value : value?.data || [];
          };

          if (active)
            setRelated([
              ...collect(servicesResponse),
              ...collect(productsResponse),
            ]);
        }

        if (type === "category") {
          const results = await Promise.allSettled([
            api.get(`/businesses?category=${encodeURIComponent(id)}&limit=8`),
            api.get(`/services?category=${encodeURIComponent(id)}&limit=8`),
            api.get(`/products?category=${encodeURIComponent(id)}&limit=8`),
          ]);

          const collect = (result) => {
            if (result.status !== "fulfilled") return [];
            const value = unwrap(result.value);
            return Array.isArray(value) ? value : value?.data || [];
          };

          if (active) setRelated(results.flatMap(collect));
        }
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Unable to connect to the BizConnect API.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) load();
    else {
      setError("Invalid content ID.");
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [type, id]);

  const title = useMemo(() => titleOf(item, type), [item, type]);
  const gallery = useMemo(() => galleryOf(item), [item]);

  if (loading) return <Loading />;
  if (error || !item) return <ErrorState message={error} />;

  const rating = Number(first(item.rating, item.averageRating, 0));
  const city = first(item.city, item.location?.city);
  const state = first(item.state, item.location?.state);
  const description = first(
    item.description,
    item.about,
    item.shortDescription,
    `Explore ${title} on BizConnect India.`,
  );

  return (
    <main className="entity-shell">
      <div className="entity-container">
        <Link href="/" className="entity-back">
          <ArrowLeft size={17} /> Back to Home
        </Link>

        <section className="entity-hero">
          <div className="entity-gallery">
            <div className="entity-main-image">
              <img src={imageOf(item)} alt={title} />
            </div>

            {gallery.length > 1 && (
              <div className="entity-thumbs">
                {gallery.slice(0, 5).map((src, index) => (
                  <img
                    key={`${src}-${index}`}
                    src={src}
                    alt={`${title} ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="entity-info">
            <div className="entity-type">
              {type === "business"
                ? "Business"
                : type === "service"
                  ? "Service"
                  : type === "product"
                    ? "Product"
                    : "Category"}
            </div>

            <h1>{title}</h1>

            {rating > 0 && (
              <div className="entity-rating">
                <Star size={18} fill="currentColor" />
                <strong>{rating.toFixed(1)}</strong>
                <span>
                  ({item.reviewCount || item.reviewsCount || 0} reviews)
                </span>
              </div>
            )}

            {(city || state) && (
              <div className="entity-line">
                <MapPin size={18} />
                <span>{[city, state].filter(Boolean).join(", ")}</span>
              </div>
            )}

            {item.mobile || item.phone || item.contactNumber ? (
              <div className="entity-line">
                <Phone size={18} />
                <span>
                  {first(item.mobile, item.phone, item.contactNumber)}
                </span>
              </div>
            ) : null}

            {(item.isVerified ||
              item.verified ||
              item.verificationStatus === "Verified") && (
              <div className="entity-verified">
                <CheckCircle2 size={17} /> Verified on BizConnect
              </div>
            )}

            <p className="entity-description">{description}</p>

            {type === "business" && (
              <div className="entity-actions">
                <a
                  href={`tel:${first(item.mobile, item.phone, item.contactNumber, "")}`}
                  className="entity-primary"
                >
                  Contact Business
                </a>
                <Link
                  href={`/search?q=${encodeURIComponent(title)}`}
                  className="entity-secondary"
                >
                  Explore More
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="entity-section">
          <h2>About {title}</h2>
          <p>{description}</p>

          {item.address && (
            <div className="entity-detail-box">
              <MapPin size={20} />
              <span>{item.address}</span>
            </div>
          )}

          {item.businessHours && (
            <div className="entity-detail-box">
              <strong>Business Hours</strong>
              <span>
                {typeof item.businessHours === "string"
                  ? item.businessHours
                  : "Business timings are available on the listing."}
              </span>
            </div>
          )}
        </section>

        {(type === "business" || type === "category") && (
          <section className="entity-section">
            <div className="entity-section-head">
              <h2>
                {type === "business"
                  ? "Services & Products"
                  : "Explore in this Category"}
              </h2>
              <Link href={`/search?q=${encodeURIComponent(title)}`}>
                View All →
              </Link>
            </div>

            {related.length ? (
              <div className="entity-grid">
                {related.slice(0, 12).map((entry) => {
                  const entryId = idOf(entry);
                  const entryType = entry.businessName
                    ? "businesses"
                    : entry.serviceName
                      ? "services"
                      : "products";
                  const entryKind = entry.businessName
                    ? "business"
                    : entry.serviceName
                      ? "service"
                      : "product";
                  return (
                    <Link
                      key={`${entryType}-${entryId}`}
                      href={`/${entryType}/${entryId}`}
                      className="entity-card"
                    >
                      <img
                        src={imageOf(entry)}
                        alt={titleOf(entry, entryKind)}
                      />
                      <div>
                        <h3>{titleOf(entry, entryKind)}</h3>
                        {entry.price ? (
                          <strong>₹{entry.price}</strong>
                        ) : (
                          <small>View details →</small>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="entity-muted">
                No related listings are available yet.
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
