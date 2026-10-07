"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiHeart,
  FiMapPin,
  FiMail,
  FiPhone,
  FiShield,
  FiStar,
  FiTruck,
  FiRefreshCw,
  FiTag,
  FiPackage,
  FiUser,
  FiMessageCircle,
  FiXCircle,
} from "react-icons/fi";

import { MdVerified } from "react-icons/md";

import api from "@/services/api";

import "./product-details.css";

// =====================================================
// BACKEND
// =====================================================

const BACKEND_ORIGIN =
  process.env.NEXT_PUBLIC_API_ORIGIN || "http://localhost:5000";

// =====================================================
// INDIA LOCATION DATA
// =====================================================

const INDIA_LOCATIONS = {
  Maharashtra: [
    "Mumbai",
    "Pune",
    "Nagpur",
    "Nashik",
    "Aurangabad",
    "Thane",
    "Navi Mumbai",
    "Kolhapur",
    "Solapur",
    "Satara",
    "Sangli",
    "Ahmednagar",
  ],

  Karnataka: [
    "Bengaluru",
    "Mysuru",
    "Mangaluru",
    "Hubballi",
    "Belagavi",
    "Shivamogga",
    "Tumakuru",
  ],

  Gujarat: [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Gandhinagar",
    "Bhavnagar",
    "Jamnagar",
  ],

  Delhi: ["New Delhi", "Delhi"],

  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Salem",
    "Tiruchirappalli",
    "Tiruppur",
    "Vellore",
  ],

  Telangana: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar"],

  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri", "Asansol"],

  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner"],

  UttarPradesh: [
    "Lucknow",
    "Kanpur",
    "Noida",
    "Ghaziabad",
    "Agra",
    "Varanasi",
    "Prayagraj",
    "Meerut",
  ],

  Kerala: [
    "Kochi",
    "Thiruvananthapuram",
    "Kozhikode",
    "Thrissur",
    "Kollam",
    "Kannur",
  ],

  Punjab: ["Amritsar", "Ludhiana", "Jalandhar", "Patiala", "Bathinda"],

  Haryana: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar"],

  Bihar: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur"],

  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela", "Puri"],

  MadhyaPradesh: ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],

  AndhraPradesh: [
    "Visakhapatnam",
    "Vijayawada",
    "Tirupati",
    "Guntur",
    "Nellore",
  ],

  Assam: ["Guwahati", "Dibrugarh", "Silchar"],

  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro"],

  Chhattisgarh: ["Raipur", "Bhilai", "Bilaspur"],

  Uttarakhand: ["Dehradun", "Haridwar", "Nainital", "Haldwani"],

  Goa: ["Panaji", "Margao", "Vasco da Gama"],
};

const STATE_LABELS = {
  Maharashtra: "Maharashtra",
  Karnataka: "Karnataka",
  Gujarat: "Gujarat",
  Delhi: "Delhi",
  "Tamil Nadu": "Tamil Nadu",
  Telangana: "Telangana",
  "West Bengal": "West Bengal",
  Rajasthan: "Rajasthan",
  UttarPradesh: "Uttar Pradesh",
  Kerala: "Kerala",
  Punjab: "Punjab",
  Haryana: "Haryana",
  Bihar: "Bihar",
  Odisha: "Odisha",
  MadhyaPradesh: "Madhya Pradesh",
  AndhraPradesh: "Andhra Pradesh",
  Assam: "Assam",
  Jharkhand: "Jharkhand",
  Chhattisgarh: "Chhattisgarh",
  Uttarakhand: "Uttarakhand",
  Goa: "Goa",
};

// =====================================================
// HELPERS
// =====================================================

