"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";

import {
  getBusinessProfile,
  updateBusinessProfile,
} from "@/services/businessProfileService";

import {
  FiEdit2,
  FiCheckCircle,
  FiTag,
  FiMapPin,
  FiCalendar,
  FiMail,
  FiPhone,
  FiGlobe,
  FiClock,
  FiCamera,
  FiFacebook,
  FiInstagram,
  FiYoutube,
  FiTwitter,
  FiLinkedin,
  FiShield,
  FiExternalLink,
  FiX,
  FiSave,
} from "react-icons/fi";

import "./ProfilePage.css";

export default function BusinessProfilePage() {
  const router = useRouter();

  const [business, setBusiness] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState("business");

  const [isEditMode, setIsEditMode] = useState(false);

  const [message, setMessage] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({});

  // =========================================================
  // LOAD BUSINESS PROFILE
  // =========================================================

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("businessToken");

        if (!token) {
          router.push("/auth/login");
          return;
        }

        const result = await getBusinessProfile();

        if (!result?.success) {
          console.error(result?.message || "Unable to load business profile");

          setErrorMessage(result?.message || "Unable to load business profile");

          return;
        }

        setBusiness(result.data);

        setFormData(result.data);
      } catch (error) {
        console.error("Business Profile Loading Error:", error);

        setErrorMessage("Failed to load business profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router]);

  // =========================================================
  // INPUT CHANGE
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // SAVE PROFILE
  // =========================================================

  const handleSave = async () => {
    try {
      setSaving(true);

      setMessage("");

      setErrorMessage("");

      const result = await updateBusinessProfile({
        businessName: formData.businessName,
        ownerName: formData.ownerName,
        email: formData.email,
        mobile: formData.mobile,
        category: formData.category,
        subCategory: formData.subCategory,
        businessType: formData.businessType,
        yearEstablished: formData.yearEstablished,
        employees: formData.employees,
        gstNumber: formData.gstNumber,
        panNumber: formData.panNumber,
        registrationNumber: formData.registrationNumber,
        description: formData.description,
        addressLine1: formData.addressLine1,
        addressLine2: formData.addressLine2,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        logo: formData.logo,
        banner: formData.banner,
      });

      if (!result?.success) {
        setErrorMessage(result?.message || "Failed to update profile");

        return;
      }

      setBusiness(result.data);

      setFormData(result.data);

      setIsEditMode(false);

      setMessage("Business profile updated successfully.");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("Save Profile Error:", error);

      setErrorMessage("Failed to update business profile.");
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // CANCEL EDIT
  // =========================================================

  const handleCancel = () => {
    setFormData(business);

    setIsEditMode(false);

    setErrorMessage("");

    setMessage("");
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <DashboardLayout>
        <main className="profile-page">
          <div className="profile-loading">Loading Business Profile...</div>
        </main>
      </DashboardLayout>
    );
  }

  // =========================================================
  // EMPTY
  // =========================================================

  if (!business) {
    return (
      <DashboardLayout>
        <main className="profile-page">
          <div className="profile-empty">
            <h2>Unable to load business profile</h2>

            <p>Please login again to access your business profile.</p>

            <button type="button" onClick={() => router.push("/login")}>
              Go to Login
            </button>
          </div>
        </main>
      </DashboardLayout>
    );
  }

  // =========================================================
  // SAFE DATA
  // =========================================================

  const businessName = business.businessName || "Business Name";

  const ownerName = business.ownerName || "Business Owner";

  const category = business.category || "Business Category";

  const city = business.city || "Not Added";

  const state = business.state || "Not Added";

  const email = business.email || "Not Added";

  const phone = business.mobile || "Not Added";

  const address = [
    business.addressLine1,
    business.addressLine2,
    city,
    state,
    business.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const description = business.description || "No business description added.";

  const profileImage = business.logo || "";

  const isVerified = Boolean(business.isVerified);

  const businessInitial = businessName.charAt(0).toUpperCase();

  // =========================================================
  // MEMBER SINCE
  // =========================================================

  const formatMemberSince = (dateValue) => {
    if (!dateValue) {
      return "Not Available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not Available";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================================================
  // PROFILE COMPLETION
  // =========================================================

  const completionItems = [
    {
      label: "Business Details",
      completed: Boolean(
        business.businessName && business.category && business.businessType,
      ),
    },
    {
      label: "Owner Details",
      completed: Boolean(business.ownerName),
    },
    {
      label: "Business Address",
      completed: Boolean(
        business.addressLine1 &&
        business.city &&
        business.state &&
        business.pincode,
      ),
    },
    {
      label: "Business Description",
      completed: Boolean(business.description),
    },
    {
      label: "Business Gallery",
      completed: Boolean(business.logo || business.banner),
    },
  ];

  const completedItems = completionItems.filter(
    (item) => item.completed,
  ).length;

  const profileCompletion = Math.round(
    (completedItems / completionItems.length) * 100,
  );

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <DashboardLayout>
      <main className="profile-page">
        {/* =================================================
            HEADER
        ================================================= */}

        <section className="profile-page-header">
          <div>
            <h1>Profile</h1>

            <p>Manage your personal and business profile information</p>
          </div>

          {!isEditMode ? (
            <button
              type="button"
              className="profile-edit-button"
              onClick={() => setIsEditMode(true)}
            >
              <FiEdit2 />
              Edit Profile
            </button>
          ) : (
            <div className="profile-header-actions">
              <button
                type="button"
                className="profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                <FiX />
                Cancel
              </button>

              <button
                type="button"
                className="profile-save-button"
                onClick={handleSave}
                disabled={saving}
              >
                <FiSave />

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </section>

        {/* =================================================
            MESSAGE
        ================================================= */}

        {message && (
          <div className="profile-success-message">
            <FiCheckCircle />

            {message}
          </div>
        )}

        {errorMessage && (
          <div className="profile-error-message">{errorMessage}</div>
        )}

        {/* =================================================
            TABS
        ================================================= */}

        <nav className="profile-tabs">
          <button
            type="button"
            className={activeTab === "business" ? "active" : ""}
            onClick={() => setActiveTab("business")}
          >
            Business Profile
          </button>

          <button
            type="button"
            className={activeTab === "owner" ? "active" : ""}
            onClick={() => setActiveTab("owner")}
          >
            Owner Details
          </button>

          <button
            type="button"
            className={activeTab === "team" ? "active" : ""}
            onClick={() => setActiveTab("team")}
          >
            Team Members
          </button>
        </nav>

        {/* =================================================
            BUSINESS TAB
        ================================================= */}

        {activeTab === "business" && (
          <>
            {/* =================================================
                OVERVIEW
            ================================================= */}

            <section className="profile-overview-card">
              <div className="profile-overview-left">
                <div className="profile-image-wrapper">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={`${businessName} logo`}
                      className="profile-business-image"
                    />
                  ) : (
                    <div className="profile-business-fallback">
                      {businessInitial}
                    </div>
                  )}

                  <button
                    type="button"
                    className="profile-camera-button"
                    aria-label="Change business image"
                  >
                    <FiCamera />
                  </button>
                </div>

                <div className="profile-business-information">
                  <div className="profile-business-title">
                    <h2>{businessName}</h2>

                    {isVerified && (
                      <span className="profile-verified-badge">
                        <FiCheckCircle />
                        Verified
                      </span>
                    )}
                  </div>

                  <div className="profile-rating">
                    <span className="profile-stars">★★★★★</span>

                    <strong>4.6</strong>

                    <span>(128 Reviews)</span>
                  </div>

                  <div className="profile-meta-list">
                    <div>
                      <FiTag />

                      <span>{category}</span>
                    </div>

                    <div>
                      <FiMapPin />

                      <span>
                        {city}, {state}
                      </span>
                    </div>

                    <div>
                      <FiCalendar />

                      <span>
                        Member since {formatMemberSince(business.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* =================================================
                  COMPLETION
              ================================================= */}

              <div className="profile-completion">
                <div className="profile-completion-header">
                  <strong>Profile Completion</strong>

                  <span>{profileCompletion}%</span>
                </div>

                <div className="profile-progress-track">
                  <div
                    className="profile-progress-value"
                    style={{
                      width: `${profileCompletion}%`,
                    }}
                  />
                </div>

                <p>Complete your profile to get more visibility and leads.</p>

                <div className="profile-completion-list">
                  {completionItems.map((item) => (
                    <div
                      key={item.label}
                      className={item.completed ? "completed" : "pending"}
                    >
                      {item.completed ? (
                        <FiCheckCircle />
                      ) : (
                        <span className="empty-check" />
                      )}

                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* =================================================
                EDIT FORM
            ================================================= */}

            {isEditMode && (
              <section className="profile-edit-card">
                <div className="profile-card-header">
                  <div>
                    <h2>Edit Business Information</h2>

                    <p>Update your business profile information.</p>
                  </div>
                </div>

                <div className="profile-form-grid">
                  <div className="profile-form-group">
                    <label>Business Name</label>

                    <input
                      type="text"
                      name="businessName"
                      value={formData.businessName || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Owner Name</label>

                    <input
                      type="text"
                      name="ownerName"
                      value={formData.ownerName || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Email</label>

                    <input
                      type="email"
                      name="email"
                      value={formData.email || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Mobile</label>

                    <input
                      type="text"
                      name="mobile"
                      value={formData.mobile || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Category</label>

                    <input
                      type="text"
                      name="category"
                      value={formData.category || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Sub Category</label>

                    <input
                      type="text"
                      name="subCategory"
                      value={formData.subCategory || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Business Type</label>

                    <input
                      type="text"
                      name="businessType"
                      value={formData.businessType || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Year Established</label>

                    <input
                      type="text"
                      name="yearEstablished"
                      value={formData.yearEstablished || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Employees</label>

                    <input
                      type="text"
                      name="employees"
                      value={formData.employees || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>GST Number</label>

                    <input
                      type="text"
                      name="gstNumber"
                      value={formData.gstNumber || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>PAN Number</label>

                    <input
                      type="text"
                      name="panNumber"
                      value={formData.panNumber || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Registration Number</label>

                    <input
                      type="text"
                      name="registrationNumber"
                      value={formData.registrationNumber || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group full-width">
                    <label>Description</label>

                    <textarea
                      name="description"
                      rows="4"
                      value={formData.description || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Address Line 1</label>

                    <input
                      type="text"
                      name="addressLine1"
                      value={formData.addressLine1 || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Address Line 2</label>

                    <input
                      type="text"
                      name="addressLine2"
                      value={formData.addressLine2 || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>City</label>

                    <input
                      type="text"
                      name="city"
                      value={formData.city || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>State</label>

                    <input
                      type="text"
                      name="state"
                      value={formData.state || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label>Pincode</label>

                    <input
                      type="text"
                      name="pincode"
                      value={formData.pincode || ""}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* =================================================
                ABOUT + CONTACT
            ================================================= */}

            {!isEditMode && (
              <section className="profile-content-grid">
                <article className="profile-card">
                  <div className="profile-card-header">
                    <div>
                      <h2>About Business</h2>
                    </div>

                    <button
                      type="button"
                      className="profile-outline-button"
                      onClick={() => setIsEditMode(true)}
                    >
                      <FiEdit2 />
                      Edit
                    </button>
                  </div>

                  <p className="business-description">{description}</p>

                  <div className="business-contact-details">
                    <div>
                      <FiMail />

                      <span>Business Email</span>

                      <strong>{email}</strong>
                    </div>

                    <div>
                      <FiPhone />

                      <span>Phone Number</span>

                      <strong>{phone}</strong>
                    </div>

                    <div>
                      <FiGlobe />

                      <span>Website</span>

                      <strong>Not Added</strong>
                    </div>

                    <div>
                      <FiMapPin />

                      <span>Business Address</span>

                      <strong>{address || "Not Added"}</strong>
                    </div>

                    <div>
                      <FiClock />

                      <span>Business Hours</span>

                      <strong>Not Added</strong>
                    </div>
                  </div>
                </article>

                {/* =================================================
                    SOCIAL
                ================================================= */}

                <article className="profile-card">
                  <div className="profile-card-header">
                    <div>
                      <h2>Social Media Links</h2>
                    </div>

                    <button type="button" className="profile-outline-button">
                      <FiEdit2 />
                      Edit
                    </button>
                  </div>

                  <div className="social-links-list">
                    <div className="social-link-row">
                      <div className="social-name">
                        <FiFacebook />

                        <span>Facebook</span>
                      </div>

                      <span className="social-url">Not Added</span>
                    </div>

                    <div className="social-link-row">
                      <div className="social-name">
                        <FiInstagram />

                        <span>Instagram</span>
                      </div>

                      <span className="social-url">Not Added</span>
                    </div>

                    <div className="social-link-row">
                      <div className="social-name">
                        <FiYoutube />

                        <span>YouTube</span>
                      </div>

                      <span className="social-url">Not Added</span>
                    </div>

                    <div className="social-link-row">
                      <div className="social-name">
                        <FiTwitter />

                        <span>Twitter</span>
                      </div>

                      <span className="social-url">Not Added</span>
                    </div>

                    <div className="social-link-row">
                      <div className="social-name">
                        <FiLinkedin />

                        <span>LinkedIn</span>
                      </div>

                      <span className="social-url">Not Added</span>
                    </div>
                  </div>
                </article>
              </section>
            )}

            {/* =================================================
                VISIBILITY
            ================================================= */}

            {!isEditMode && (
              <section className="profile-visibility-card">
                <div className="visibility-icon">
                  <FiShield />
                </div>

                <div className="visibility-content">
                  <h3>Your profile is visible to customers</h3>

                  <p>
                    Keep your profile updated to build trust and get more
                    enquiries.
                  </p>
                </div>

                <button type="button" className="visibility-button">
                  View Public Profile
                  <FiExternalLink />
                </button>
              </section>
            )}
          </>
        )}

        {/* =================================================
            OWNER TAB
        ================================================= */}

        {activeTab === "owner" && (
          <section className="profile-card profile-tab-placeholder">
            <div className="profile-card-header">
              <div>
                <h2>Owner Details</h2>

                <p>Manage your business owner information.</p>
              </div>

              <button
                type="button"
                className="profile-outline-button"
                onClick={() => setIsEditMode(true)}
              >
                <FiEdit2 />
                Edit
              </button>
            </div>

            <div className="owner-details-grid">
              <div>
                <span>Owner Name</span>

                <strong>{ownerName}</strong>
              </div>

              <div>
                <span>Email</span>

                <strong>{email}</strong>
              </div>

              <div>
                <span>Phone</span>

                <strong>{phone}</strong>
              </div>
            </div>
          </section>
        )}

        {/* =================================================
            TEAM TAB
        ================================================= */}

        {activeTab === "team" && (
          <section className="profile-card profile-tab-placeholder">
            <div className="profile-card-header">
              <div>
                <h2>Team Members</h2>

                <p>Manage people who work with your business.</p>
              </div>
            </div>

            <div className="team-empty-state">No team members added yet.</div>
          </section>
        )}
      </main>
    </DashboardLayout>
  );
}
