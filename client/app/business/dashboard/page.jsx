"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getBusinessDashboard } from "@/services/businessDashboardService";
import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";

import {
  FiEye,
  FiMessageSquare,
  FiPackage,
  FiUsers,
  FiArrowUpRight,
  FiBriefcase,
  FiMapPin,
  FiMail,
  FiPhone,
  FiClock,
  FiChevronRight,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSend,
  FiImage,
  FiShoppingBag,
  FiTool,
  FiTag,
  FiCheckCircle,
  FiMoreVertical,
  FiX,
} from "react-icons/fi";

import "./DashboardPage.css";

export default function BusinessDashboardPage() {
  const router = useRouter();

  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);

  // =========================================================
  // LOAD DASHBOARD
  // =========================================================

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token = localStorage.getItem("businessToken");

        if (!token) {
       router.push("/auth/login");
          return;
        }

        const result = await getBusinessDashboard();

        if (!result?.success) {
          console.error(result?.message || "Unable to load business dashboard");

          localStorage.removeItem("businessToken");
       router.push("/auth/login");
          return;
        }

        setBusiness(result.business || null);
      } catch (error) {
        console.error("Dashboard Loading Error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [router]);

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <DashboardLayout>
        <div className="dashboard-loading">
          <div className="dashboard-loader" />
          <p>Loading Business Dashboard...</p>
        </div>
      </DashboardLayout>
    );
  }

  // =========================================================
  // EMPTY STATE
  // =========================================================

  if (!business) {
    return (
      <DashboardLayout>
        <div className="dashboard-empty">
          <h2>Unable to load business information</h2>
          <p>Please login again and try again.</p>

          <button type="button" onClick={() => router.push("/login")}>
            Go to Login
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // =========================================================
  // SAFE BUSINESS DATA
  // =========================================================

  const businessName = business.businessName || "Business";

  const ownerName = business.ownerName || business.owner || "Business Owner";

  const category = business.category || business.businessCategory || "Category";

  const subCategory =
    business.subCategory || business.subcategory || "Sub Category";

  const businessType = business.businessType || "Not Added";

  const city = business.city || "Pune";

  const state = business.state || "Maharashtra";

  const email = business.email || business.emailAddress || "Not Added";

  const phone =
    business.phoneNumber ||
    business.mobileNumber ||
    business.phone ||
    business.mobile ||
    "Not Added";

  const businessAddress =
    business.businessAddress || business.address || `${city}, ${state}`;

  const businessHours =
    business.businessHours || business.hours || "10:00 AM - 9:00 PM";

  const yearEstablished = business.yearEstablished || "Not Added";

  const employees =
    business.employees || business.numberOfEmployees || "Not Added";

  const gstNumber = business.gstNumber || business.gst || "Not Added";

  const panNumber = business.panNumber || business.pan || "Not Added";

  const registrationNumber =
    business.registrationNumber || business.registrationNo || "Not Added";

  const isVerified = Boolean(
    business.isVerified || business.verified || business.businessVerified,
  );

  const isMobileVerified = Boolean(
    business.isMobileVerified || business.mobileVerified,
  );

  const businessInitial = businessName.charAt(0).toUpperCase();

  // =========================================================
  // DASHBOARD STATISTICS
  // =========================================================

  const dashboardStats = [
    {
      title: "Profile Views",
      value: "1,248",
      change: "+12.5%",
      icon: FiEye,
      type: "blue",
    },
    {
      title: "Enquiries",
      value: "86",
      change: "+8.2%",
      icon: FiMessageSquare,
      type: "orange",
    },
    {
      title: "Product Views",
      value: "2,456",
      change: "+15.4%",
      icon: FiPackage,
      type: "purple",
    },
    {
      title: "Total Leads",
      value: "124",
      change: "+10.1%",
      icon: FiUsers,
      type: "green",
    },
  ];

  // =========================================================
  // SERVICES
  // =========================================================

  const services =
    Array.isArray(business.services) && business.services.length > 0
      ? business.services.slice(0, 4)
      : [
          {
            id: 1,
            name: "LED TV Repair",
            price: "₹499 - ₹1,499",
            status: "Active",
          },
          {
            id: 2,
            name: "Washing Machine Repair",
            price: "₹299 - ₹999",
            status: "Active",
          },
          {
            id: 3,
            name: "AC Installation",
            price: "₹1,299 - ₹2,499",
            status: "Active",
          },
          {
            id: 4,
            name: "Smart Home Setup",
            price: "₹999 - ₹3,999",
            status: "Inactive",
          },
        ];

  // =========================================================
  // PRODUCTS
  // =========================================================

  const products =
    Array.isArray(business.products) && business.products.length > 0
      ? business.products.slice(0, 4)
      : [
          {
            id: 1,
            name: 'Samsung 55" 4K TV',
            price: "₹54,999",
            stock: 15,
            status: "Active",
          },
          {
            id: 2,
            name: "LG Front Load Washer",
            price: "₹32,999",
            stock: 8,
            status: "Active",
          },
          {
            id: 3,
            name: "Sony WH-1000XM5",
            price: "₹29,990",
            stock: 12,
            status: "Active",
          },
          {
            id: 4,
            name: "Philips Air Purifier",
            price: "₹18,999",
            stock: 10,
            status: "Active",
          },
        ];

  // =========================================================
  // RECENT ENQUIRIES
  // =========================================================

  const enquiries =
    Array.isArray(business.enquiries) && business.enquiries.length > 0
      ? business.enquiries.slice(0, 3)
      : [
          {
            id: 1,
            name: "Amit Patil",
            phone: "+91 97654 32109",
            service: "LED TV Repair",
            message: "My Sony TV is not turning on. Please help.",
            date: "18 May 2025, 11:45 AM",
            status: "New",
          },
          {
            id: 2,
            name: "Priya Deshmukh",
            phone: "+91 98220 11987",
            service: "Washing Machine Repair",
            message: "Need door lock replacement.",
            date: "18 May 2025, 10:30 AM",
            status: "Contacted",
          },
          {
            id: 3,
            name: "Sameer Khan",
            phone: "+91 88888 77665",
            service: "AC Installation",
            message: "I want to install 1.5 ton inverter AC.",
            date: "17 May 2025, 04:15 PM",
            status: "Converted",
          },
        ];

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <DashboardLayout>
      <main className="business-dashboard-page">
        {/* =================================================
            HEADER
        ================================================= */}

        <section className="dashboard-page-header">
          <div>
            <h1>Business Dashboard</h1>

            <p>
              Manage your business, track performance and connect with
              customers.
            </p>
          </div>

          <div className="dashboard-status">
            <span>Business Status</span>

            <strong>
              <i />
              Active
            </strong>
          </div>
        </section>

        {/* =================================================
            STATISTICS
        ================================================= */}

        <section className="dashboard-stats-grid">
          {dashboardStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.title}
                className={`dashboard-stat-card ${stat.type}`}
              >
                <div className="stat-card-top">
                  <div className="stat-icon">
                    <Icon />
                  </div>

                  <span className="stat-growth">
                    <FiArrowUpRight />
                    {stat.change}
                  </span>
                </div>

                <div className="stat-card-content">
                  <span>{stat.title}</span>

                  <strong>{stat.value}</strong>
                </div>

                <p>Compared to last month</p>
              </article>
            );
          })}
        </section>

        {/* =================================================
            MAIN DASHBOARD ROW
            Profile | Details | Quick Actions
        ================================================= */}

        <section className="dashboard-top-grid">
          {/* =================================================
              BUSINESS PROFILE
          ================================================= */}

          <article className="dashboard-panel business-profile-panel">
            <div className="panel-header">
              <div>
                <h2>Business Profile</h2>
                <p>Your business information</p>
              </div>

              <button
                type="button"
                className="panel-icon-button"
                aria-label="More options"
              >
                <FiMoreVertical />
              </button>
            </div>

            <div className="business-profile-content">
              <div className="business-logo">{businessInitial}</div>

              <div className="business-profile-info">
                <div className="business-name-row">
                  <h3>{businessName}</h3>

                  {isVerified && (
                    <span className="verified-badge">
                      <FiCheckCircle />
                      Verified
                    </span>
                  )}
                </div>

                <div className="business-rating">
                  <span className="rating-stars">★★★★★</span>

                  <strong>4.6</strong>

                  <span>(128 Reviews)</span>
                </div>

                <div className="business-profile-meta">
                  <div>
                    <FiBriefcase />
                    <span>{category}</span>
                  </div>

                  <div>
                    <FiMapPin />
                    <span>
                      {city}, {state}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-action-row">
              <button type="button" className="primary-dashboard-button">
                <FiEdit2 />
                Edit Profile
              </button>

              <button type="button" className="secondary-dashboard-button">
                View Public Profile
                <FiArrowUpRight />
              </button>
            </div>
          </article>

          {/* =================================================
              BUSINESS DETAILS
          ================================================= */}

          <article className="dashboard-panel business-details-card">
            <div className="panel-header">
              <div>
                <h2>Business Details</h2>
                <p>Manage your business information</p>
              </div>
            </div>

            <div className="business-details-list">
              <div className="business-detail-row">
                <div className="business-detail-label">
                  <FiBriefcase />
                  <span>Business Name</span>
                </div>

                <strong>{businessName}</strong>

                <FiChevronRight />
              </div>

              <div className="business-detail-row">
                <div className="business-detail-label">
                  <FiPackage />
                  <span>Business Category</span>
                </div>

                <strong>{category}</strong>

                <FiChevronRight />
              </div>

              <div className="business-detail-row">
                <div className="business-detail-label">
                  <FiPhone />
                  <span>Phone Number</span>
                </div>

                <strong>{phone}</strong>

                <FiChevronRight />
              </div>

              <div className="business-detail-row">
                <div className="business-detail-label">
                  <FiMail />
                  <span>Email Address</span>
                </div>

                <strong>{email}</strong>

                <FiChevronRight />
              </div>

              <div className="business-detail-row">
                <div className="business-detail-label">
                  <FiMapPin />
                  <span>Business Address</span>
                </div>

                <strong>{businessAddress}</strong>

                <FiChevronRight />
              </div>

              <div className="business-detail-row">
                <div className="business-detail-label">
                  <FiClock />
                  <span>Business Hours</span>
                </div>

                <strong>{businessHours}</strong>

                <FiChevronRight />
              </div>
            </div>

            <button type="button" className="view-all-details-button">
              View All Details
            </button>
          </article>

          {/* =================================================
              QUICK ACTIONS
          ================================================= */}

          <article className="dashboard-panel quick-actions-panel">
            <div className="panel-header">
              <div>
                <h2>Quick Actions</h2>
              </div>
            </div>

            <div className="quick-actions-list">
              <button
                type="button"
                className="quick-action-button"
                onClick={() => router.push("/business/dashboard/services")}
              >
                <span>
                  <FiTool />
                </span>
                Add New Service
              </button>

              <button type="button" className="quick-action-button">
                <span>
                  <FiShoppingBag />
                </span>
                Add New Product
              </button>

              <button type="button" className="quick-action-button">
                <span>
                  <FiTag />
                </span>
                Create Offer / Deal
              </button>

              <button type="button" className="quick-action-button">
                <span>
                  <FiSend />
                </span>
                Promote Business
              </button>

              <button type="button" className="quick-action-button">
                <span>
                  <FiMessageSquare />
                </span>
                View Enquiries
              </button>

              <button type="button" className="quick-action-button">
                <span>
                  <FiImage />
                </span>
                Manage Gallery
              </button>
            </div>
          </article>
        </section>

        {/* =================================================
            SERVICES | PRODUCTS | SUBSCRIPTION
        ================================================= */}

        <section className="dashboard-secondary-grid">
          {/* SERVICES */}

          <article className="dashboard-panel dashboard-table-panel">
            <div className="panel-header">
              <div>
                <h2>Services</h2>
                <p>Manage your services</p>
              </div>

              <button
                type="button"
                onClick={() => router.push("/business/dashboard/services")}
              >
                View All Services
              </button>
            </div>

            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Service Name</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {services.map((service, index) => (
                    <tr key={service.id || service._id || index}>
                      <td>
                        {service.name || service.serviceName || "Service"}
                      </td>

                      <td>{service.price || "Not Added"}</td>

                      <td>
                        <span
                          className={`table-status ${
                            service.status === "Inactive"
                              ? "inactive"
                              : "active"
                          }`}
                        >
                          {service.status || "Active"}
                        </span>
                      </td>

                      <td>
                        <div className="table-actions">
                          <button type="button" aria-label="Edit service">
                            <FiEdit2 />
                          </button>

                          <button type="button" aria-label="Delete service">
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              className="table-bottom-button"
              onClick={() => router.push("/business/dashboard/services")}
            >
              <FiPlus />
              Add New Service
            </button>
          </article>

          {/* PRODUCTS */}

          <article className="dashboard-panel dashboard-table-panel">
            <div className="panel-header">
              <div>
                <h2>Products</h2>
                <p>Manage your products</p>
              </div>

              <button type="button">View All Products</button>
            </div>

            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product, index) => (
                    <tr key={product.id || product._id || index}>
                      <td>
                        <div className="product-table-name">
                          <span className="product-mini-icon">
                            <FiPackage />
                          </span>

                          {product.name || product.productName || "Product"}
                        </div>
                      </td>

                      <td>{product.price || "Not Added"}</td>

                      <td>{product.stock ?? "—"}</td>

                      <td>
                        <span className="table-status active">
                          {product.status || "Active"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button type="button" className="table-bottom-button">
              <FiPlus />
              Add New Product
            </button>
          </article>

          {/* SUBSCRIPTION */}

          <article className="dashboard-panel subscription-panel">
            <div className="panel-header">
              <div>
                <h2>Subscription Plan</h2>
              </div>
            </div>

            <div className="subscription-plan-header">
              <strong>Premium Plan</strong>

              <span className="subscription-active">Active</span>
            </div>

            <p className="subscription-validity">Valid till 20 May 2025</p>

            <ul className="subscription-features">
              <li>
                <FiCheckCircle />
                Unlimited Products
              </li>

              <li>
                <FiCheckCircle />
                Unlimited Services
              </li>

              <li>
                <FiCheckCircle />
                Priority Listing
              </li>

              <li>
                <FiCheckCircle />
                Featured Business
              </li>
            </ul>

            <button type="button" className="subscription-button">
              View Plan Details
            </button>
          </article>
        </section>

        {/* =================================================
            RECENT ENQUIRIES | PERFORMANCE
        ================================================= */}

        <section className="dashboard-bottom-grid">
          {/* RECENT ENQUIRIES */}

          <article className="dashboard-panel dashboard-table-panel enquiries-panel">
            <div className="panel-header">
              <div>
                <h2>Recent Enquiries</h2>
              </div>

              <button type="button">View All Enquiries</button>
            </div>

            <div className="dashboard-table-wrapper">
              <table className="dashboard-table enquiry-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Service / Product</th>
                    <th>Message</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {enquiries.map((enquiry, index) => (
                    <tr key={enquiry.id || enquiry._id || index}>
                      <td>{enquiry.name || "Customer"}</td>

                      <td>{enquiry.phone || "Not Added"}</td>

                      <td>
                        {enquiry.service ||
                          enquiry.serviceName ||
                          enquiry.product ||
                          "General Enquiry"}
                      </td>

                      <td>
                        <span className="enquiry-message">
                          {enquiry.message || "—"}
                        </span>
                      </td>

                      <td>{enquiry.date || "—"}</td>

                      <td>
                        <span
                          className={`enquiry-status ${String(
                            enquiry.status || "",
                          )
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          {enquiry.status || "New"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/* PERFORMANCE */}

          <article className="dashboard-panel performance-panel">
            <div className="panel-header">
              <div>
                <h2>Business Performance</h2>
              </div>

              <select
                className="performance-select"
                defaultValue="month"
                aria-label="Performance period"
              >
                <option value="month">This Month</option>
                <option value="week">This Week</option>
                <option value="year">This Year</option>
              </select>
            </div>

            <div className="performance-summary">
              <span>Profile Views</span>

              <div>
                <strong>2,842</strong>

                <span>
                  <FiArrowUpRight />
                  18.6%
                </span>
              </div>
            </div>

            <div className="performance-chart">
              <div className="chart-y-axis">
                <span>3K</span>
                <span>2K</span>
                <span>1K</span>
                <span>0</span>
              </div>

              <div className="chart-area">
                <div className="chart-grid-line line-one" />
                <div className="chart-grid-line line-two" />
                <div className="chart-grid-line line-three" />
                <div className="chart-grid-line line-four" />

                <svg
                  className="performance-svg"
                  viewBox="0 0 420 190"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id="performanceGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#12b76a"
                        stopOpacity="0.18"
                      />

                      <stop offset="100%" stopColor="#12b76a" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  <path
                    d="M10 145 L55 115 L95 92 L135 103 L175 118 L215 88 L255 110 L295 72 L335 86 L375 70 L410 38 L410 190 L10 190 Z"
                    fill="url(#performanceGradient)"
                  />

                  <polyline
                    points="10,145 55,115 95,92 135,103 175,118 215,88 255,110 295,72 335,86 375,70 410,38"
                    fill="none"
                    stroke="#087443"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {[
                    [10, 145],
                    [55, 115],
                    [95, 92],
                    [135, 103],
                    [175, 118],
                    [215, 88],
                    [255, 110],
                    [295, 72],
                    [335, 86],
                    [375, 70],
                    [410, 38],
                  ].map(([cx, cy], index) => (
                    <circle
                      key={index}
                      cx={cx}
                      cy={cy}
                      r={index === 10 ? 5 : 4}
                      fill="#087443"
                    />
                  ))}
                </svg>

                <div className="chart-x-axis">
                  <span>1 May</span>
                  <span>8 May</span>
                  <span>15 May</span>
                  <span>22 May</span>
                  <span>30 May</span>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* =================================================
            REGISTERED BUSINESS INFORMATION
        ================================================= */}

        <section className="dashboard-panel legacy-business-details-panel">
          <div className="panel-header">
            <div>
              <h2>Registered Business Information</h2>
              <p>Additional business registration details</p>
            </div>
          </div>

          <div className="legacy-business-details-grid">
            <div className="detail-item">
              <span>Owner Name</span>
              <strong>{ownerName}</strong>
            </div>

            <div className="detail-item">
              <span>Business Category</span>
              <strong>{category}</strong>
            </div>

            <div className="detail-item">
              <span>Sub Category</span>
              <strong>{subCategory}</strong>
            </div>

            <div className="detail-item">
              <span>Business Type</span>
              <strong>{businessType}</strong>
            </div>

            <div className="detail-item">
              <span>Year Established</span>
              <strong>{yearEstablished}</strong>
            </div>

            <div className="detail-item">
              <span>Employees</span>
              <strong>{employees}</strong>
            </div>

            <div className="detail-item">
              <span>GST Number</span>
              <strong>{gstNumber}</strong>
            </div>

            <div className="detail-item">
              <span>PAN Number</span>
              <strong>{panNumber}</strong>
            </div>

            <div className="detail-item">
              <span>Registration Number</span>
              <strong>{registrationNumber}</strong>
            </div>

            <div className="detail-item">
              <span>City</span>
              <strong>{city}</strong>
            </div>

            <div className="detail-item">
              <span>State</span>
              <strong>{state}</strong>
            </div>

            <div className="detail-item">
              <span>Mobile Verification</span>
              <strong>{isMobileVerified ? "Verified" : "Pending"}</strong>
            </div>
          </div>
        </section>
      </main>
    </DashboardLayout>
  );
}
