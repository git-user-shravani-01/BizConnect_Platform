"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiChevronDown,
  FiClock,
  FiFileText,
  FiMapPin,
  FiMessageCircle,
  FiPhone,
  FiShield,
  FiStar,
  FiTool,
  FiUsers,
  FiXCircle,
} from "react-icons/fi";

import api from "@/services/api";

import "./ServiceDetails.css";
const ENQUIRY_SERVICES = [
  { value: "Car Service", label: "🚗 Car Service" },
  { value: "Home Cleaning", label: "🧹 Home Cleaning" },
  { value: "Hair Spa", label: "💇 Hair Spa" },
  { value: "Dentist", label: "🦷 Dentist" },
  { value: "Electrician", label: "⚡ Electrician" },
  { value: "Plumbing", label: "🔧 Plumbing" },
  { value: "Interior Design", label: "🏠 Interior Design" },
  { value: "AC Repair", label: "❄️ AC Repair" },
  { value: "Pest Control", label: "🪳 Pest Control" },
  { value: "Painting", label: "🎨 Painting" },
  { value: "Appliance Repair", label: "🔌 Appliance Repair" },
  { value: "Car Wash", label: "🚘 Car Wash" },
  { value: "Salon", label: "💇 Salon" },
  { value: "Photography", label: "📷 Photography" },
];

const ENQUIRY_CATEGORIES = [
  "Automotive",
  "Home Services",
  "Beauty & Wellness",
  "Healthcare",
  "Education",
  "Professional Services",
  "Repair & Maintenance",
  "Construction",
  "Interior & Design",
  "Events & Photography",
  "Cleaning Services",
  "Personal Services",
  "Other",
];
// =====================================================
// DEFAULT SERVICE DATA
// =====================================================

const DEFAULT_SERVICES = {
  "car-service": {
    name: "Car Service",
    category: "Automotive",
    description:
      "Professional car servicing, maintenance and repair services for your vehicle.",
    about:
      "Get reliable car servicing from experienced professionals. Compare service providers and find the right car care solution for your vehicle.",
    price: 499,
    image:
      "https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&w=1400&q=85",
    features: [
      "Professional vehicle inspection",
      "Engine and oil service",
      "Brake and battery check",
      "Experienced technicians",
      "Transparent service pricing",
    ],
  },

  "home-cleaning": {
    name: "Home Cleaning",
    category: "Home Services",
    description:
      "Professional home cleaning services for apartments, houses and offices.",
    about:
      "Book reliable professionals for deep cleaning, regular cleaning and complete home maintenance.",
    price: 799,
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=85",
    features: [
      "Deep home cleaning",
      "Kitchen cleaning",
      "Bathroom cleaning",
      "Professional equipment",
      "Flexible scheduling",
    ],
  },

  "hair-spa": {
    name: "Hair Spa",
    category: "Beauty",
    description:
      "Professional hair spa and hair care services from experienced salons.",
    about:
      "Discover salons and professionals offering hair spa, scalp care and complete hair treatment services.",
    price: 499,
    image:
      "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1400&q=85",
    features: [
      "Hair cleansing",
      "Deep conditioning",
      "Scalp treatment",
      "Professional stylists",
      "Hair care consultation",
    ],
  },

  dentist: {
    name: "Dentist",
    category: "Healthcare",
    description: "Find professional dentists and dental clinics near you.",
    about:
      "Connect with dental professionals and clinics for consultations, cleaning and dental treatments.",
    price: 300,
    image:
      "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1400&q=85",
    features: [
      "Dental consultation",
      "Professional examination",
      "Teeth cleaning",
      "Experienced dentists",
      "Modern dental facilities",
    ],
  },

  electrician: {
    name: "Electrician",
    category: "Home Services",
    description:
      "Professional electrical repair, installation and maintenance services.",
    about:
      "Find experienced electricians for residential and commercial electrical work.",
    price: 299,
    image:
      "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1400&q=85",
    features: [
      "Electrical repair",
      "Switch and socket installation",
      "Wiring inspection",
      "Experienced electricians",
      "Safe electrical work",
    ],
  },

  plumbing: {
    name: "Plumbing",
    category: "Home Services",
    description:
      "Professional plumbing repair, installation and maintenance services.",
    about:
      "Find trusted plumbers for pipe installation, leakage repair and other plumbing requirements.",
    price: 349,
    image:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=1400&q=85",
    features: [
      "Pipe installation",
      "Leakage repair",
      "Bathroom plumbing",
      "Drainage solutions",
      "Professional plumbers",
    ],
  },

  "interior-design": {
    name: "Interior Design",
    category: "Home Services",
    description:
      "Professional interior design services for homes, offices and commercial spaces.",
    about:
      "Connect with interior designers for residential, office and commercial interior projects.",
    price: 999,
    image:
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85",
    features: [
      "Interior consultation",
      "Space planning",
      "Furniture planning",
      "Professional designers",
      "Residential and commercial projects",
    ],
  },

  "ac-repair": {
    name: "AC Repair",
    category: "Home Services",
    description: "Professional AC repair, servicing and installation services.",
    about:
      "Find experienced AC technicians for repair, maintenance, installation and servicing.",
    price: 399,
    image:
      "https://thearchitectsdiary.com/wp-content/uploads/2020/11/ac-repair-service-.jpg",
    features: [
      "AC inspection",
      "AC servicing",
      "Cooling problem repair",
      "Gas checking",
      "Installation support",
    ],
  },
};

