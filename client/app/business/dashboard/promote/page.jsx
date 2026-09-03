"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiChevronDown,
  FiEye,
  FiHelpCircle,
  FiImage,
  FiMapPin,
  FiMessageCircle,
  FiMousePointer,
  FiPhone,
  FiPlus,
  FiSend,
  FiUploadCloud,
  FiUsers,
  FiX,
} from "react-icons/fi";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";
import {
  createPromotion,
  getPromotionPackages,
} from "@/services/promoteService";

import "./PromoteBusiness.css";

const FALLBACK_PACKAGES = [
  {
    id: "hero",
    name: "Home Page – Hero Banner",
    size: "1920 x 500",
    price7: 15000,
    price15: 27000,
    price30: 48000,
    price60: 90000,
    price90: 126000,
  },
  {
    id: "search",
    name: "Search Page – Top Banner",
    size: "1200 x 250",
    price7: 6000,
    price15: 10800,
    price30: 18000,
    price60: 33750,
    price90: 50400,
  },
  {
    id: "details-side",
    name: "Business Details – Sidebar",
    size: "500 x 600",
    price7: 4000,
    price15: 7200,
    price30: 12000,
    price60: 22500,
    price90: 35600,
  },
  {
    id: "home-mid",
    name: "Home Page – Mid Banner",
    size: "1200 x 300",
    price7: 7500,
    price15: 13500,
    price30: 24000,
    price60: 45000,
    price90: 63000,
  },
  {
    id: "home-side",
    name: "Home Page – Sidebar Banner",
    size: "500 x 600",
    price7: 4000,
    price15: 7200,
    price30: 12000,
    price60: 22500,
    price90: 35600,
  },
  {
    id: "search-product",
    name: "Search Product Page – Top Banner",
    size: "1200 x 250",
    price7: 6000,
    price15: 10800,
    price30: 18000,
    price60: 33750,
    price90: 50400,
  },
  {
    id: "search-service",
    name: "Search Services Page – Top Banner",
    size: "1200 x 250",
    price7: 6000,
    price15: 10800,
    price30: 18000,
    price60: 33750,
    price90: 50400,
  },
  {
    id: "details-top",
    name: "Business Details Page – Top Banner",
    size: "1200 x 300",
    price7: 5000,
    price15: 9000,
    price30: 15000,
    price60: 28000,
    price90: 40000,
  },
  {
    id: "details-side-2",
    name: "Business Details Page – Sidebar",
    size: "500 x 600",
    price7: 4000,
    price15: 7200,
    price30: 12000,
    price60: 22500,
    price90: 35600,
  },
  {
    id: "product-details",
    name: "Product Details Page – Top Banner",
    size: "1200 x 250",
    price7: 5000,
    price15: 9000,
    price30: 15000,
    price60: 28000,
    price90: 40000,
  },
  {
    id: "service-details",
    name: "Service Details Page – Top Banner",
    size: "1200 x 250",
    price7: 5000,
    price15: 9000,
    price30: 15000,
    price60: 28000,
    price90: 40000,
  },
  {
    id: "listing-business",
    name: "Listing Page – Business",
    size: "728 x 90",
    price7: 3000,
    price15: 5400,
    price30: 9000,
    price60: 16200,
    price90: 24300,
  },
  {
    id: "listing-products",
    name: "Listing Page – Products",
    size: "728 x 90",
    price7: 3000,
    price15: 5400,
    price30: 9000,
    price60: 16200,
    price90: 24300,
  },
  {
    id: "listing-services",
    name: "Listing Page – Services",
    size: "728 x 90",
    price7: 3000,
    price15: 5400,
    price30: 9000,
    price60: 16200,
    price90: 24300,
  },
  {
    id: "category",
    name: "Category Page – Top Banner",
    size: "1200 x 250",
    price7: 5000,
    price15: 9000,
    price30: 15000,
    price60: 28000,
    price90: 40000,
  },
  {
    id: "city",
    name: "City Page – Hero Banner",
    size: "1200 x 300",
    price7: 6500,
    price15: 11700,
    price30: 19500,
    price60: 36000,
    price90: 52000,
  },
  {
    id: "blog",
    name: "Blog Page – Sidebar Banner",
    size: "300 x 600",
    price7: 3000,
    price15: 5400,
    price30: 9000,
    price60: 16200,
    price90: 24300,
  },
  {
    id: "offer",
    name: "Offer Page – Hero Banner",
    size: "1200 x 300",
    price7: 5000,
    price15: 9000,
    price30: 15000,
    price60: 28000,
    price90: 40000,
  },
  {
    id: "footer",
    name: "Footer Banner – Horizontal Banner",
    size: "1200 x 200",
    price7: 3500,
    price15: 6300,
    price30: 10500,
    price60: 18900,
    price90: 28000,
  },
];

