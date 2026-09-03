"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiCalendar,
  FiCheck,
  FiChevronDown,
  FiClock,
  FiGlobe,
  FiMail,
  FiMapPin,
  FiPhone,
  FiUpload,
} from "react-icons/fi";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";

import "./BusinessDetailsPage.css";

const BUSINESS_TYPES = [
  "Retail Store",
  "Service Provider",
  "Manufacturer",
  "Other",
];

const CATEGORIES = [
  "Electronics Store",
  "Automobile",
  "Clothing Store",
  "Restaurant",
  "Healthcare",
  "Education",
  "Home Services",
  "Beauty & Wellness",
];

const SUB_CATEGORIES = [
  "Mobile Phones & Accessories",
  "Laptops & Computers",
  "Home Appliances",
  "Accessories",
  "Televisions",
  "Other",
];

const ADDITIONAL_CATEGORIES = [
  "Mobile Phones",
  "Laptops & Computers",
  "Home Appliances",
  "Accessories",
];

export default function BusinessDetailsPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("basic");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [business, setBusiness] = useState(null);
  const [categories, setCategories] = useState([]);
  const categoryOptions = categories || [];
  
  const [form, setForm] = useState({
    businessName: "",
    category: "",
    subCategory: "",
    businessType: "Retail Store",
    yearEstablished: "",
    email: "",
    mobile: "",
    alternateMobile: "",
    website: "",
    description: "",
    primaryCategory: "",
    additionalCategories: [],
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    openingTime: "",
    closingTime: "",
    workingDays: [],
    gstNumber: "",
    panNumber: "",
    registrationNumber: "",
  });

  /* =========================================================
     LOAD BUSINESS DETAILS
  ========================================================= */

  useEffect(() => {
    loadBusinessDetails();
  }, []);

  const loadBusinessDetails = async () => {
    try {
      const token = localStorage.getItem("businessToken");

      if (!token) {
        router.push("/auth/login");
        return;
      }

      /*
       * Temporary direct API call.
       *
       * We will move this into:
       * services/businessProfileService.js
       *
       * in the next file.
       */

      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

      const response = await fetch(`${apiUrl}/business-profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to load business details");
      }

      const data = result.data || {};

      setBusiness(data);

      setForm({
        businessName: data.businessName || "",
        category: data.category || "",
        subCategory: data.subCategory || "",
        businessType: data.businessType || "Retail Store",
        yearEstablished: data.yearEstablished || "",
        email: data.email || "",
        mobile: data.mobile || "",
        alternateMobile: data.alternateMobile || "",
        website: data.website || "",
        description: data.description || "",
        primaryCategory: data.category || "",
        additionalCategories: data.additionalCategories || [],
        addressLine1: data.addressLine1 || "",
        addressLine2: data.addressLine2 || "",
        city: data.city || "",
        state: data.state || "",
        pincode: data.pincode || "",
        openingTime: data.openingTime || "",
        closingTime: data.closingTime || "",
        workingDays: data.workingDays || [],
        gstNumber: data.gstNumber || "",
        panNumber: data.panNumber || "",
        registrationNumber: data.registrationNumber || "",
      });
    } catch (error) {
      console.error("Business Details Loading Error:", error);
      setMessage(error.message || "Unable to load business details");
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     INPUT HANDLERS
  ========================================================= */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleBusinessTypeChange = (type) => {
    setForm((previous) => ({
      ...previous,
      businessType: type,
    }));
  };

  const toggleAdditionalCategory = (category) => {
    setForm((previous) => {
      const exists = previous.additionalCategories.includes(category);

      return {
        ...previous,
        additionalCategories: exists
          ? previous.additionalCategories.filter((item) => item !== category)
          : [...previous.additionalCategories, category],
      };
    });
  };

  /* =========================================================
     SAVE
  ========================================================= */

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage("");

      const token = localStorage.getItem("businessToken");

      if (!token) {
        router.push("/auth/login");
        return;
      }

      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

      const response = await fetch(`${apiUrl}/business-profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          businessName: form.businessName,
          category: form.category,
          subCategory: form.subCategory,
          businessType: form.businessType,
          yearEstablished: form.yearEstablished,
          email: form.email,
          mobile: form.mobile,
          alternateMobile: form.alternateMobile,
          website: form.website,
          description: form.description,
          additionalCategories: form.additionalCategories,
          addressLine1: form.addressLine1,
          addressLine2: form.addressLine2,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          openingTime: form.openingTime,
          closingTime: form.closingTime,
          workingDays: form.workingDays,
          gstNumber: form.gstNumber,
          panNumber: form.panNumber,
          registrationNumber: form.registrationNumber,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to save business details");
      }

      setBusiness(result.data || business);

      setMessage("Business details updated successfully.");
    } catch (error) {
      console.error("Business Details Save Error:", error);
      setMessage(error.message || "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     IMAGE UPLOAD
  ========================================================= */

  const handleImageUpload = async (event, type) => {
    const file = event.target.files?.[0];

    if (!file) return;

    console.log(`${type} selected:`, file);

    /*
     * Actual upload API will be connected after the basic
     * business-details update is working.
     *
     * Do NOT add random upload endpoints here.
     */
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <DashboardLayout>
        <main className="business-details-page">
          <div className="business-details-loading">
            Loading Business Details...
          </div>
        </main>
      </DashboardLayout>
    );
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <DashboardLayout>
      <main className="business-details-page">
        {/* =================================================
            PAGE HEADER
        ================================================= */}

        <section className="business-details-header">
          <div>
            <h1>Business Details</h1>

            <p>Manage your business information and keep it updated.</p>
          </div>

          <button
            type="button"
            className="business-save-button"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </section>

        {message && (
          <div
            className={
              message.includes("successfully")
                ? "business-message success"
                : "business-message error"
            }
          >
            {message}
          </div>
        )}

        {/* =================================================
            TABS
        ================================================= */}

        <nav className="business-details-tabs">
          <button
            type="button"
            className={activeTab === "basic" ? "active" : ""}
            onClick={() => setActiveTab("basic")}
          >
            Basic Information
          </button>

          <button
            type="button"
            className={activeTab === "address" ? "active" : ""}
            onClick={() => setActiveTab("address")}
          >
            Address
          </button>

          <button
            type="button"
            className={activeTab === "hours" ? "active" : ""}
            onClick={() => setActiveTab("hours")}
          >
            Business Hours
          </button>

          <button
            type="button"
            className={activeTab === "documents" ? "active" : ""}
            onClick={() => setActiveTab("documents")}
          >
            Documents
          </button>

          <button
            type="button"
            className={activeTab === "additional" ? "active" : ""}
            onClick={() => setActiveTab("additional")}
          >
            Additional Information
          </button>
        </nav>

        {/* =================================================
            BASIC INFORMATION
        ================================================= */}

        {activeTab === "basic" && (
          <>
            <section className="business-details-grid">
              {/* LEFT CARD */}

              <article className="business-card basic-information-card">
                <div className="business-card-title">
                  <h2>Basic Information</h2>
                </div>

                <div className="business-form-grid">
                  <div className="business-field">
                    <label>
                      Business Name <span>*</span>
                    </label>

                    <input
                      type="text"
                      name="businessName"
                      value={form.businessName}
                      onChange={handleChange}
                      placeholder="Enter business name"
                    />
                  </div>

                  <div className="business-field">
                    <label>
                      Business Category <span>*</span>
                    </label>

                    <div className="business-select-wrapper">
                      <select
                        name="category"
                        value={form.category}
                        onChange={handleFormChange}
                      >
                        <option value="">Select category</option>

                        {categoryOptions.map((item) => (
                          <option key={item._id} value={item._id}>
                            {item.name || item.categoryName}
                          </option>
                        ))}
                      </select>

                      <FiChevronDown />
                    </div>
                  </div>
                </div>

                <div className="business-field full-width">
                  <label>Sub Category</label>

                  <div className="business-select-wrapper">
                    <select
                      name="subCategory"
                      value={form.subCategory}
                      onChange={handleChange}
                    >
                      <option value="">Select sub category</option>

                      {SUB_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>

                    <FiChevronDown />
                  </div>
                </div>

                {/* BUSINESS TYPE */}

                <div className="business-type-options">
                  {BUSINESS_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={
                        form.businessType === type
                          ? "business-type-option selected"
                          : "business-type-option"
                      }
                      onClick={() => handleBusinessTypeChange(type)}
                    >
                      <span className="business-radio">
                        {form.businessType === type && <FiCheck />}
                      </span>

                      {type}
                    </button>
                  ))}
                </div>

                <div className="business-form-grid">
                  <div className="business-field">
                    <label>Established Year</label>

                    <div className="business-input-icon">
                      <input
                        type="number"
                        name="yearEstablished"
                        value={form.yearEstablished}
                        onChange={handleChange}
                        placeholder="2018"
                      />

                      <FiCalendar />
                    </div>
                  </div>

                  <div className="business-field">
                    <label>
                      Business Email <span>*</span>
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="info@business.com"
                    />
                  </div>
                </div>

                <div className="business-form-grid">
                  <div className="business-field">
                    <label>
                      Phone Number <span>*</span>
                    </label>

                    <div className="phone-input">
                      <span>+91</span>

                      <input
                        type="tel"
                        name="mobile"
                        value={form.mobile}
                        onChange={handleChange}
                        placeholder="98765 43210"
                      />
                    </div>
                  </div>

                  <div className="business-field">
                    <label>Alternate Phone Number</label>

                    <div className="phone-input">
                      <span>+91</span>

                      <input
                        type="tel"
                        name="alternateMobile"
                        value={form.alternateMobile}
                        onChange={handleChange}
                        placeholder="91234 56789"
                      />
                    </div>
                  </div>
                </div>

                <div className="business-field full-width">
                  <label>Website</label>

                  <div className="business-input-icon">
                    <input
                      type="url"
                      name="website"
                      value={form.website}
                      onChange={handleChange}
                      placeholder="www.yourbusiness.com"
                    />

                    <FiGlobe />
                  </div>
                </div>

                <div className="business-field full-width">
                  <label>
                    Short Description <span>*</span>
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    maxLength={250}
                    placeholder="Tell customers about your business..."
                    rows={4}
                  />

                  <div className="description-count">
                    {form.description.length}/250
                  </div>
                </div>
              </article>

              {/* RIGHT COLUMN */}

              <div className="business-right-column">
                {/* LOGO */}

                <article className="business-card media-card">
                  <div className="business-card-title">
                    <h2>Business Logo & Cover Photo</h2>

                    <p>
                      Add your logo and cover photo to represent your business.
                    </p>
                  </div>

                  <div className="media-upload-grid">
                    <div className="media-upload-item">
                      <label>
                        Business Logo <span>*</span>
                      </label>

                      <div className="business-logo-preview">
                        {business?.logo ? (
                          <img src={business.logo} alt="Business logo" />
                        ) : (
                          <div className="logo-placeholder">
                            {form.businessName?.charAt(0)?.toUpperCase() || "B"}
                          </div>
                        )}
                      </div>

                      <label htmlFor="business-logo" className="upload-button">
                        <FiUpload />
                        Change Logo
                      </label>

                      <input
                        id="business-logo"
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        hidden
                        onChange={(event) => handleImageUpload(event, "logo")}
                      />

                      <small>JPG, PNG (Max. 2MB)</small>
                    </div>

                    <div className="media-upload-item cover-item">
                      <label>
                        Cover Photo <span>*</span>
                      </label>

                      <div className="business-cover-preview">
                        {business?.banner ? (
                          <img src={business.banner} alt="Business cover" />
                        ) : (
                          <div className="cover-placeholder">
                            Business Cover Photo
                          </div>
                        )}
                      </div>

                      <label htmlFor="business-cover" className="upload-button">
                        <FiUpload />
                        Change Cover Photo
                      </label>

                      <input
                        id="business-cover"
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        hidden
                        onChange={(event) => handleImageUpload(event, "banner")}
                      />

                      <small>JPG, PNG (Max. 5MB)</small>
                    </div>
                  </div>
                </article>

                {/* VERIFICATION */}

                <article className="business-card verification-card">
                  <div className="verification-header">
                    <div>
                      <h2>Business Verification Status</h2>

                      <p>Your business is verified and visible to customers.</p>
                    </div>

                    <span className="verified-status">
                      {business?.isVerified ? "Verified" : "Not Verified"}
                    </span>
                  </div>

                  <div className="verification-row">
                    <span>Verification Badge</span>

                    <strong>
                      <FiCheck />
                      {business?.isVerified
                        ? "Verified Business"
                        : "Not Verified"}
                    </strong>
                  </div>

                  <div className="verification-row">
                    <span>Listing Status</span>

                    <strong>
                      <FiCheck />
                      {business?.isActive ? "Active" : "Inactive"}
                    </strong>
                  </div>

                  <div className="verification-row">
                    <span>Member Since</span>

                    <strong>
                      <FiCalendar />
                      {formatDate(business?.createdAt)}
                    </strong>
                  </div>

                  <div className="verification-row">
                    <span>Last Updated</span>

                    <strong>
                      <FiClock />
                      {formatDateTime(business?.updatedAt)}
                    </strong>
                  </div>
                </article>
              </div>
            </section>

            {/* =================================================
                CATEGORY & SERVICES
            ================================================= */}

            <section className="business-card category-services-card">
              <div className="business-card-title">
                <h2>Business Category & Services</h2>

                <p>Select the categories that best describe your business.</p>
              </div>

              <div className="business-category-grid">
                <div className="business-field">
                  <label>
                    Primary Category <span>*</span>
                  </label>

                  <div className="business-select-wrapper">
                    <select
                      name="primaryCategory"
                      value={form.primaryCategory}
                      onChange={handleChange}
                    >
                      <option value="">Select primary category</option>

                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>

                    <FiChevronDown />
                  </div>
                </div>

                <div className="business-field">
                  <label>Additional Categories</label>

                  <div className="additional-category-box">
                    {form.additionalCategories.map((category) => (
                      <button
                        type="button"
                        key={category}
                        className="category-chip"
                        onClick={() => toggleAdditionalCategory(category)}
                      >
                        {category}

                        <span>×</span>
                      </button>
                    ))}

                    <div className="category-dropdown">
                      <select
                        value=""
                        onChange={(event) => {
                          if (event.target.value) {
                            toggleAdditionalCategory(event.target.value);
                          }
                        }}
                      >
                        <option value="">Add category</option>

                        {ADDITIONAL_CATEGORIES.filter(
                          (category) =>
                            !form.additionalCategories.includes(category),
                        ).map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>

                      <FiChevronDown />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* =================================================
            ADDRESS
        ================================================= */}

        {activeTab === "address" && (
          <section className="business-card tab-card">
            <div className="business-card-title">
              <h2>Business Address</h2>
              <p>
                Manage the address customers will see on your business profile.
              </p>
            </div>

            <div className="business-form-grid">
              <div className="business-field full-width">
                <label>Address Line 1</label>

                <input
                  type="text"
                  name="addressLine1"
                  value={form.addressLine1}
                  onChange={handleChange}
                  placeholder="Office / Shop address"
                />
              </div>

              <div className="business-field full-width">
                <label>Address Line 2</label>

                <input
                  type="text"
                  name="addressLine2"
                  value={form.addressLine2}
                  onChange={handleChange}
                  placeholder="Landmark / Area"
                />
              </div>

              <div className="business-field">
                <label>City</label>

                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Pune"
                />
              </div>

              <div className="business-field">
                <label>State</label>

                <input
                  type="text"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="Maharashtra"
                />
              </div>

              <div className="business-field">
                <label>Pincode</label>

                <input
                  type="text"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="411042"
                  maxLength={6}
                />
              </div>
            </div>
          </section>
        )}

        {/* =================================================
            BUSINESS HOURS
        ================================================= */}

        {activeTab === "hours" && (
          <section className="business-card tab-card">
            <div className="business-card-title">
              <h2>Business Hours</h2>
              <p>Set your regular business operating hours.</p>
            </div>

            <div className="business-form-grid">
              <div className="business-field">
                <label>Opening Time</label>

                <input
                  type="time"
                  name="openingTime"
                  value={form.openingTime}
                  onChange={handleChange}
                />
              </div>

              <div className="business-field">
                <label>Closing Time</label>

                <input
                  type="time"
                  name="closingTime"
                  value={form.closingTime}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>
        )}

        {/* =================================================
            DOCUMENTS
        ================================================= */}

        {activeTab === "documents" && (
          <section className="business-card tab-card">
            <div className="business-card-title">
              <h2>Business Documents</h2>
              <p>Keep your registration and identification details updated.</p>
            </div>

            <div className="business-form-grid">
              <div className="business-field">
                <label>GST Number</label>

                <input
                  type="text"
                  name="gstNumber"
                  value={form.gstNumber}
                  onChange={handleChange}
                  placeholder="27ABCDE1234F1Z5"
                />
              </div>

              <div className="business-field">
                <label>PAN Number</label>

                <input
                  type="text"
                  name="panNumber"
                  value={form.panNumber}
                  onChange={handleChange}
                  placeholder="ABCDE1234F"
                />
              </div>

              <div className="business-field full-width">
                <label>Registration Number</label>

                <input
                  type="text"
                  name="registrationNumber"
                  value={form.registrationNumber}
                  onChange={handleChange}
                  placeholder="Business registration number"
                />
              </div>
            </div>
          </section>
        )}

        {/* =================================================
            ADDITIONAL INFORMATION
        ================================================= */}

        {activeTab === "additional" && (
          <section className="business-card tab-card">
            <div className="business-card-title">
              <h2>Additional Information</h2>
              <p>Additional information about your business.</p>
            </div>

            <div className="business-form-grid">
              <div className="business-field full-width">
                <label>Business Email</label>

                <div className="additional-info-row">
                  <FiMail />
                  <span>{form.email || "Not Added"}</span>
                </div>
              </div>

              <div className="business-field full-width">
                <label>Phone Number</label>

                <div className="additional-info-row">
                  <FiPhone />
                  <span>{form.mobile || "Not Added"}</span>
                </div>
              </div>

              <div className="business-field full-width">
                <label>Business Address</label>

                <div className="additional-info-row">
                  <FiMapPin />
                  <span>
                    {[
                      form.addressLine1,
                      form.addressLine2,
                      form.city,
                      form.state,
                      form.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Not Added"}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </DashboardLayout>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function formatDate(value) {
  if (!value) {
    return "Not Available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not Available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) {
    return "Not Available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not Available";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