function slugifyImageName(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function idOf(value) {
  if (!value) return "";

  return String(value?._id || value?.id || value);
}

function nameOfCategory(category) {
  if (!category) return "Automobile";

  if (typeof category === "string") {
    return category;
  }

  return (
    category.name || category.title || category.categoryName || "Automobile"
  );
}

function price(value) {
  const n = Number(value);

  if (!Number.isFinite(n)) {
    return "₹0";
  }

  return `₹${n.toLocaleString("en-IN")}`;
}

function discountOf(product) {
  if (Number(product?.discount) > 0) {
    return Number(product.discount);
  }

  const oldPrice = Number(product?.originalPrice || 0);
  const current = Number(product?.price || 0);

  if (oldPrice > current && current >= 0) {
    return Math.round(((oldPrice - current) / oldPrice) * 100);
  }

  return 0;
}

// =====================================================
// IMAGE NORMALIZER
// =====================================================
//
// IMPORTANT:
// Real backend images are inside:
//
// server/uploads/products/
//
// Therefore use:
//
// http://localhost:5000/uploads/products/filename.jpg
//
// =====================================================

function normalizeImage(value, productName = "") {
  const generatedName = slugifyImageName(productName);

  if (!value || typeof value !== "string") {
    if (generatedName) {
      return `${BACKEND_ORIGIN}/uploads/products/${generatedName}.jpg`;
    }

    return "/images/placeholder-product.jpg";
  }

  const image = value.trim();

  if (!image) {
    if (generatedName) {
      return `${BACKEND_ORIGIN}/uploads/products/${generatedName}.jpg`;
    }

    return "/images/placeholder-product.jpg";
  }

  // Full URL
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  // /uploads/products/...
  if (image.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${image}`;
  }

  // uploads/products/...
  if (image.startsWith("uploads/")) {
    return `${BACKEND_ORIGIN}/${image}`;
  }

  // /updates/... compatibility
  if (image.startsWith("/updates/")) {
    return `${BACKEND_ORIGIN}${image}`;
  }

  if (image.startsWith("updates/")) {
    return `${BACKEND_ORIGIN}/${image}`;
  }

  // Filename only
  return `${BACKEND_ORIGIN}/uploads/products/${image}`;
}

// =====================================================
// MAIN PAGE
// =====================================================

export default function ProductDetailsPage() {
  const params = useParams();

  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("Product Details");

  const [wishlisted, setWishlisted] = useState(false);

  const [quantity, setQuantity] = useState(1);

  // ===================================================
  // LOAD PRODUCT
  // ===================================================

  useEffect(() => {
    if (!slug) return;

    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [productResponse, productsResponse] = await Promise.allSettled([
          api.get(`/products/slug/${encodeURIComponent(slug)}`),

          api.get("/products"),
        ]);

        if (productResponse.status !== "fulfilled") {
          throw productResponse.reason;
        }

        const productData =
          productResponse.value?.data?.data ||
          productResponse.value?.data?.product ||
          productResponse.value?.data;

        if (!productData) {
          throw new Error("Product not found");
        }

        const list =
          productsResponse.status === "fulfilled"
            ? productsResponse.value?.data?.data || []
            : [];

        if (!mounted) return;

        setProduct(productData);

        setAllProducts(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Product details error:", err);

        if (mounted) {
          setError(
            err?.response?.data?.message || err?.message || "Product not found",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [slug]);

  // ===================================================
  // RELATED PRODUCTS
  // ===================================================

  const relatedProducts = useMemo(() => {
    if (!product) return [];

    const currentId = idOf(product);
    const categoryId = idOf(product.category);
    const businessId = idOf(product.business);

    const sameCategory = allProducts.filter((item) => {
      if (idOf(item) === currentId) return false;

      return categoryId && idOf(item.category) === categoryId;
    });

    const sameBusiness = allProducts.filter((item) => {
      if (idOf(item) === currentId) return false;

      return businessId && idOf(item.business) === businessId;
    });

    const merged = [...sameCategory, ...sameBusiness];

    const seen = new Set();

    return merged
      .filter((item) => {
        const id = idOf(item);

        if (!id || seen.has(id)) {
          return false;
        }

        seen.add(id);

        return true;
      })
      .slice(0, 5);
  }, [allProducts, product]);

  // ===================================================
  // PRODUCT IMAGES
  // ===================================================

  const images = useMemo(() => {
    if (!product) {
      return [];
    }

    const source = Array.isArray(product.images) ? product.images : [];

    const result = source
      .map((image) => normalizeImage(image, product.productName))
      .filter(Boolean);

    // If MongoDB images[] is empty,
    // automatically use product name.
    if (result.length > 0) {
      return result;
    }

    const generatedName = slugifyImageName(product.productName);

    if (generatedName) {
      return [`${BACKEND_ORIGIN}/uploads/products/${generatedName}.jpg`];
    }

    return ["/images/placeholder-product.jpg"];
  }, [product]);

  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    setSelectedImage(images[0] || "");
  }, [images]);

  // ===================================================
  // LOADING
  // ===================================================

  if (loading) {
    return (
      <div className="product-page-state">
        <div className="product-loader" />

        <h2>Loading product...</h2>

        <p>Getting product information and seller details.</p>
      </div>
    );
  }

  // ===================================================
  // ERROR
  // ===================================================

  if (error || !product) {
    return (
      <div className="product-page-state product-error-state">
        <FiXCircle size={42} />

        <h2>Unable to load product</h2>

        <p>{error || "Product not found"}</p>

        <Link href="/products">Back to Products</Link>
      </div>
    );
  }

  // ===================================================
  // PRODUCT DATA
  // ===================================================

  const categoryName = nameOfCategory(product.category);

  const business = product.business || {};

  const businessName =
    business.businessName || business.name || "Verified Seller";

  const rating = Number(product.rating) || 0;

  const reviewCount = Number(product.reviews) || 0;

  const discount = discountOf(product);

  const originalPrice = Number(product.originalPrice || 0);

  const stock = Number(product.stock || 0);

  const available = product.availability !== "Out of Stock" && stock > 0;

  const highlights =
    Array.isArray(product.highlights) && product.highlights.length
      ? product.highlights
      : [
          "Quality product from a registered seller",
          "Fast and reliable delivery support",
          "Genuine product information",
          "Suitable for everyday use",
        ];

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <main className="product-page">
      <div className="product-container">
        {/* ============================================
            BREADCRUMB
        ============================================ */}

        <div className="product-breadcrumb">
          <Link href="/">Home</Link>

          <span>›</span>

          <Link href="/products">Products</Link>

          <span>›</span>

          <span>{categoryName}</span>

          <span>›</span>

          <strong>{product.productName}</strong>
        </div>

        {/* ============================================
            HERO
        ============================================ */}

        <section className="product-hero-grid">
          {/* ==========================================
              GALLERY
          ========================================== */}

          <div className="product-gallery-shell">
            <div className="product-gallery-thumbs">
              {images.slice(0, 4).map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={`product-thumb ${
                    selectedImage === image ? "active" : ""
                  }`}
                  onClick={() => setSelectedImage(image)}
                >
                  <img
                    src={image}
                    alt={`${product.productName} ${index + 1}`}
                    onError={(event) => {
                      event.currentTarget.src =
                        "/images/placeholder-product.jpg";
                    }}
                  />
                </button>
              ))}

              {images.length > 4 && (
                <button
                  type="button"
                  className="product-more-thumb"
                  onClick={() => setSelectedImage(images[4])}
                >
                  +{images.length - 4}
                  <small>More</small>
                </button>
              )}
            </div>

            <div className="product-main-image-card">
              <button
                type="button"
                className={`product-wishlist ${wishlisted ? "active" : ""}`}
                onClick={() => setWishlisted((value) => !value)}
                aria-label="Save product"
              >
                <FiHeart />
              </button>

              <img
                src={selectedImage || images[0]}
                alt={product.productName}
                className="product-main-image"
                onError={(event) => {
                  const current = event.currentTarget;

                  if (current.dataset.fallback === "used") {
                    return;
                  }

                  current.dataset.fallback = "used";

                  current.src = "/images/placeholder-product.jpg";
                }}
              />
            </div>
          </div>

          {/* ==========================================
              PRODUCT INFORMATION
          ========================================== */}

          <div className="product-information">
            <span className="product-badge">
              {product.bestSeller ? "Bestseller" : "Featured"}
            </span>

            <h1>{product.productName}</h1>

            <p className="product-subtitle">
              {product.description ||
                `${product.productName} from a trusted BizConnect seller.`}
            </p>

            <div className="product-rating-line">
              <span className="product-rating">
                <FiStar />

                {rating ? rating.toFixed(1) : "New"}
              </span>

              <span>({reviewCount} Reviews)</span>

              <span className="rating-separator">•</span>

              <span>
                <FiPackage />{" "}
                {stock > 0
                  ? `${stock}+ in stock`
                  : product.availability || "Available"}
              </span>
            </div>

            <div className="product-price-line">
              <strong>{price(product.price)}</strong>

              {originalPrice > Number(product.price || 0) && (
                <del>{price(originalPrice)}</del>
              )}

              {discount > 0 && <span>{discount}% OFF</span>}
            </div>

            <small className="tax-note">Inclusive of applicable taxes</small>

            <div className="product-trust-row">
              <div>
                <FiShield />

                <b>100% Genuine</b>

                <span>Verified product</span>
              </div>

              <div>
                <FiRefreshCw />

                <b>Easy Returns</b>

                <span>{product.returnPolicy || "7 Days Return"}</span>
              </div>

              <div>
                <FiTruck />

                <b>Fast Delivery</b>

                <span>{product.deliveryTime || "2-4 Days"}</span>
              </div>
            </div>

            <div className="product-highlight-box">
              <h3>Product Highlights</h3>

              <ul>
                {highlights.slice(0, 5).map((item, index) => (
                  <li key={index}>
                    <FiCheck />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="purchase-row">
              <div>
                <label>Quantity</label>

                <div className="quantity-control">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(stock, 1), q + 1))
                    }
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="availability">
                <span className={available ? "dot" : "dot off"} />

                {available ? "Available" : "Out of stock"}
              </div>
            </div>

            <div className="product-action-row">
              <button
                type="button"
                className="outline-action"
                onClick={() =>
                  document.getElementById("product-enquiry")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  })
                }
              >
                <FiMessageCircle />
                Add to Enquiry
              </button>

              <button
                type="button"
                className="green-action"
                onClick={() =>
                  document.getElementById("product-enquiry")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  })
                }
              >
                <FiMessageCircle />
                Enquire Now
              </button>
            </div>
          </div>

          {/* ==========================================
              ENQUIRY
          ========================================== */}

          <ProductEnquiryCard
            product={product}
            allProducts={allProducts}
            quantity={quantity}
          />
        </section>

        {/* ============================================
            TRUST STRIP
        ============================================ */}

        <section className="product-trust-strip">
          <div>
            <FiShield />

            <b>Secure Packaging</b>

            <span>Safe & Damage Free</span>
          </div>

          <div>
            <FiStar />

            <b>Trusted by 10K+ Customers</b>

            <span>Verified buyer experience</span>
          </div>

          <div>
            <FiCheck />

            <b>Quality You Can Trust</b>

            <span>Sourced from trusted sellers</span>
          </div>
        </section>

        {/* ============================================
            TABS
        ============================================ */}

        <section className="product-tabs-card">
          <div className="product-tabs-nav">
            {[
              "Product Details",
              "Specifications",
              `Reviews (${reviewCount})`,
              "Questions & Answers",
            ].map((tab) => (
              <button
                key={tab}
                type="button"
                className={activeTab === tab ? "active" : ""}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="product-tab-content">
            {activeTab === "Product Details" && (
              <div>
                <p>
                  {product.description ||
                    "Product details are available from the seller."}
                </p>

                <div className="detail-meta-grid">
                  <Meta label="Brand" value={product.brand || "—"} />

                  <Meta label="Type" value={categoryName} />

                  <Meta label="Suitable For" value="All Customers" />

                  <Meta label="Shelf Life" value={product.warranty || "—"} />

                  <Meta label="Country of Origin" value="India" />
                </div>
              </div>
            )}

            {activeTab === "Specifications" && (
              <Specifications product={product} />
            )}

            {activeTab === `Reviews (${reviewCount})` && (
              <Reviews product={product} />
            )}

            {activeTab === "Questions & Answers" && (
              <p>Questions and answers for this product will appear here.</p>
            )}
          </div>
        </section>

        {/* ============================================
            SIMILAR PRODUCTS
        ============================================ */}

        {relatedProducts.length > 0 && (
          <section className="product-section">
            <div className="product-section-heading">
              <h2>Similar Products You May Like</h2>

              <Link href="/products">
                View All
                <FiArrowRight />
              </Link>
            </div>

            <div className="product-card-row">
              {relatedProducts.map((item) => (
                <ProductMiniCard key={idOf(item)} product={item} />
              ))}
            </div>
          </section>
        )}

        {/* ============================================
            OFFERS
        ============================================ */}

        <section className="product-section offers-section">
          <div className="product-section-heading">
            <h2>Top Offers & Discounts</h2>

            <span>Available offers</span>
          </div>

          <div className="offers-grid">
            {(Array.isArray(product.offers) && product.offers.length
              ? product.offers.slice(0, 3)
              : [
                  {
                    title: "Best Price Offer",
                    description: "Get competitive pricing from the seller.",
                  },
                  {
                    title: "Fast Delivery",
                    description: `Delivery in ${
                      product.deliveryTime || "2-4 Days"
                    }.`,
                  },
                  {
                    title: "Easy Returns",
                    description: product.returnPolicy || "7 Days Return",
                  },
                ]
            ).map((offer, index) => (
              <div className="offer-box" key={index}>
                <FiTag />

                <div>
                  <b>{offer.title || "Offer"}</b>

                  <p>{offer.description || "Special offer available."}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================
            WHY SHOP
        ============================================ */}

        <section className="why-product-section">
          <div>
            <h2>Why Shop on BizConnect?</h2>

            <p>
              Shop from registered local businesses with transparent product
              information.
            </p>

            <ul>
              <li>
                <FiCheck />
                Verified sellers & genuine products
              </li>

              <li>
                <FiCheck />
                Competitive prices and offers
              </li>

              <li>
                <FiCheck />
                Easy returns & customer support
              </li>

              <li>
                <FiCheck />
                Secure shopping experience
              </li>
            </ul>
          </div>

          <div className="why-shield">
            <FiShield size={82} />
          </div>
        </section>
      </div>
    </main>
  );
}

// =====================================================
// META
// =====================================================

function Meta({ label, value }) {
  return (
    <div>
      <span>{label}</span>

      <b>{value}</b>
    </div>
  );
}

// =====================================================
// SPECIFICATIONS
// =====================================================

function Specifications({ product }) {
  const entries =
    product?.specifications instanceof Object &&
    !Array.isArray(product.specifications)
      ? Object.entries(product.specifications)
      : [];

  if (!entries.length) {
    return <p>No specifications available.</p>;
  }

  return (
    <div className="spec-list">
      {entries.map(([key, value]) => (
        <div key={key}>
          <span>{key}</span>

          <b>{String(value)}</b>
        </div>
      ))}
    </div>
  );
}

// =====================================================
// REVIEWS
// =====================================================

function Reviews({ product }) {
  const rating = Number(product?.rating) || 0;

  return (
    <div className="reviews-panel">
      <div className="review-score">
        <strong>{rating ? rating.toFixed(1) : "0.0"}</strong>

        <span>
          {Array.from({ length: 5 }, (_, i) => (
            <FiStar
              key={i}
              className={i < Math.round(rating) ? "filled" : ""}
            />
          ))}
        </span>

        <small>{product?.reviews || 0} Reviews</small>
      </div>

      <p>
        Customer reviews for this product will be displayed here when available.
      </p>
    </div>
  );
}

// =====================================================
// SIMILAR PRODUCT CARD
// =====================================================

function ProductMiniCard({ product }) {
  const image = normalizeImage(product?.images?.[0], product?.productName);

  const discount = discountOf(product);

  return (
    <Link
      href={`/products/${product.slug || product._id}`}
      className="product-mini-card"
    >
      <div className="mini-image">
        <img
          src={image}
          alt={product.productName || "Product"}
          onError={(event) => {
            const current = event.currentTarget;

            if (current.dataset.fallback === "used") {
              return;
            }

            current.dataset.fallback = "used";

            const generated = slugifyImageName(product.productName);

            if (generated) {
              current.src = `${BACKEND_ORIGIN}/uploads/products/${generated}.png`;

              current.onerror = () => {
                current.src = "/images/placeholder-product.jpg";
              };
            } else {
              current.src = "/images/placeholder-product.jpg";
            }
          }}
        />
      </div>

      <h3>{product.productName}</h3>

      <div className="mini-price">
        {price(product.price)}

        {discount > 0 && <span>{discount}% OFF</span>}
      </div>

      <div className="mini-rating">
        <FiStar />
        {Number(product.rating || 0).toFixed(1)} ({product.reviews || 0})
      </div>
    </Link>
  );
}

// =====================================================
// PRODUCT ENQUIRY
// =====================================================

function ProductEnquiryCard({ product, allProducts, quantity }) {
  const initialState = {
    selectedProduct: product?._id || product?.id || "",

    customerName: "",

    email: "",

    phone: "",

    state: "Maharashtra",

    city: "Pune",

    quantity: String(quantity || 1),

    contactMethod: "WhatsApp",

    message: "",
  };

  const [form, setForm] = useState(initialState);

  const [submitting, setSubmitting] = useState(false);

  const [status, setStatus] = useState({
    type: "",
    text: "",
  });

  // ================================================
  // KEEP CURRENT PRODUCT SELECTED
  // ================================================

  useEffect(() => {
    setForm((current) => ({
      ...current,

      selectedProduct: product?._id || product?.id || current.selectedProduct,

      quantity: String(quantity || 1),
    }));
  }, [product, quantity]);

  // ================================================
  // AVAILABLE CITIES
  // ================================================

  const availableCities = INDIA_LOCATIONS[form.state] || [];

  // ================================================
  // PRODUCT SELECTED FROM DROPDOWN
  // ================================================

  const selectedProduct =
    allProducts.find((item) => idOf(item) === String(form.selectedProduct)) ||
    product;

  // ================================================
  // CHANGE HANDLER
  // ================================================

  function change(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // ================================================
  // STATE CHANGE
  // ================================================

  function changeState(event) {
    const nextState = event.target.value;

    const cities = INDIA_LOCATIONS[nextState] || [];

    setForm((current) => ({
      ...current,

      state: nextState,

      city: cities[0] || "",
    }));
  }

  // ================================================
  // SUBMIT
  // ================================================

  async function submit(event) {
    event.preventDefault();

    setStatus({
      type: "",
      text: "",
    });

    if (!form.customerName.trim()) {
      setStatus({
        type: "error",
        text: "Please enter your name.",
      });

      return;
    }

    if (!form.phone.trim()) {
      setStatus({
        type: "error",
        text: "Please enter your mobile number.",
      });

      return;
    }

    if (!form.state) {
      setStatus({
        type: "error",
        text: "Please select a state.",
      });

      return;
    }

    if (!form.city) {
      setStatus({
        type: "error",
        text: "Please select a city.",
      });

      return;
    }

    if (!selectedProduct) {
      setStatus({
        type: "error",
        text: "Please select a product.",
      });

      return;
    }

    try {
      setSubmitting(true);

      const location = `${form.city}, ${STATE_LABELS[form.state] || form.state}`;

      const payload = {
        customerName: form.customerName.trim(),

        name: form.customerName.trim(),

        email: form.email.trim(),

        phone: form.phone.trim(),

        city: form.city,

        state: STATE_LABELS[form.state] || form.state,

        location,

        quantity: Number(form.quantity || 1),

        contactMethod: form.contactMethod,

        message: form.message.trim(),

        product: selectedProduct?._id || selectedProduct?.id,

        productId: selectedProduct?._id || selectedProduct?.id,

        productName: selectedProduct?.productName || "",

        business:
          selectedProduct?.business?._id ||
          selectedProduct?.business ||
          undefined,

        source: "Product Details",
      };

      const response = await api.post("/enquiries", payload);

      if (response?.data?.success === false) {
        throw new Error(response?.data?.message || "Unable to send enquiry");
      }

      setStatus({
        type: "success",
        text: "Enquiry sent successfully. The seller will contact you soon.",
      });

      setForm((current) => ({
        ...current,

        customerName: "",
        email: "",
        phone: "",
        message: "",
      }));
    } catch (err) {
      console.error("Product enquiry error:", err);

      setStatus({
        type: "error",
        text:
          err?.response?.data?.message ||
          err?.message ||
          "Unable to send enquiry.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  // ================================================
  // UI
  // ================================================

  return (
    <aside className="product-enquiry-card" id="product-enquiry">
      <h2>Send Product Enquiry</h2>

      <p>Get best price & offers from verified sellers</p>

      <form onSubmit={submit}>
        {/* ========================================
            PRODUCT
        ======================================== */}

        <label>Select Product</label>

        <div className="select-like">
          <FiPackage />

          <select
            name="selectedProduct"
            value={form.selectedProduct}
            onChange={change}
          >
            {allProducts.length > 0 ? (
              allProducts.map((item) => (
                <option key={idOf(item)} value={idOf(item)}>
                  {item.productName}
                </option>
              ))
            ) : (
              <option value={product?._id || product?.id || ""}>
                {product?.productName || "Product"}
              </option>
            )}
          </select>

          <FiChevronDown />
        </div>

        {/* ========================================
            QUANTITY
        ======================================== */}

        <label>
          Quantity <span>Optional</span>
        </label>

        <div className="select-like">
          <select name="quantity" value={form.quantity} onChange={change}>
            <option value="1">1</option>

            <option value="2">2</option>

            <option value="5">5</option>

            <option value="10">10</option>

            <option value="25">25</option>

            <option value="50">50</option>

            <option value="100">100</option>
          </select>

          <FiChevronDown />
        </div>

        {/* ========================================
            STATE
        ======================================== */}

        <label>Your State</label>

        <div className="select-like">
          <FiMapPin />

          <select name="state" value={form.state} onChange={changeState}>
            {Object.keys(INDIA_LOCATIONS).map((state) => (
              <option key={state} value={state}>
                {STATE_LABELS[state] || state}
              </option>
            ))}
          </select>

          <FiChevronDown />
        </div>

        {/* ========================================
            CITY
        ======================================== */}

        <label>Your City</label>

        <div className="select-like">
          <FiMapPin />

          <select name="city" value={form.city} onChange={change}>
            {availableCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <FiChevronDown />
        </div>

        {/* ========================================
            NAME
        ======================================== */}

        <label>Your Name</label>

        <div className="input-like">
          <FiUser />

          <input
            name="customerName"
            value={form.customerName}
            onChange={change}
            placeholder="Enter your full name"
          />
        </div>

        {/* ========================================
            MOBILE
        ======================================== */}

        <label>Mobile Number</label>

        <div className="input-like">
          <FiPhone />

          <input
            name="phone"
            value={form.phone}
            onChange={change}
            placeholder="Enter your mobile number"
            inputMode="tel"
          />
        </div>

        {/* ========================================
            EMAIL
        ======================================== */}

        <label>
          Email <span>Optional</span>
        </label>

        <div className="input-like">
          <FiMail />

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={change}
            placeholder="Enter your email"
          />
        </div>

        {/* ========================================
            CONTACT METHOD
        ======================================== */}

        <label>Preferred Contact Method</label>

        <div className="contact-methods">
          {["WhatsApp", "Call", "Email"].map((method) => (
            <button
              type="button"
              key={method}
              className={form.contactMethod === method ? "active" : ""}
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  contactMethod: method,
                }))
              }
            >
              {method === "WhatsApp" ? (
                <FiMessageCircle />
              ) : method === "Call" ? (
                <FiPhone />
              ) : (
                <FiMail />
              )}

              {method}
            </button>
          ))}
        </div>

        {/* ========================================
            MESSAGE
        ======================================== */}

        <label>
          Additional Message <span>Optional</span>
        </label>

        <textarea
          name="message"
          value={form.message}
          onChange={change}
          maxLength={300}
          placeholder="Tell us more about your requirement..."
        />

        {/* ========================================
            STATUS
        ======================================== */}

        {status.text && (
          <div className={`enquiry-status ${status.type}`}>
            {status.type === "success" ? <FiCheck /> : <FiXCircle />}

            {status.text}
          </div>
        )}

        {/* ========================================
            SUBMIT
        ======================================== */}

        <button className="send-enquiry" type="submit" disabled={submitting}>
          {submitting ? "Sending..." : "Send Enquiry"}
        </button>

        <small className="response-note">
          You will receive responses from the seller.
        </small>

        <div className="response-icons">
          <span>
            <FiMessageCircle />
            WhatsApp
          </span>

          <span>
            <FiPhone />
            Call
          </span>

          <span>
            <FiMail />
            Email
          </span>
        </div>
      </form>

      {/* ==========================================
          SELLER
      ========================================== */}

      <div className="seller-mini-card">
        <div className="seller-mini-avatar">
          <FiUser />
        </div>

        <div>
          <b>{product?.business?.businessName || "Verified Seller"}</b>

          <span>
            <FiStar />
            {Number(product?.business?.rating || product?.rating || 0).toFixed(
              1,
            )}{" "}
            Seller Rating
          </span>

          <small>
            <FiMapPin />

            {[product?.business?.city, product?.business?.state]
              .filter(Boolean)
              .join(", ") || "India"}
          </small>
        </div>

        <MdVerified />
      </div>
    </aside>
  );
}