// =====================================================
// HELPERS
// =====================================================

function slugToName(slug) {
  return String(slug || "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function normalizeImage(image) {
  if (!image) return "";

  if (Array.isArray(image)) {
    image = image[0];
  }

  if (typeof image !== "string") return "";

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("/")
  ) {
    return image;
  }

  return `/${image}`;
}

function getImage(service, fallback) {
  const values = [
    service?.image,
    service?.images?.[0],
    service?.thumbnail,
    service?.serviceImage,
  ];

  for (const value of values) {
    const image = normalizeImage(value);

    if (image) {
      return image;
    }
  }

  return fallback || "";
}

function formatPrice(value) {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    return "Contact for price";
  }

  return `₹${number.toLocaleString("en-IN")}`;
}

function extractArray(response) {
  const data = response?.data;

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.data)) return data.data;

  if (Array.isArray(data?.services)) return data.services;

  return [];
}

function getBusinessId(business) {
  return business?._id || business?.id || business?.businessId || "";
}

function getBusinessName(business) {
  return (
    business?.businessName || business?.name || business?.title || "Business"
  );
}

function getBusinessImage(business) {
  return normalizeImage(
    business?.image ||
      business?.logo ||
      business?.coverImage ||
      business?.profileImage ||
      business?.businessImage,
  );
}

function getBusinessLocation(business) {
  return (
    business?.city ||
    business?.location ||
    [business?.city, business?.state].filter(Boolean).join(", ") ||
    "India"
  );
}

// =====================================================
// PAGE
// =====================================================