const placements = FALLBACK_PACKAGES.map((p, index) => ({
  ...p,
  category:
    index < 3
      ? "Home Page"
      : index < 6
        ? "Search Pages"
        : index < 11
          ? "Details Pages"
          : index < 14
            ? "Listing Pages"
            : "Other Pages",
}));

const objectives = [
  "Brand Awareness",
  "More Calls",
  "More Website Visits",
  "More WhatsApp Messages",
  "More Enquiries",
  "More Store Visits",
];
const durations = [7, 15, 30, 60, 90];
const categoryDefaults = ["Electronics", "Home Appliances", "Mobile Phones"];

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const getPrice = (item, days) => item?.[`price${days}`] || 0;

const makeDate = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

export default function PromoteBusinessPage() {
  const fileRef = useRef(null);

  const [packages, setPackages] = useState(placements);
  const [campaignName, setCampaignName] = useState("Summer Sale Promotion");
  const [objective, setObjective] = useState("More Enquiries");
  const [activePlacementTab, setActivePlacementTab] =
    useState("All Placements");
  const [selectedIds, setSelectedIds] = useState([
    "hero",
    "search",
    "details-side",
  ]);
  const [duration, setDuration] = useState(30);
  const [location, setLocation] = useState("Pune, Maharashtra");
  const [area, setArea] = useState("Hinjewadi");
  const [pincode, setPincode] = useState("411057");
  const [radius, setRadius] = useState("10 km");
  const [categories, setCategories] = useState(categoryDefaults);
  const [banner, setBanner] = useState(null);
  const [customStart, setCustomStart] = useState(makeDate(18));
  const [customEnd, setCustomEnd] = useState(makeDate(48));
  const [saving, setSaving] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    getPromotionPackages()
      .then((result) => {
        if (!mounted || !Array.isArray(result?.data) || !result.data.length)
          return;
        setPackages(result.data);
      })
      .catch(() => {
        // The UI has a complete fallback package list, so the page remains usable.
      });

    return () => {
      mounted = false;
    };
  }, []);

  const selectedPlacements = useMemo(
    () => packages.filter((item) => selectedIds.includes(item.id)),
    [packages, selectedIds],
  );

  const totalBudget = useMemo(
    () =>
      selectedPlacements.reduce(
        (sum, item) => sum + getPrice(item, duration),
        0,
      ),
    [selectedPlacements, duration],
  );

  const gst = Math.round(totalBudget * 0.18);
  const grandTotal = totalBudget + gst;

  const estimated = useMemo(() => {
    const base = Math.max(selectedPlacements.length, 1);
    return {
      impressions: `${(base * 40000).toLocaleString("en-IN")} – ${(base * 60000).toLocaleString("en-IN")}`,
      clicks: `${(base * 1000).toLocaleString("en-IN")} – ${(base * 1667).toLocaleString("en-IN")}`,
      enquiries: `${base * 80} – ${base * 170}`,
      calls: `${base * 50} – ${base * 100}`,
      whatsapp: `${base * 80} – ${base * 150}`,
    };
  }, [selectedPlacements.length]);

  const filteredPlacements = useMemo(() => {
    if (activePlacementTab === "All Placements") return packages;
    return packages.filter((item) => item.category === activePlacementTab);
  }, [activePlacementTab, packages]);

  const togglePlacement = (id) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const addCategory = () => {
    const value = window.prompt("Enter a category");
    if (!value?.trim()) return;
    if (!categories.includes(value.trim())) {
      setCategories((current) => [...current, value.trim()]);
    }
  };

  const removeCategory = (value) => {
    setCategories((current) => current.filter((item) => item !== value));
  };

  const handleBanner = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please select an image below 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setBanner({
        name: file.name,
        size: file.size,
        preview: reader.result,
      });
    };

    reader.readAsDataURL(file);
  };

  const saveCampaign = async (status = "Draft") => {
    if (!campaignName.trim()) {
      alert("Please enter a campaign name.");
      return false;
    }

    if (!selectedIds.length) {
      alert("Please select at least one advertisement placement.");
      return false;
    }

    try {
      setSaving(true);
      setMessage("");

      const payload = {
        campaignName: campaignName.trim(),
        objective,
        placements: selectedPlacements.map((item) => ({
          placementId: item.id,
          name: item.name,
          size: item.size,
          duration,
          price: getPrice(item, duration),
        })),
        targetAudience: {
          location,
          area,
          pincode,
          radius,
          categories,
        },
        duration,
        customStart,
        customEnd,
        banner: banner ? { name: banner.name, size: banner.size } : null,
        budget: totalBudget,
        gst,
        grandTotal,
        status,
      };

      const result = await createPromotion(payload);

      if (!result?.success) {
        throw new Error(result?.message || "Unable to save campaign.");
      }

      setMessage(
        status === "Draft"
          ? "Campaign saved as draft successfully."
          : "Campaign created successfully. Payment step is ready.",
      );

      return true;
    } catch (error) {
      console.error("Promotion Save Error:", error);
      alert(error?.message || "Unable to save campaign.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handlePayment = async () => {
    const saved = await saveCampaign("Pending Payment");
    if (saved) {
      setMessage("Campaign saved. Proceed to your payment gateway.");
    }
  };

  return (
    <DashboardLayout>
      <main className="promote-page">
        <header className="promote-header">
          <div>
            <h1>Promote Business</h1>
            <p>
              Reach more customers by promoting your business on BizConnect
              India.
            </p>
          </div>
          <button className="public-profile-btn" type="button">
            <FiEye /> View Public Profile
          </button>
        </header>

        <div className="promote-title-row">
          <div>
            <h2>Promote Your Business</h2>
            <p>
              Create an ad campaign and choose where you want to show your
              advertisement.
            </p>
          </div>
          <button
            type="button"
            className="help-link"
            onClick={() => setShowHelp(true)}
          >
            <FiHelpCircle /> How it works?
          </button>
        </div>

        <section className="promo-section">
          <SectionTitle number="1" title="Campaign Information" />

          <div className="campaign-fields">
            <label>
              <span>Campaign Name</span>
              <input
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
              />
            </label>
            <label>
              <span>Campaign Objective</span>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
              >
                {objectives.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="objective-grid">
            {objectives.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  objective === item
                    ? "objective-card selected"
                    : "objective-card"
                }
                onClick={() => setObjective(item)}
              >
                {item === "Brand Awareness" && <FiEye />}
                {item === "More Calls" && <FiPhone />}
                {item === "More Website Visits" && <FiMousePointer />}
                {item === "More WhatsApp Messages" && <FiMessageCircle />}
                {item === "More Enquiries" && <FiSend />}
                {item === "More Store Visits" && <FiMapPin />}
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="promo-section placement-section">
          <div className="section-heading-with-action">
            <SectionTitle number="2" title="Choose Advertisement Placement" />
            <button
              type="button"
              className="guide-btn"
              onClick={() => setShowHelp(true)}
            >
              <FiEye /> View Placement Guide
            </button>
          </div>

          <p className="section-subtitle">
            Select the pages and banner placement where you want to display your
            ad.
          </p>

          <div className="placement-tabs">
            {[
              "All Placements",
              "Home Page",
              "Search Pages",
              "Details Pages",
              "Listing Pages",
              "Other Pages",
            ].map((tab) => (
              <button
                type="button"
                key={tab}
                className={activePlacementTab === tab ? "active" : ""}
                onClick={() => setActivePlacementTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="placement-grid">
            {filteredPlacements.map((item) => {
              const selected = selectedIds.includes(item.id);
              return (
                <article
                  className={
                    selected ? "placement-card selected" : "placement-card"
                  }
                  key={item.id}
                >
                  <div className="placement-preview">
                    <div className="preview-green" />
                    <div className="preview-lines">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                  <h3>{item.name}</h3>
                  <small>{item.size}</small>
                  <div className="placement-bottom">
                    <span>Starts at {money(item.price7)} / week</span>
                    <button
                      type="button"
                      onClick={() => togglePlacement(item.id)}
                      aria-label={`Select ${item.name}`}
                    >
                      {selected ? <FiCheck /> : null}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="promo-two-column">
          <section className="promo-section compact-section">
            <SectionTitle number="3" title="Target Audience" />
            <div className="audience-grid">
              <label>
                <span>Location</span>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  <option>Pune, Maharashtra</option>
                  <option>Mumbai, Maharashtra</option>
                  <option>Bengaluru, Karnataka</option>
                  <option>Delhi, India</option>
                </select>
              </label>
              <label>
                <span>
                  Area / Locality <em>(Optional)</em>
                </span>
                <select value={area} onChange={(e) => setArea(e.target.value)}>
                  <option>Hinjewadi</option>
                  <option>Baner</option>
                  <option>Wakad</option>
                  <option>Kothrud</option>
                </select>
              </label>
              <label>
                <span>
                  Pincode <em>(Optional)</em>
                </span>
                <input
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                />
              </label>
              <label>
                <span>
                  Radius <em>(Optional)</em>
                </span>
                <select
                  value={radius}
                  onChange={(e) => setRadius(e.target.value)}
                >
                  <option>5 km</option>
                  <option>10 km</option>
                  <option>15 km</option>
                  <option>25 km</option>
                </select>
              </label>
            </div>
            <div className="category-field">
              <span>
                Categories <em>(Optional)</em>
              </span>
              <div className="chips">
                {categories.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className="chip"
                    onClick={() => removeCategory(item)}
                  >
                    {item} <FiX />
                  </button>
                ))}
                <button
                  type="button"
                  className="add-chip"
                  onClick={addCategory}
                >
                  <FiPlus /> Add More
                </button>
              </div>
            </div>
          </section>

          <section className="promo-section compact-section">
            <SectionTitle number="4" title="Campaign Duration" />
            <p className="section-subtitle">
              Select how long you want to run the campaign.
            </p>
            <div className="duration-grid">
              {durations.map((days) => (
                <button
                  type="button"
                  key={days}
                  className={duration === days ? "duration active" : "duration"}
                  onClick={() => setDuration(days)}
                >
                  {days} Days
                  {days === 15 && <small>Save 10%</small>}
                  {days === 30 && <small>Save 20%</small>}
                  {days === 60 && <small>Save 25%</small>}
                  {days === 90 && <small>Save 30%</small>}
                </button>
              ))}
            </div>
            <div className="date-fields">
              <label>
                <span>Custom Date Range</span>
                <div>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                  />
                  <FiCalendar />
                </div>
              </label>
              <label>
                <span>&nbsp;</span>
                <div>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                  />
                  <FiCalendar />
                </div>
              </label>
            </div>
          </section>

          <section className="promo-section compact-section upload-section">
            <SectionTitle number="5" title="Banner Upload" />
            <p className="section-subtitle">
              Upload your advertisement banner.
            </p>
            <div
              className="upload-box"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleBanner(e.dataTransfer.files?.[0]);
              }}
            >
              {banner?.preview ? (
                <img src={banner.preview} alt="Banner preview" />
              ) : (
                <>
                  <FiUploadCloud />
                  <strong>Click to upload or drag & drop</strong>
                  <span>JPG, PNG, WebP or GIF</span>
                  <small>Recommended size as per selected placement</small>
                </>
              )}
            </div>
            <input
              ref={fileRef}
              hidden
              type="file"
              accept="image/*"
              onChange={(e) => handleBanner(e.target.files?.[0])}
            />
            <div className="banner-types">
              <button type="button" className="selected">
                Landscape <small>Recommended</small>
              </button>
              <button type="button">Portrait</button>
              <button type="button">Square</button>
              <button type="button">Mobile Banner</button>
            </div>
          </section>
        </div>

        <section className="promo-section package-section">
          <SectionTitle number="6" title="Choose Package & Duration" />
          <p className="section-subtitle">
            Select a package for the selected placement.
          </p>
          <div className="package-table-wrap">
            <table className="package-table">
              <thead>
                <tr>
                  <th>PLACEMENT</th>
                  <th>BANNER SIZE</th>
                  {durations.map((days) => (
                    <th key={days}>{days} DAYS</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selectedPlacements.map((item) => (
                  <tr key={item.id}>
                    <td>✓ {item.name}</td>
                    <td>{item.size}</td>
                    {durations.map((days) => (
                      <td
                        key={days}
                        className={duration === days ? "chosen" : ""}
                      >
                        {money(getPrice(item, days))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="promo-section reach-section">
          <SectionTitle
            number="7"
            title={`Estimated Reach (${duration} Days)`}
          />
          <div className="reach-grid">
            <Reach
              label="Estimated Impressions"
              value={estimated.impressions}
              icon={<FiEye />}
            />
            <Reach
              label="Estimated Clicks"
              value={estimated.clicks}
              icon={<FiMousePointer />}
            />
            <Reach
              label="Estimated Enquiries"
              value={estimated.enquiries}
              icon={<FiMessageCircle />}
            />
            <Reach
              label="Estimated Calls"
              value={estimated.calls}
              icon={<FiPhone />}
            />
            <Reach
              label="WhatsApp Clicks"
              value={estimated.whatsapp}
              icon={<FiMessageCircle />}
            />
          </div>
          <div className="reach-total">
            <span>
              Total Estimated Ad Budget
              <br />
              <small>(Excluding GST)</small>
            </span>
            <strong>{money(totalBudget)}</strong>
          </div>
        </section>

        <section className="promo-section summary-section">
          <SectionTitle number="8" title="Campaign Summary" />
          <div className="summary-grid">
            <div>
              <span>Placements</span>
              <strong>{selectedPlacements.length} Selected</strong>
              <a>View Details</a>
            </div>
            <div>
              <span>Duration</span>
              <strong>{duration} Days</strong>
              <small>
                {customStart} – {customEnd}
              </small>
            </div>
            <div>
              <span>Target Audience</span>
              <strong>
                {location}, {area}
              </strong>
              <small>{radius} Radius</small>
            </div>
            <div>
              <span>Categories</span>
              <strong>{categories.join(", ") || "All Categories"}</strong>
            </div>
            <div>
              <span>Banner</span>
              <strong>{banner?.name || "Landscape Banner"}</strong>
              <small>{selectedPlacements[0]?.size || "1200 x 250"}</small>
            </div>
          </div>
          <div className="summary-total">
            <div>
              <span>Total Budget (Excl. GST)</span>
              <strong>{money(totalBudget)}</strong>
            </div>
            <div>
              <span>GST (18%)</span>
              <strong>{money(gst)}</strong>
            </div>
            <div className="grand">
              <span>Grand Total</span>
              <strong>{money(grandTotal)}</strong>
            </div>
          </div>
        </section>

        {message && <div className="promo-success">{message}</div>}

        <footer className="promote-footer">
          <button
            type="button"
            className="draft-btn"
            disabled={saving}
            onClick={() => saveCampaign("Draft")}
          >
            Save as Draft
          </button>

          <div className="footer-help">
            <FiUsers /> Need Help? Contact our team
          </div>

          <button
            type="button"
            className="payment-btn"
            disabled={saving}
            onClick={handlePayment}
          >
            {saving ? (
              "Saving..."
            ) : (
              <>
                Proceed to Payment <FiArrowRight />
              </>
            )}
          </button>
        </footer>

        {showHelp && (
          <div className="modal-backdrop" onClick={() => setShowHelp(false)}>
            <div className="help-modal" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowHelp(false)}
              >
                <FiX />
              </button>
              <h3>How promotion works</h3>
              <p>
                Choose your objective, select one or more placements, define
                your audience and campaign duration, upload your banner, then
                review the estimated budget.
              </p>
              <button
                type="button"
                className="payment-btn"
                onClick={() => setShowHelp(false)}
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </main>
    </DashboardLayout>
  );
}

function SectionTitle({ number, title }) {
  return (
    <div className="section-title">
      <span>{number}</span>
      <h3>{title}</h3>
    </div>
  );
}

function Reach({ label, value, icon }) {
  return (
    <div className="reach-row">
      <span className="reach-icon">{icon}</span>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
