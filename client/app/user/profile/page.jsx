"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  FiSearch,
  FiMapPin,
  FiHeart,
  FiBell,
  FiUser,
  FiGrid,
  FiBriefcase,
  FiSliders,
  FiPackage,
  FiTag,
  FiCalendar,
  FiFileText,
  FiMessageSquare,
  FiStar,
  FiMap,
  FiSettings,
  FiShield,
  FiCreditCard,
  FiHelpCircle,
  FiLogOut,
  FiChevronRight,
  FiEdit3,
  FiCamera,
  FiPhone,
  FiMail,
  FiCheckCircle,
  FiTrash2,
  FiPlus,
  FiHeadphones,
} from "react-icons/fi";

import { getUserDashboard } from "@/services/userDashboardService";
import "./UserProfile.css";

export default function UserProfilePage() {
  const pathname = usePathname();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);

  const [favoriteServices, setFavoriteServices] = useState([]);
  const [messages, setMessages] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [favoriteProducts, setFavoriteProducts] = useState([]);
  const [addresses, setAddresses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
          setError("User session not found.");
          return;
        }

        const user = JSON.parse(storedUser);
        const userId = user?._id || user?.id;

        if (!userId) {
          setError("User ID not found.");
          return;
        }

        const result = await getUserDashboard(userId);

        if (!result?.success) {
          setError(result?.message || "Unable to load dashboard.");
          return;
        }

        const data = result.data || {};

        setProfile(data.profile || null);
        setStats(data.stats || null);

        setFavoriteServices(data.favoriteServices || []);
        setMessages(data.messages || []);
        setEnquiries(data.enquiries || []);
        setReviews(data.reviews || []);
        setNotifications(data.notifications || []);
        setFavoriteProducts(data.favoriteProducts || []);
        setAddresses(data.addresses || []);
      } catch (err) {
        console.error("User Dashboard Error:", err);
        setError("Unable to load your dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } finally {
      window.location.href = "/login";
    }
  };

  if (loading) {
    return (
      <div className="user-dashboard-loading">
        <div className="loading-spinner" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-dashboard-error">
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="user-sidebar">
        <div className="user-logo">
          <div className="logo-pin">
            <FiMapPin />
          </div>

          <div>
            <strong>BizConnect</strong>
            <span>INDIA</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-title">MAIN</p>

          <SidebarItem icon={<FiSearch />} label="Explore" href="/" />
          <SidebarItem
            icon={<FiBriefcase />}
            label="Businesses"
            href="/businesses"
          />
          <SidebarItem icon={<FiSliders />} label="Services" href="/services" />
          <SidebarItem icon={<FiPackage />} label="Products" href="/products" />
          <SidebarItem icon={<FiTag />} label="Deals & Offers" href="/deals" />
          <SidebarItem icon={<FiCalendar />} label="Events" href="/events" />
          <SidebarItem icon={<FiFileText />} label="Blog" href="/blog" />
        </div>

        <div className="sidebar-divider" />

        <div className="sidebar-section">
          <p className="sidebar-title">MY ACCOUNT</p>

          <SidebarItem
            icon={<FiUser />}
            label="My Profile"
            href="/user/profile"
          />

          <SidebarItem
            icon={<FiMessageSquare />}
            label="Messages"
            href="/user/messages"
            count={messages.length}
          />

          <SidebarItem
            icon={<FiBriefcase />}
            label="My Enquiries"
            href="/user/enquiries"
            count={enquiries.length}
          />

          <SidebarItem
            icon={<FiStar />}
            label="Reviews"
            href="/user/reviews"
            count={reviews.length}
          />

          <SidebarItem
            icon={<FiHeart />}
            label="Favorites"
            href="/user/favorites"
            count={stats?.favorites || 0}
          />

          <SidebarItem
            icon={<FiMap />}
            label="My Addresses"
            href="/user/addresses"
            count={stats?.addresses || 0}
          />

          <SidebarItem
            icon={<FiBell />}
            label="Notifications"
            href="/user/notifications"
            count={notifications.length}
          />
        </div>

        <div className="sidebar-divider" />

        <div className="sidebar-section">
          <p className="sidebar-title">ACCOUNT & SETTINGS</p>

          <SidebarItem
            icon={<FiSettings />}
            label="Account & Settings"
            href="/user/settings"
          />

          <SidebarItem
            icon={<FiShield />}
            label="Privacy & Security"
            href="/user/privacy"
          />

          <SidebarItem
            icon={<FiCreditCard />}
            label="Payment Methods"
            href="/user/payments"
          />
        </div>

        <div className="sidebar-divider" />

        <div className="sidebar-section">
          <p className="sidebar-title">HELP & SUPPORT</p>

          <SidebarItem
            icon={<FiHelpCircle />}
            label="Help Center"
            href="help"
          />

          <SidebarItem
            icon={<FiMessageSquare />}
            label="Contact Support"
            href="/support"
          />

          <SidebarItem icon={<FiHelpCircle />} label="FAQs" href="/faqs" />
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <FiLogOut />
          Logout
        </button>

        <div className="premium-box">
          <div className="premium-icon">♛</div>
          <h4>Go Premium!</h4>
          <p>Unlock exclusive deals and personalized recommendations.</p>

          <button>Upgrade Now</button>
        </div>
      </aside>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="user-main">
        {/* HEADER */}

        <header className="user-header">
          <button className="mobile-menu">☰</button>

          <div className="header-search">
            <FiSearch />
            <input placeholder="Search businesses, services, products..." />
          </div>

          <button className="location-btn">
            <FiMapPin />
            Pune
            <FiChevronRight />
          </button>

          <button className="header-icon">
            <FiHeart />
          </button>

          <button className="header-icon notification-icon">
            <FiBell />
            <span>7</span>
          </button>

          <div className="header-user">
            <div className="header-avatar">
              {profile?.fullName?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <strong>{profile?.fullName || "User"}</strong>
              <span>View Profile</span>
            </div>

            <FiChevronRight />
          </div>
        </header>

        <div className="dashboard-content">
          {/* =================================================
              PROFILE HERO
          ================================================= */}

          <section className="profile-hero">
            <div className="profile-cover" />

            <div className="profile-info">
              <div className="profile-avatar-wrapper">
                {profile?.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile.fullName || "Profile"}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="profile-avatar-fallback">
                    {profile?.fullName?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}

                <button className="camera-btn">
                  <FiCamera />
                </button>
              </div>

              <div className="profile-details">
                <div className="profile-name">
                  <h1>{profile?.fullName || "User"}</h1>

                  {profile?.isVerified && (
                    <span className="verified-badge">
                      <FiCheckCircle />
                      Verified
                    </span>
                  )}
                </div>

                <div className="profile-contact">
                  <span>
                    <FiMail />
                    {profile?.email || "No email"}
                  </span>

                  <span>
                    <FiPhone />
                    {profile?.mobile || "No mobile"}
                  </span>

                  <span>
                    <FiCalendar />
                    Member since{" "}
                    {profile?.memberSince
                      ? new Date(profile.memberSince).toLocaleDateString(
                          "en-IN",
                          {
                            month: "long",
                            year: "numeric",
                          },
                        )
                      : "—"}
                  </span>
                </div>
              </div>

              <Link href="/user/profile/edit" className="edit-profile-btn">
                <FiEdit3 />
                Edit Profile
              </Link>
            </div>

            {/* STATS */}

            <div className="profile-stats">
              <Stat value={stats?.enquiries ?? 0} label="Enquiries" />

              <Stat value={stats?.reviews ?? 0} label="Reviews" />

              <Stat value={stats?.favorites ?? 0} label="Favorites" />

              <Stat value={stats?.addresses ?? 0} label="Addresses" />

              <Stat
                value={stats?.membership || "Free"}
                label="Member"
                premium
              />
            </div>
          </section>

          {/* =================================================
              FAVORITE SERVICES + MESSAGES
          ================================================= */}

          <div className="two-column">
            <DashboardCard title="Favorite Services" href="/user/favorites">
              {favoriteServices.length > 0 ? (
                <div className="service-grid">
                  {favoriteServices.slice(0, 3).map((item, index) => (
                    <ItemCard
                      key={item._id || index}
                      item={item}
                      type="service"
                    />
                  ))}

                  <ViewAllCard href="/user/favorites" />
                </div>
              ) : (
                <EmptyState
                  icon={<FiHeart />}
                  text="No favorite services yet"
                />
              )}
            </DashboardCard>

            <DashboardCard title="Messages" href="/user/messages">
              {messages.length > 0 ? (
                <div className="message-list">
                  {messages.slice(0, 3).map((message, index) => (
                    <div className="message-item" key={message._id || index}>
                      <div className="small-avatar">
                        {(message.senderName || "B").charAt(0).toUpperCase()}
                      </div>

                      <div className="message-content">
                        <strong>{message.senderName || "Business"}</strong>

                        <p>{message.message || "You have a new message."}</p>
                      </div>

                      <span>{message.time || ""}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<FiMessageSquare />} text="No messages yet" />
              )}
            </DashboardCard>
          </div>

          {/* =================================================
              ENQUIRIES / REVIEWS / NOTIFICATIONS
          ================================================= */}

          <div className="three-column">
            <DashboardCard title="My Enquiries" href="/user/enquiries">
              {enquiries.length > 0 ? (
                <div className="simple-list">
                  {enquiries.slice(0, 4).map((item, index) => (
                    <ListItem
                      key={item._id || index}
                      title={item.title || item.serviceName || "Enquiry"}
                      subtitle={
                        item.businessName ||
                        (item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString("en-IN")
                          : "")
                      }
                      status={item.status}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState icon={<FiBriefcase />} text="No enquiries yet" />
              )}
            </DashboardCard>

            <DashboardCard title="My Reviews" href="/user/reviews">
              {reviews.length > 0 ? (
                <div className="review-list">
                  {reviews.slice(0, 3).map((review, index) => (
                    <div className="review-item" key={review._id || index}>
                      <div className="review-avatar">
                        {(review.businessName || "B").charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{review.businessName || "Business"}</strong>

                        <div className="stars">
                          {"★".repeat(review.rating || 5)}
                        </div>

                        <p>{review.comment || "Great experience!"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<FiStar />} text="No reviews yet" />
              )}
            </DashboardCard>

            <DashboardCard title="Notifications" href="/user/notifications">
              {notifications.length > 0 ? (
                <div className="notification-list">
                  {notifications.slice(0, 4).map((item, index) => (
                    <div className="notification-item" key={item._id || index}>
                      <div className="notification-symbol">
                        <FiBell />
                      </div>

                      <div>
                        <strong>{item.title || "Notification"}</strong>

                        <p>{item.message || ""}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<FiBell />} text="No new notifications" />
              )}
            </DashboardCard>
          </div>

          {/* =================================================
              PRODUCTS + ADDRESSES
          ================================================= */}

          <div className="two-column">
            <DashboardCard title="Favorite Products" href="/user/favorites">
              {favoriteProducts.length > 0 ? (
                <div className="product-grid">
                  {favoriteProducts.slice(0, 3).map((item, index) => (
                    <ItemCard
                      key={item._id || index}
                      item={item}
                      type="product"
                    />
                  ))}

                  <ViewAllCard href="/user/favorites" />
                </div>
              ) : (
                <EmptyState
                  icon={<FiHeart />}
                  text="No favorite products yet"
                />
              )}
            </DashboardCard>

            <DashboardCard title="My Addresses" href="/user/addresses">
              {addresses.length > 0 ? (
                <div className="address-list">
                  {addresses.slice(0, 2).map((address, index) => (
                    <div className="address-item" key={address._id || index}>
                      <FiMapPin />

                      <div>
                        <strong>{address.label || "Address"}</strong>

                        <p>
                          {address.address ||
                            address.fullAddress ||
                            "Saved address"}
                        </p>
                      </div>

                      <button>
                        <FiEdit3 />
                      </button>

                      <button className="delete-btn">
                        <FiTrash2 />
                      </button>
                    </div>
                  ))}

                  <Link href="/user/addresses" className="add-address">
                    <FiPlus />
                    Add New Address
                  </Link>
                </div>
              ) : (
                <div className="empty-address">
                  <FiMapPin />
                  <p>No saved addresses</p>

                  <Link href="/user/addresses">
                    <FiPlus />
                    Add New Address
                  </Link>
                </div>
              )}
            </DashboardCard>
          </div>

          {/* =================================================
              ACCOUNT + SUPPORT
          ================================================= */}

          <div className="two-column">
            <DashboardCard title="Account & Settings">
              <div className="settings-grid">
                <SettingItem
                  icon={<FiUser />}
                  title="Edit Profile"
                  text="Update your personal information"
                  href="/user/profile/edit"
                />

                <SettingItem
                  icon={<FiShield />}
                  title="Privacy Settings"
                  text="Control who can see your information"
                  href="/user/privacy"
                />

                <SettingItem
                  icon={<FiShield />}
                  title="Change Password"
                  text="Update your account password"
                  href="/user/change-password"
                />

                <SettingItem
                  icon={<FiShield />}
                  title="Blocked Businesses"
                  text="Manage blocked businesses"
                  href="/user/blocked-businesses"
                />

                <SettingItem
                  icon={<FiBell />}
                  title="Notification Preferences"
                  text="Manage what you want to receive"
                  href="/user/notifications"
                />

                <SettingItem
                  icon={<FiTrash2 />}
                  title="Delete Account"
                  text="Permanently delete your account"
                  href="/user/delete-account"
                  danger
                />
              </div>

              <Link href="/user/settings" className="section-link">
                Go to Account & Settings
                <FiArrow />
              </Link>
            </DashboardCard>

            <DashboardCard title="Help & Support">
              <div className="support-layout">
                <div className="support-links">
                  <SettingItem
                    icon={<FiHelpCircle />}
                    title="Help Center"
                    text="Find answers to common questions"
                    href="/help"
                  />

                  <SettingItem
                    icon={<FiMessageSquare />}
                    title="Contact Support"
                    text="Chat or talk to our support team"
                    href="/support"
                  />

                  <SettingItem
                    icon={<FiHelpCircle />}
                    title="FAQs"
                    text="Browse frequently asked questions"
                    href="/faqs"
                  />

                  <SettingItem
                    icon={<FiUser />}
                    title="Submit a Ticket"
                    text="Report an issue or share feedback"
                    href="/support/ticket"
                  />
                </div>

                <div className="support-box">
                  <div className="support-headset">
                    <FiHeadphones />
                  </div>

                  <h3>We're here to help!</h3>

                  <p>
                    Our support team is available
                    <br />
                    Mon - Sat | 9:30 AM - 7:30 PM
                  </p>

                  <Link href="/support">Contact Support</Link>
                </div>
              </div>
            </DashboardCard>
          </div>
        </div>

        {/* FOOTER */}

        <footer className="user-footer">
          <span>© 2025 BizConnect India. All rights reserved.</span>

          <div>
            <span>●</span>
            <span>◎</span>
            <span>♥</span>
            <span>in</span>
            <span>▶</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

/* =========================================================
   SMALL COMPONENTS
========================================================= */

function SidebarItem({ icon, label, href, active = false, count }) {
  const pathname = usePathname();
  const isActive =
    active ||
    pathname === href ||
    (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      className={`user-sidebar-item ${isActive ? "active" : ""}`}
    >
      <span className="sidebar-item-icon">{icon}</span>

      <span>{label}</span>

      {count > 0 && <span className="sidebar-count">{count}</span>}
    </Link>
  );
}

function Stat({ value, label, premium }) {
  return (
    <div className="profile-stat">
      <strong className={premium ? "premium-text" : ""}>{value}</strong>

      <span>{label}</span>
    </div>
  );
}

function DashboardCard({ title, href, children }) {
  return (
    <section className="dashboard-card">
      <div className="card-header">
        <h2>{title}</h2>

        {href && <Link href={href}>View all</Link>}
      </div>

      {children}
    </section>
  );
}

function EmptyState({ icon, text }) {
  return (
    <div className="empty-state">
      <div>{icon}</div>
      <p>{text}</p>
    </div>
  );
}

function ItemCard({ item, type }) {
  const name = item?.name || item?.serviceName || item?.productName || "Item";

  const image = item?.image || item?.imageUrl || item?.thumbnail;

  return (
    <div className="item-card">
      <div className="item-image">
        {image ? <img src={image} alt={name} /> : <FiPackage />}

        <button>
          <FiHeart />
        </button>
      </div>

      <strong>{name}</strong>

      {item?.businessName && <span>{item.businessName}</span>}

      {item?.rating && <small>{item.rating} ★</small>}

      {item?.price && <strong>₹{item.price}</strong>}
    </div>
  );
}

function ViewAllCard({ href }) {
  return (
    <Link href={href} className="view-all-card">
      <div>•••</div>
      <span>View all</span>
    </Link>
  );
}

function ListItem({ title, subtitle, status }) {
  return (
    <div className="list-item">
      <div className="list-icon">
        <FiBriefcase />
      </div>

      <div className="list-info">
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>

      {status && (
        <span
          className={`status ${String(status)
            .toLowerCase()
            .replace(/\s+/g, "-")}`}
        >
          {status}
        </span>
      )}
    </div>
  );
}

function SettingItem({ icon, title, text, href, danger = false }) {
  return (
    <Link href={href} className={`setting-item ${danger ? "danger" : ""}`}>
      <div className="setting-icon">{icon}</div>

      <div>
        <strong>{title}</strong>
        <span>{text}</span>
      </div>
    </Link>
  );
}

function FiArrow() {
  return <FiChevronRight />;
}