export default function ServiceDetailsPage() {
  const params = useParams();

  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

  const [service, setService] = useState(null);
  const [businesses, setBusinesses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    service: "",
    category: "",
    propertyType: "Home",
    location: "Pune, Maharashtra",
    description: "",
    preferredDate: "",
    preferredTime: "",
    phone: "",
  });

  // =====================================================
  // LOAD SERVICE
  // =====================================================

  useEffect(() => {
    if (!slug) return;

    let mounted = true;

    async function loadService() {
      try {
        setLoading(true);
        setError("");

        const requestedSlug = String(slug).toLowerCase();

        // -------------------------------------------------
        // STEP 1:
        // PUBLIC GET /services
        // -------------------------------------------------

        let services = [];

        try {
          const response = await api.get("/services?page=1&limit=100");

          services = extractArray(response);
        } catch (listError) {
          console.warn("Service list request failed:", listError?.message);
        }

        // -------------------------------------------------
        // STEP 2:
        // FIND SERVICE BY:
        // ID / EXACT SLUG / PREFIX SLUG / NAME
        // -------------------------------------------------

        let matchedService = services.find((item) => {
          const itemId = String(item?._id || item?.id || "").toLowerCase();

          const itemSlug = String(item?.slug || "").toLowerCase();

          const itemName = String(
            item?.serviceName || item?.name || item?.title || "",
          )
            .toLowerCase()
            .trim();

          const requestedName = requestedSlug.replace(/-/g, " ").trim();

          return (
            itemId === requestedSlug ||
            itemSlug === requestedSlug ||
            itemSlug.startsWith(`${requestedSlug}-`) ||
            itemName === requestedName
          );
        });

        // -------------------------------------------------
        // STEP 3:
        // IF SERVICE WAS FOUND, FETCH COMPLETE RECORD
        // -------------------------------------------------

        if (matchedService?._id || matchedService?.id) {
          const id = matchedService._id || matchedService.id;

          try {
            const detailResponse = await api.get(
              `/services/${encodeURIComponent(id)}`,
            );

            const detailed =
              detailResponse?.data?.data ||
              detailResponse?.data?.service ||
              detailResponse?.data;

            if (detailed) {
              matchedService = detailed;
            }
          } catch (detailError) {
            console.warn(
              "Detailed service request failed. Using list data.",
              detailError?.message,
            );
          }
        }

        // -------------------------------------------------
        // STEP 4:
        // USE FALLBACK DATA IF DATABASE HAS NO MATCH
        // -------------------------------------------------

        const fallback = DEFAULT_SERVICES[requestedSlug];

        if (!matchedService && !fallback) {
          throw new Error("Service not found");
        }

        if (!mounted) return;

        setService(matchedService || fallback);

        // -------------------------------------------------
        // PROVIDERS FROM SERVICE RESPONSE
        // -------------------------------------------------

        let providers = [];

        if (Array.isArray(matchedService?.businesses)) {
          providers = matchedService.businesses;
        } else if (Array.isArray(matchedService?.providers)) {
          providers = matchedService.providers;
        } else if (matchedService?.business) {
          providers = [matchedService.business];
        }

        setBusinesses(providers);

        const serviceName =
          matchedService?.serviceName ||
          matchedService?.name ||
          matchedService?.title ||
          fallback?.name ||
          slugToName(slug);

        const categoryName =
          matchedService?.category?.name ||
          matchedService?.category?.title ||
          matchedService?.categoryName ||
          fallback?.category ||
          "Professional Services";

        setForm((previous) => ({
          ...previous,
          service: serviceName,
          category: categoryName,
        }));
      } catch (err) {
        console.error("Service page error:", err);

        if (mounted) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Failed to load service",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadService();

    return () => {
      mounted = false;
    };
  }, [slug]);

  // =====================================================
  // DISPLAY DATA
  // =====================================================

  const display = useMemo(() => {
    const requestedSlug = String(slug || "").toLowerCase();

    const fallback = DEFAULT_SERVICES[requestedSlug] || {
      name: slugToName(slug),
      category: "Professional Services",
      description:
        "Find trusted businesses and professionals offering this service.",
      about:
        "Connect with trusted professionals and businesses through BizConnect.",
      price: 0,
      image: "",
      features: [
        "Verified service providers",
        "Professional service",
        "Transparent pricing",
        "Customer support",
        "Reliable service",
      ],
    };

    const current = service || {};

    return {
      ...fallback,
      ...current,

      name:
        current?.serviceName ||
        current?.name ||
        current?.title ||
        fallback.name,

      category:
        current?.category?.name ||
        current?.category?.title ||
        current?.categoryName ||
        fallback.category,

      description: current?.description || fallback.description,

      about: current?.about || current?.description || fallback.about,

      price: current?.price ?? current?.startingPrice ?? fallback.price,

      priceUnit: current?.priceUnit || fallback.priceUnit || "Starting",

      image: getImage(current, fallback.image),

      rating: Number(current?.rating) || 4.7,

      reviews: Number(current?.reviews) || Number(current?.reviewCount) || 0,

      features:
        Array.isArray(current?.features) && current.features.length
          ? current.features
          : fallback.features,
    };
  }, [service, slug]);

  // =====================================================
  // FORM
  // =====================================================

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    if (!form.location.trim()) {
      setFormError("Please enter your location.");
      return;
    }

    if (!form.phone.trim()) {
      setFormError("Please enter your phone number.");
      return;
    }

    try {
      setSubmitting(true);

      const serviceId = service?._id || service?.id || null;

      const categoryId =
        service?.category?._id || service?.category?.id || null;

      const payload = {
        service: serviceId || form.service,

        serviceName: display.name,

        category: categoryId || form.category,

        propertyType: form.propertyType,

        location: form.location,

        description: form.description,

        preferredDate: form.preferredDate || null,

        preferredTime: form.preferredTime || null,

        phone: form.phone,

        serviceId,

        business: service?.business?._id || service?.business || null,
      };

      const response = await api.post("/enquiries", payload);

      if (response?.data?.success === false) {
        throw new Error(response?.data?.message || "Failed to send enquiry");
      }

      setSuccessMessage(
        "Enquiry sent successfully. Businesses will contact you soon.",
      );

      setForm((previous) => ({
        ...previous,
        description: "",
        preferredDate: "",
        preferredTime: "",
      }));
    } catch (err) {
      console.error("Enquiry error:", err);

      setFormError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to send enquiry. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="service-page-loader">
        <div className="service-loader-circle" />

        <h2>Loading service...</h2>

        <p>Getting service information and providers.</p>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="service-page-error">
        <FiXCircle size={42} />

        <h2>Unable to load service</h2>

        <p>{error}</p>

        <Link href="/services">Back to Services</Link>
      </div>
    );
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <main className="service-details-page">
      <div className="service-container">
        {/* =================================================
            BREADCRUMB
        ================================================= */}

        <div className="service-breadcrumb">
          <Link href="/">Home</Link>
          <span>›</span>

          <Link href="/services">Services</Link>

          <span>›</span>

          <span>{display.category}</span>

          <span>›</span>

          <strong>{display.name}</strong>
        </div>

        {/* =================================================
            HERO
        ================================================= */}

        <section className="service-hero">
          <div className="service-hero-left">
            <div className="service-category-badge">
              <FiTool />
              {display.category}
            </div>

            <h1>{display.name}</h1>

            <p className="service-short-description">{display.description}</p>

            <div className="service-rating-row">
              <span className="rating">
                <FiStar />
                {display.rating.toFixed(1)}
              </span>

              <span>({display.reviews} Reviews)</span>

              <span className="rating-divider">•</span>

              <span className="business-count">
                <FiUsers />
                {businesses.length || service?.businessCount || 0} Businesses
              </span>
            </div>

            <div className="service-trust-items">
              <TrustItem
                icon={<FiCheckCircle />}
                title="Quality Service"
                text="Verified professionals"
              />

              <TrustItem
                icon={<FiUsers />}
                title="Trained Professionals"
                text="Experienced providers"
              />

              <TrustItem
                icon={<FiClock />}
                title="On-time Service"
                text="Reliable support"
              />

              <TrustItem
                icon={<FiShield />}
                title="Satisfaction"
                text="Quality assured"
              />
            </div>
          </div>

          <div className="service-hero-image">
            {display.image ? (
              <img
                src={display.image}
                alt={display.name}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                  event.currentTarget.parentElement.classList.add(
                    "image-fallback",
                  );
                }}
              />
            ) : (
              <div className="image-fallback">
                <FiTool size={70} />
                <span>{display.name}</span>
              </div>
            )}

            <div className="trusted-service-card">
              <span>
                <FiShield />
              </span>

              <div>
                <strong>Trusted Service</strong>

                <small>Verified professionals</small>

                <small>Quality assured</small>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            MAIN GRID
        ================================================= */}

        <section className="service-main-grid">
          {/* =================================================
              LEFT
          ================================================= */}

          <div className="service-content">
            {/* TABS */}

            <div className="service-tabs">
              <a className="active" href="#overview">
                Overview
              </a>

              <a href="#packages">Packages & Pricing</a>

              <a href="#businesses">Businesses ({businesses.length})</a>

              <a href="#reviews">Reviews ({display.reviews})</a>

              <a href="#faqs">FAQs</a>
            </div>

            {/* =================================================
                ABOUT
            ================================================= */}

            <section id="overview" className="service-card about-service">
              <div>
                <h2>About {display.name}</h2>

                <p>{display.about}</p>

                <ul>
                  {display.features.slice(0, 5).map((feature, index) => (
                    <li key={index}>
                      <FiCheckCircle />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="about-visual">
                {display.image ? (
                  <img src={display.image} alt={display.name} />
                ) : (
                  <FiTool size={70} />
                )}

                <strong>Professional Service</strong>

                <span>Reliable. Secure. Professional.</span>
              </div>
            </section>

            {/* =================================================
                PACKAGES
            ================================================= */}

            <section id="packages" className="packages-section">
              <div className="section-heading">
                <h2>Packages & Pricing</h2>

                <a href="#businesses">
                  View All Providers
                  <FiArrowRight />
                </a>
              </div>

              <div className="packages-grid">
                <PackageCard
                  title="Basic Service"
                  subtitle="Best for small requirements"
                  price={display.price ? Number(display.price) : 499}
                  features={[
                    "Standard service",
                    "Professional inspection",
                    "Quality materials",
                    "Service support",
                    "Customer assistance",
                  ]}
                />

                <PackageCard
                  title="Standard Service"
                  subtitle="Best for regular requirements"
                  price={display.price ? Number(display.price) + 300 : 799}
                  features={[
                    "Complete service",
                    "Experienced professional",
                    "Quality materials",
                    "Priority support",
                    "Service warranty",
                  ]}
                />

                <PackageCard
                  title="Premium Service"
                  subtitle="Best for large requirements"
                  price={display.price ? Number(display.price) + 1000 : 1499}
                  features={[
                    "Premium service",
                    "Senior professional",
                    "Premium materials",
                    "Detailed inspection",
                    "Extended support",
                  ]}
                />
              </div>

              <p className="package-note">
                * Prices may vary based on requirements, location and service
                provider.
              </p>
            </section>

            {/* =================================================
                BUSINESSES
            ================================================= */}

            <section id="businesses" className="businesses-section">
              <div className="section-heading">
                <h2>Businesses Offering This Service</h2>

                <Link href="/businesses">
                  View All
                  <FiArrowRight />
                </Link>
              </div>

              {businesses.length > 0 ? (
                <div className="businesses-grid">
                  {businesses.map((business, index) => (
                    <BusinessCard
                      key={getBusinessId(business) || index}
                      business={business}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-businesses">
                  <FiUsers size={34} />

                  <h3>No businesses available yet</h3>

                  <p>Businesses offering {display.name} will appear here.</p>
                </div>
              )}
            </section>

            {/* =================================================
                HOW IT WORKS
            ================================================= */}

            <section className="how-it-works">
              <h2>How It Works</h2>

              <div className="steps">
                <Step
                  number="1"
                  title="Send Enquiry"
                  text="Tell us your requirements."
                />

                <Step
                  number="2"
                  title="Receive Quotes"
                  text="Get responses from professionals."
                />

                <Step
                  number="3"
                  title="Compare & Choose"
                  text="Compare prices, ratings and reviews."
                />
              </div>
            </section>

            {/* =================================================
                FAQ
            ================================================= */}

            <section id="faqs" className="faq-section">
              <div className="section-heading">
                <h2>Frequently Asked Questions</h2>
              </div>

              <Faq
                question={`How much does ${display.name} cost?`}
                answer={`The starting price is ${formatPrice(
                  display.price,
                )}. Final pricing may vary depending on the provider and your requirements.`}
              />

              <Faq
                question={`How can I find a ${display.name} provider?`}
                answer={`Submit an enquiry and available ${display.name.toLowerCase()} providers can respond to your requirement.`}
              />

              <Faq
                question="Are the businesses verified?"
                answer="Check each business profile for its available verification information."
              />

              <Faq
                question="Can I compare multiple providers?"
                answer="Yes. You can review available businesses, ratings and pricing information before choosing a provider."
              />
            </section>
          </div>

          {/* =================================================
              ENQUIRY SIDEBAR
          ================================================= */}

          <aside className="enquiry-sidebar">
            <div className="enquiry-card">
              <h2>Send Enquiry</h2>

              <p>Get free quotes from service providers.</p>

              <form onSubmit={handleSubmit}>
                <label>Select Service</label>

                <div className="input-with-icon">
                  <FiTool />

                  <select
                    name="service"
                    value={form.service}
                    onChange={handleChange}
                  >
                    <option value="">Select Service</option>

                    {ENQUIRY_SERVICES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>

                  <FiChevronDown />
                </div>

                <label>Select Category</label>

                <div className="input-with-icon">
                  <FiFileText />

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option value="">Select Category</option>

                    {ENQUIRY_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>

                  <FiChevronDown />
                </div>

                <label>Property Type</label>

                <div className="input-with-icon">
                  <select
                    name="propertyType"
                    value={form.propertyType}
                    onChange={handleChange}
                  >
                    <option value="Home">Home</option>

                    <option value="Office">Office</option>

                    <option value="Shop">Shop</option>

                    <option value="Commercial">Commercial</option>

                    <option value="Other">Other</option>
                  </select>

                  <FiChevronDown />
                </div>

                <label>Your Location</label>

                <div className="input-with-icon">
                  <FiMapPin />

                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Pune, Maharashtra"
                  />
                </div>

                <label>Phone Number</label>

                <div className="input-with-icon">
                  <FiPhone />

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <label>
                  Description
                  <span>Optional</span>
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder={`Tell us more about your ${display.name.toLowerCase()} requirement...`}
                  maxLength={300}
                />

                <label>
                  Preferred Date
                  <span>Optional</span>
                </label>

                <div className="input-with-icon">
                  <FiCalendar />

                  <input
                    type="date"
                    name="preferredDate"
                    value={form.preferredDate}
                    onChange={handleChange}
                  />
                </div>

                <label>
                  Preferred Time
                  <span>Optional</span>
                </label>

                <div className="input-with-icon">
                  <FiClock />

                  <input
                    type="time"
                    name="preferredTime"
                    value={form.preferredTime}
                    onChange={handleChange}
                  />
                </div>

                {formError && (
                  <div className="form-message error">
                    <FiXCircle />
                    {formError}
                  </div>
                )}

                {successMessage && (
                  <div className="form-message success">
                    <FiCheckCircle />
                    {successMessage}
                  </div>
                )}

                <button
                  type="submit"
                  className="send-enquiry-btn"
                  disabled={submitting}
                >
                  {submitting ? "Sending..." : "Send Enquiry"}

                  {!submitting && <FiArrowRight />}
                </button>
              </form>

              <div className="enquiry-contact">
                <span>
                  <FiMessageCircle />
                  WhatsApp
                </span>

                <span>
                  <FiMailIcon />
                  Email
                </span>

                <span>
                  <FiPhone />
                  Call
                </span>
              </div>
            </div>

            <div className="why-enquire">
              <h3>Why Enquire on BizConnect?</h3>

              <WhyItem
                icon={<FiMessageCircle />}
                title="Multiple Quotes"
                text="Compare responses from providers."
              />

              <WhyItem
                icon={<FiShield />}
                title="Verified Professionals"
                text="Find registered service providers."
              />

              <WhyItem
                icon={<FiCheckCircle />}
                title="Better Choices"
                text="Compare services and pricing."
              />

              <WhyItem
                icon={<FiUsers />}
                title="Customer Support"
                text="We're here to help you."
              />
            </div>
          </aside>
        </section>
      </div>

      {/* =====================================================
          PROVIDER CTA
      ===================================================== */}

      <section className="provider-banner">
        <div>
          <h2>Are you a Service Provider?</h2>

          <p>Grow your business with BizConnect.</p>

          <ul>
            <li>
              <FiCheckCircle />
              Get more leads
            </li>

            <li>
              <FiCheckCircle />
              Build trusted reputation
            </li>

            <li>
              <FiCheckCircle />
              Manage enquiries easily
            </li>
          </ul>

          <Link href="/register">Register Your Business</Link>
        </div>

        <div className="provider-icon">
          <FiTool size={100} />
        </div>
      </section>
    </main>
  );
}

// =====================================================
// TRUST ITEM
// =====================================================

function TrustItem({ icon, title, text }) {
  return (
    <div>
      <span>{icon}</span>

      <b>{title}</b>

      <small>{text}</small>
    </div>
  );
}

// =====================================================
// PACKAGE CARD
// =====================================================

function PackageCard({ title, subtitle, price, features }) {
  return (
    <div className="package-card">
      <h3>{title}</h3>

      <p>{subtitle}</p>

      <strong className="package-price">{formatPrice(price)}</strong>

      <small>Starting at</small>

      <ul>
        {features.map((feature, index) => (
          <li key={index}>
            <FiCheckCircle />
            {feature}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => {
          document.querySelector(".enquiry-card")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }}
      >
        Enquire Now
      </button>
    </div>
  );
}

// =====================================================
// BUSINESS CARD
// =====================================================

function BusinessCard({ business }) {
  const id = getBusinessId(business);

  const name = getBusinessName(business);

  const location = getBusinessLocation(business);

  const rating = Number(business?.rating) || 4.6;

  const image = getBusinessImage(business);

  return (
    <div className="provider-card">
      <div className="provider-image">
        {image ? <img src={image} alt={name} /> : <FiTool size={38} />}
      </div>

      <h3>{name}</h3>

      <div className="provider-rating">
        <FiStar />
        {rating.toFixed(1)}
      </div>

      <p>
        <FiMapPin />
        {location}
      </p>

      {id ? (
        <Link href={`/businesses/${id}`}>View Profile</Link>
      ) : (
        <Link href="/businesses">View Profile</Link>
      )}
    </div>
  );
}

// =====================================================
// STEP
// =====================================================

function Step({ number, title, text }) {
  return (
    <div className="step">
      <span>{number}</span>

      <div>
        <strong>{title}</strong>

        <p>{text}</p>
      </div>
    </div>
  );
}

// =====================================================
// FAQ
// =====================================================

function Faq({ question, answer }) {
  return (
    <details className="faq-item">
      <summary>
        {question}

        <FiChevronDown />
      </summary>

      <p>{answer}</p>
    </details>
  );
}

// =====================================================
// WHY ENQUIRE
// =====================================================

function WhyItem({ icon, title, text }) {
  return (
    <div className="why-item">
      <span>{icon}</span>

      <div>
        <strong>{title}</strong>

        <p>{text}</p>
      </div>
    </div>
  );
}

// =====================================================
// EMAIL ICON
// =====================================================

function FiMailIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />

      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
