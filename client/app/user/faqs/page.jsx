"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  ChevronRight,
  Heart,
  MessageSquare,
  User,
  Settings,
  ShieldCheck,
  Lock,
  Star,
  CalendarDays,
  Tag,
  FileText,
  CircleHelp,
  Headphones,
  Globe,
  Bell,
  LogOut,
  SlidersHorizontal,
  Moon,
  Sun,
  CheckCircle2,
  X,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Phone,
  Mail,
  MessageCircle,
  UserRound,
  BriefcaseBusiness,
  Compass,
  Package,
  Gift,
  Menu,
} from "lucide-react";

import { getFAQs, getFAQCategories } from "../../../services/faqService";

const CATEGORY_CONFIG = {
  "Getting Started": {
    icon: UserRound,
    color: "green",
    description: "Learn the basics and get started quickly.",
  },

  "Search & Discover": {
    icon: Search,
    color: "blue",
    description: "Find businesses, services, products and more.",
  },

  "Enquiries & Messages": {
    icon: MessageSquare,
    color: "purple",
    description: "Send enquiries and communicate with businesses.",
  },

  "Reviews & Favourites": {
    icon: Star,
    color: "orange",
    description: "Write reviews and manage your favourites.",
  },

  "Account & Settings": {
    icon: ShieldCheck,
    color: "teal",
    description: "Manage your profile, settings and security.",
  },

  Notifications: {
    icon: Bell,
    color: "red",
    description: "Manage your notification preferences.",
  },
};

const FALLBACK_CATEGORIES = [
  "Getting Started",
  "Search & Discover",
  "Enquiries & Messages",
  "Reviews & Favourites",
  "Account & Settings",
  "Notifications",
];

const FALLBACK_POPULAR = [
  "How do I send an enquiry to a business?",
  "How do I write a review?",
  "How do I add a business to favourites?",
  "How do I manage my notifications?",
  "How do I report an issue?",
];

export default function FAQsPage() {
  const [faqs, setFaqs] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  const [selectedCategory, setSelectedCategory] = useState("Getting Started");

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [openId, setOpenId] = useState(null);
  const [openCategory, setOpenCategory] = useState(null);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [helpful, setHelpful] = useState(null);

  /*
   * LOAD FAQS
   */
  const loadFAQs = async (category = "", searchText = "") => {
    try {
      setError("");

      if (searchText) {
        setSearching(true);
      } else {
        setLoading(true);
      }

      const result = await getFAQs(category, searchText);

      const data = Array.isArray(result?.data) ? result.data : [];

      setFaqs(data);

      if (data.length > 0 && !openId) {
        setOpenId(data[0]._id);
      }
    } catch (err) {
      console.error("FAQ API ERROR:", err);

      setError(err?.message || "Unable to load FAQs. Please try again.");
    } finally {
      setLoading(false);
      setSearching(false);
    }
  };

  /*
   * LOAD CATEGORIES
   */
  const loadCategories = async () => {
    try {
      const result = await getFAQCategories();

      if (Array.isArray(result?.data) && result.data.length > 0) {
        setCategories(result.data);
      }
    } catch (err) {
      console.warn("Could not load categories. Using default categories.");
    }
  };

  /*
   * INITIAL LOAD
   */
  useEffect(() => {
    loadFAQs("");
    loadCategories();
  }, []);

  /*
   * SEARCH WITH SMALL DELAY
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      loadFAQs(
        selectedCategory === "All" ? "" : selectedCategory,
        search.trim(),
      );
    }, 450);

    return () => clearTimeout(timer);
  }, [search]);

  /*
   * CATEGORY CLICK
   */
  const handleCategoryClick = async (category) => {
    setSelectedCategory(category);
    setOpenId(null);
    setOpenCategory(null);

    await loadFAQs(category === "All" ? "" : category, search.trim());
  };

  /*
   * ALL FAQ GROUPS
   */
  const groupedFAQs = useMemo(() => {
    const groups = {};

    categories.forEach((category) => {
      groups[category] = [];
    });

    faqs.forEach((faq) => {
      if (!groups[faq.category]) {
        groups[faq.category] = [];
      }

      groups[faq.category].push(faq);
    });

    return groups;
  }, [faqs, categories]);

  /*
   * CATEGORY COUNTS
   */
  const categoryCount = (category) => {
    return faqs.filter((faq) => faq.category === category).length;
  };

  /*
   * TOGGLE FAQ
   */
  const toggleFAQ = (id) => {
    setOpenId((current) => (current === id ? null : id));
  };

  /*
   * TOGGLE CATEGORY
   */
  const toggleCategory = (category) => {
    setOpenCategory((current) => (current === category ? null : category));
  };

  /*
   * CATEGORY ICON
   */
  const CategoryIcon = ({ category }) => {
    const config =
      CATEGORY_CONFIG[category] || CATEGORY_CONFIG["Getting Started"];

    const Icon = config.icon;

    return <Icon size={22} strokeWidth={2} />;
  };

  /*
   * LOADING
   */
  if (loading) {
    return (
      <>
        <style>{styles}</style>

        <div className="faq-page">
          <Sidebar mobile={mobileMenu} />

          <main className="faq-main">
            <Header />

            <div className="faq-loading">
              <Loader2 size={36} className="spin" />
              <h2>Loading FAQs...</h2>
              <p>
                Please wait while we fetch the latest frequently asked
                questions.
              </p>
            </div>
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>

      <div className="faq-page">
        {/* MOBILE MENU */}
        {mobileMenu && (
          <div
            className="mobile-overlay"
            onClick={() => setMobileMenu(false)}
          />
        )}

        <Sidebar mobile={mobileMenu} closeMobile={() => setMobileMenu(false)} />

        <main className="faq-main">
          {/* HEADER */}
          <header className="top-header">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>

            <div className="header-search">
              <Search size={19} />

              <input placeholder="Search businesses, services, products..." />
            </div>

            <button className="location-button">
              <MapPin size={19} />

              <span>Pune</span>

              <ChevronDown size={16} />
            </button>

            <div className="header-actions">
              <button className="header-icon">
                <Heart size={21} />
              </button>

              <button className="header-icon notification-button">
                <MessageSquare size={21} />
                <span className="notification-count">3</span>
              </button>

              <button className="header-icon notification-button">
                <Bell size={21} />
                <span className="notification-count">2</span>
              </button>

              <div className="user-mini">
                <div className="avatar">R</div>

                <div className="user-mini-text">
                  <strong>Rahul Sharma</strong>
                </div>

                <ChevronDown size={15} />
              </div>
            </div>
          </header>

          {/* CONTENT */}
          <div className="faq-content">
            {/* TITLE */}
            <section className="page-heading">
              <h1>FAQs</h1>

              <p>
                Find quick answers to common questions about BizConnect India.
              </p>
            </section>

            {/* HERO SEARCH */}
            <section className="faq-hero">
              <div className="hero-question-icon">
                <CircleHelp size={34} />
              </div>

              <div className="hero-content">
                <h2>Have a question?</h2>

                <p>Search our FAQs to find quick answers.</p>
              </div>

              <div className="faq-search">
                <Search size={19} />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search FAQs..."
                />

                {searching && <Loader2 size={18} className="spin" />}

                {search && !searching && (
                  <button
                    className="clear-search"
                    onClick={() => setSearch("")}
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
            </section>

            {/* ERROR */}
            {error && (
              <div className="api-error">
                <div>
                  <strong>Unable to load FAQs</strong>

                  <p>{error}</p>
                </div>

                <button
                  onClick={() =>
                    loadFAQs(
                      selectedCategory === "All" ? "" : selectedCategory,
                      search,
                    )
                  }
                >
                  Retry
                </button>
              </div>
            )}

            {/* CATEGORY TITLE */}
            <section className="category-heading">
              <h2>Browse by Category</h2>

              <button onClick={() => handleCategoryClick("All")}>
                View all categories
                <ChevronRight size={18} />
              </button>
            </section>

            {/* CATEGORY CARDS */}
            <section className="category-grid">
              {categories.map((category) => {
                const config =
                  CATEGORY_CONFIG[category] ||
                  CATEGORY_CONFIG["Getting Started"];

                const Icon = config.icon;

                const active = selectedCategory === category;

                return (
                  <button
                    key={category}
                    className={`category-card ${
                      active ? "category-card-active" : ""
                    }`}
                    onClick={() => handleCategoryClick(category)}
                  >
                    <div className={`category-icon ${config.color}`}>
                      <Icon size={27} strokeWidth={2} />
                    </div>

                    <h3>{category}</h3>

                    <p>
                      {categoryCount(category)}{" "}
                      {categoryCount(category) === 1 ? "Question" : "Questions"}
                    </p>
                  </button>
                );
              })}
            </section>

            {/* MAIN FAQ AREA */}
            <section className="faq-layout">
              <div className="faq-left">
                {/* SELECTED CATEGORY */}
                {selectedCategory !== "All" && (
                  <div className="faq-section-card">
                    <div className="faq-section-header">
                      <div className="faq-section-title">
                        <div
                          className={`small-category-icon ${
                            (
                              CATEGORY_CONFIG[selectedCategory] ||
                              CATEGORY_CONFIG["Getting Started"]
                            ).color
                          }`}
                        >
                          <CategoryIcon category={selectedCategory} />
                        </div>

                        <h2>{selectedCategory}</h2>
                      </div>

                      <span>
                        {faqs.length}{" "}
                        {faqs.length === 1 ? "Question" : "Questions"}
                      </span>
                    </div>

                    <div className="faq-list">
                      {faqs.length === 0 ? (
                        <EmptyFAQ search={search} />
                      ) : (
                        faqs.map((faq, index) => {
                          const id = faq._id || faq.id || `${index}`;

                          const open = openId === id;

                          return (
                            <FAQItem
                              key={id}
                              faq={faq}
                              index={index}
                              open={open}
                              onClick={() => toggleFAQ(id)}
                            />
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* ALL CATEGORIES */}
                {selectedCategory === "All" && (
                  <div className="all-category-list">
                    {categories.map((category) => {
                      const categoryFAQs = groupedFAQs[category] || [];

                      return (
                        <div key={category} className="collapsed-category">
                          <button
                            className="collapsed-category-button"
                            onClick={() => toggleCategory(category)}
                          >
                            <div className="collapsed-left">
                              <div
                                className={`small-category-icon ${
                                  (
                                    CATEGORY_CONFIG[category] ||
                                    CATEGORY_CONFIG["Getting Started"]
                                  ).color
                                }`}
                              >
                                <CategoryIcon category={category} />
                              </div>

                              <strong>{category}</strong>
                            </div>

                            <div className="collapsed-right">
                              <span>{categoryFAQs.length} Questions</span>

                              <ChevronDown
                                size={18}
                                className={
                                  openCategory === category ? "rotate" : ""
                                }
                              />
                            </div>
                          </button>

                          {openCategory === category && (
                            <div className="expanded-category">
                              {categoryFAQs.length === 0 ? (
                                <EmptyFAQ />
                              ) : (
                                categoryFAQs.map((faq, index) => {
                                  const id =
                                    faq._id || faq.id || `${category}-${index}`;

                                  return (
                                    <FAQItem
                                      key={id}
                                      faq={faq}
                                      index={index}
                                      open={openId === id}
                                      onClick={() => toggleFAQ(id)}
                                    />
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* RIGHT SIDE */}
              <aside className="faq-right">
                {/* SUPPORT */}
                <div className="support-card">
                  <h2>Still need help?</h2>

                  <p>We're here for you!</p>

                  <div className="support-divider" />

                  <SupportItem
                    icon={<MessageCircle size={22} />}
                    title="Chat with us"
                    text="Start a live chat with our support team."
                    color="green"
                    badge="Available"
                  />

                  <SupportItem
                    icon={<Mail size={22} />}
                    title="Email Support"
                    text="Drop us an email and we'll get back to you."
                    color="blue"
                    link="support@bizconnectindia.in"
                  />

                  <SupportItem
                    icon={<Phone size={22} />}
                    title="Call Support"
                    text="Mon - Sat: 9:00 AM - 6:00 PM"
                    color="orange"
                    link="+91 98765 43210"
                  />
                </div>

                {/* POPULAR QUESTIONS */}
                <div className="popular-card">
                  <h2>Popular Questions</h2>

                  {FALLBACK_POPULAR.map((question, index) => (
                    <button
                      key={index}
                      className="popular-question"
                      onClick={() => setSearch(question)}
                    >
                      <FileText size={16} />

                      <span>{question}</span>
                    </button>
                  ))}

                  <button
                    className="view-all-button"
                    onClick={() => handleCategoryClick("All")}
                  >
                    View all FAQs
                    <ChevronRight size={17} />
                  </button>
                </div>
              </aside>
            </section>

            {/* BOTTOM CTA */}
            <section className="bottom-help">
              <div className="bottom-illustration">
                <div className="woman-circle">
                  <UserRound size={38} />
                </div>

                <div className="question-bubble">?</div>
              </div>

              <div className="bottom-text">
                <h2>Didn’t find what you were looking for?</h2>

                <p>Our support team is happy to help you.</p>
              </div>

              <div className="bottom-contact">
                <button className="contact-button">
                  Contact Support
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="bottom-divider" />

              <div className="feedback">
                <h3>Was this page helpful?</h3>

                <p>Your feedback helps us improve.</p>

                <div className="feedback-buttons">
                  <button
                    className={`yes-button ${
                      helpful === "yes" ? "selected" : ""
                    }`}
                    onClick={() => setHelpful("yes")}
                  >
                    <ThumbsUp size={17} />
                    Yes, it was helpful
                  </button>

                  <button
                    className={`no-button ${
                      helpful === "no" ? "selected" : ""
                    }`}
                    onClick={() => setHelpful("no")}
                  >
                    <ThumbsDown size={17} />
                    No, not really
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}

/* =====================================================
   SIDEBAR
===================================================== */

function Sidebar({ mobile, closeMobile }) {
  return (
    <aside className={`sidebar ${mobile ? "sidebar-mobile-open" : ""}`}>
      <div className="brand">
        <div className="brand-pin">
          <MapPin size={29} />
        </div>

        <div>
          <div className="brand-name">BizConnect</div>

          <div className="brand-country">INDIA</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavGroup
          title="Explore"
          items={[
            {
              icon: Compass,
              label: "Explore",
            },
            {
              icon: BriefcaseBusiness,
              label: "Businesses",
            },
            {
              icon: SlidersHorizontal,
              label: "Services",
            },
            {
              icon: Package,
              label: "Products",
            },
            {
              icon: Tag,
              label: "Deals & Offers",
            },
            {
              icon: CalendarDays,
              label: "Events",
            },
            {
              icon: FileText,
              label: "Blog",
            },
          ]}
        />

        <NavGroup
          title="MY ACCOUNT"
          items={[
            {
              icon: User,
              label: "My Profile",
            },
            {
              icon: MessageSquare,
              label: "Messages",
              badge: 3,
            },
            {
              icon: CalendarDays,
              label: "My Enquiries",
              badge: 8,
            },
            {
              icon: Star,
              label: "Reviews",
              badge: 12,
            },
            {
              icon: Heart,
              label: "Favourites",
              badge: 18,
            },
            {
              icon: Lock,
              label: "My Addresses",
            },
            {
              icon: Bell,
              label: "Notifications",
              badge: 7,
            },
          ]}
        />

        <NavGroup
          title="ACCOUNT & SETTINGS"
          items={[
            {
              icon: Settings,
              label: "Account & Settings",
            },
            {
              icon: ShieldCheck,
              label: "Privacy & Security",
            },
          ]}
        />

        <NavGroup
          title="HELP & SUPPORT"
          items={[
            {
              icon: CircleHelp,
              label: "Help Center",
            },
            {
              icon: MessageSquare,
              label: "Contact Support",
            },
            {
              icon: CircleHelp,
              label: "FAQs",
              active: true,
            },
          ]}
        />

        <div className="logout-area">
          <button className="nav-item">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}

function NavGroup({ title, items }) {
  return (
    <div className="nav-group">
      <div className="nav-title">{title}</div>

      {items.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.label}
            className={`nav-item ${item.active ? "nav-item-active" : ""}`}
          >
            <Icon size={18} />

            <span>{item.label}</span>

            {item.badge && <span className="nav-badge">{item.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* =====================================================
   HEADER
===================================================== */

function Header() {
  return null;
}

/* =====================================================
   FAQ ITEM
===================================================== */

function FAQItem({ faq, index, open, onClick }) {
  return (
    <div className={`faq-item ${open ? "faq-item-open" : ""}`}>
      <button className="faq-question" onClick={onClick}>
        <div className="question-number">{index + 1}.</div>

        <div className="question-text">{faq.question}</div>

        <ChevronDown
          size={19}
          className={`faq-chevron ${open ? "rotate" : ""}`}
        />
      </button>

      {open && <div className="faq-answer">{faq.answer}</div>}
    </div>
  );
}

/* =====================================================
   SUPPORT ITEM
===================================================== */

function SupportItem({ icon, title, text, color, badge, link }) {
  return (
    <div className="support-item">
      <div className={`support-icon ${color}`}>{icon}</div>

      <div className="support-content">
        <div className="support-title-row">
          <strong>{title}</strong>

          {badge && <span className="available-badge">{badge}</span>}
        </div>

        <p>{text}</p>

        {link && <a href="#">{link}</a>}
      </div>

      <ChevronRight size={17} className="support-arrow" />
    </div>
  );
}

/* =====================================================
   EMPTY
===================================================== */

function EmptyFAQ({ search }) {
  return (
    <div className="empty-faq">
      <CircleHelp size={34} />

      <h3>No questions found</h3>

      <p>
        {search
          ? `We couldn't find any FAQs matching "${search}".`
          : "There are no FAQs in this category yet."}
      </p>
    </div>
  );
}

/* =====================================================
   CSS
===================================================== */

const styles = `
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #ffffff;
  color: #101936;
  font-family:
    Inter,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}

button,
input {
  font-family: inherit;
}

button {
  cursor: pointer;
}

.faq-page {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
}

/* SIDEBAR */

.sidebar {
  width: 190px;
  min-width: 190px;
  min-height: 100vh;
  border-right: 1px solid #e7ebf0;
  background: #ffffff;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  z-index: 30;
}

.brand {
  height: 82px;
  border-bottom: 1px solid #edf0f4;
  display: flex;
  align-items: center;
  padding: 0 21px;
  gap: 9px;
}

.brand-pin {
  width: 34px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #08a85b;
}

.brand-name {
  font-size: 20px;
  line-height: 21px;
  font-weight: 800;
  color: #080d1b;
  letter-spacing: -0.5px;
}

.brand-country {
  color: #0aa75a;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
  margin-top: 2px;
}

.sidebar-nav {
  padding: 12px 11px 20px;
}

.nav-group {
  padding-bottom: 10px;
  margin-bottom: 7px;
  border-bottom: 1px solid #edf0f4;
}

.nav-title {
  font-size: 9px;
  font-weight: 700;
  color: #253052;
  padding: 10px 13px 7px;
  letter-spacing: 0.2px;
}

.nav-item {
  width: 100%;
  min-height: 34px;
  border: none;
  background: transparent;
  border-radius: 7px;
  color: #101b3b;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 8px 13px;
  font-size: 11px;
  font-weight: 600;
  text-align: left;
  transition: 0.15s ease;
}

.nav-item:hover {
  background: #f1faf5;
}

.nav-item-active {
  background: #05a956 !important;
  color: #ffffff !important;
}

.nav-badge {
  margin-left: auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #d9f2e4;
  color: #078b4b;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 9px;
  font-weight: 700;
}

.nav-item-active .nav-badge {
  background: rgba(255,255,255,0.2);
  color: white;
}

.logout-area {
  padding-top: 5px;
}

/* MAIN */

.faq-main {
  flex: 1;
  min-width: 0;
}

/* TOP HEADER */

.top-header {
  height: 82px;
  border-bottom: 1px solid #edf0f4;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 25px;
  background: #ffffff;
}

.header-search {
  height: 42px;
  width: 307px;
  border: 1px solid #dce2eb;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 14px;
  color: #142653;
}

.header-search input {
  border: none;
  outline: none;
  width: 100%;
  color: #142653;
  font-size: 11px;
}

.header-search input::placeholder {
  color: #172451;
}

.location-button {
  height: 42px;
  min-width: 114px;
  border: 1px solid #dce2eb;
  border-radius: 8px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  color: #142653;
  font-size: 11px;
}

.header-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 13px;
}

.header-icon {
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  color: #102052;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.notification-count {
  position: absolute;
  right: 0;
  top: 0;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 20px;
  background: #e31c2a;
  color: white;
  font-size: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}

.user-mini {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #142653;
  font-size: 10px;
  margin-left: 3px;
}

.avatar {
  width: 39px;
  height: 39px;
  border-radius: 50%;
  background: linear-gradient(
    145deg,
    #f0b27a,
    #2f5f8b
  );
  color: white;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #edf1f6;
}

/* CONTENT */

.faq-content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 26px 20px 45px;
}

.page-heading h1 {
  margin: 0;
  font-size: 26px;
  letter-spacing: -0.7px;
  color: #0c1020;
}

.page-heading p {
  margin: 8px 0 0;
  color: #162654;
  font-size: 12px;
}

/* HERO */

.faq-hero {
  margin-top: 28px;
  min-height: 96px;
  border: 1px solid #dceee5;
  border-radius: 9px;
  background:
    radial-gradient(
      circle at 7% 50%,
      rgba(18, 176, 99, 0.08),
      transparent 20%
    ),
    #f3faf7;
  display: flex;
  align-items: center;
  padding: 16px 20px;
  gap: 18px;
}

.hero-question-icon {
  width: 64px;
  height: 64px;
  min-width: 64px;
  border-radius: 50%;
  background: #dff3e8;
  color: #08a357;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-content {
  min-width: 250px;
}

.hero-content h2 {
  margin: 0;
  font-size: 20px;
  color: #10182d;
}

.hero-content p {
  margin: 7px 0 0;
  color: #172653;
  font-size: 11px;
}

.faq-search {
  margin-left: auto;
  width: 370px;
  height: 44px;
  background: white;
  border: 1px solid #dfe4eb;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 14px;
  color: #182854;
  box-shadow: 0 2px 8px rgba(16, 25, 54, 0.04);
}

.faq-search input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 11px;
  color: #132452;
}

.clear-search {
  border: none;
  background: transparent;
  color: #68718a;
  display: flex;
}

/* CATEGORY */

.category-heading {
  margin-top: 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.category-heading h2 {
  margin: 0;
  font-size: 16px;
  color: #10182d;
}

.category-heading button {
  border: none;
  background: transparent;
  color: #009b51;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
}

.category-grid {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 18px;
}

.category-card {
  min-height: 154px;
  border: 1px solid #e2e7ee;
  background: #ffffff;
  border-radius: 9px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 16px 15px;
  text-align: left;
  transition: 0.15s ease;
}

.category-card:hover,
.category-card-active {
  border-color: #a8dec2;
  box-shadow: 0 4px 16px rgba(20, 70, 50, 0.06);
}

.category-icon {
  width: 49px;
  height: 49px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.category-icon.green,
.small-category-icon.green {
  color: #079d50;
  background: #e7f6ed;
}

.category-icon.blue,
.small-category-icon.blue {
  color: #076cff;
  background: #e8f1ff;
}

.category-icon.purple,
.small-category-icon.purple {
  color: #7c18ee;
  background: #f1e8ff;
}

.category-icon.orange,
.small-category-icon.orange {
  color: #f59a00;
  background: #fff2dc;
}

.category-icon.teal,
.small-category-icon.teal {
  color: #009b9d;
  background: #e3f5f3;
}

.category-icon.red,
.small-category-icon.red {
  color: #f52b45;
  background: #ffe8ec;
}

.category-card h3 {
  margin: 0;
  font-size: 11px;
  line-height: 15px;
  color: #111a35;
}

.category-card p {
  margin: 11px 0 0;
  color: #59617a;
  font-size: 10px;
}

/* LAYOUT */

.faq-layout {
  margin-top: 36px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 255px;
  gap: 22px;
}

.faq-left {
  min-width: 0;
}

.faq-section-card {
  border: 1px solid #e1e6ed;
  border-radius: 9px;
  overflow: hidden;
  background: white;
}

.faq-section-header {
  height: 64px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.faq-section-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.small-category-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.faq-section-title h2 {
  font-size: 13px;
  color: #049a4e;
  margin: 0;
}

.faq-section-header > span {
  color: #65708a;
  font-size: 10px;
}

/* FAQ */

.faq-list {
  padding: 0 10px 10px;
}

.faq-item {
  border: 1px solid #e3e7ed;
  border-radius: 8px;
  margin-bottom: 7px;
  overflow: hidden;
  background: white;
}

.faq-item:last-child {
  margin-bottom: 0;
}

.faq-question {
  width: 100%;
  min-height: 49px;
  border: none;
  background: white;
  display: flex;
  align-items: center;
  padding: 0 14px;
  text-align: left;
  color: #101936;
}

.question-number {
  width: 25px;
  font-size: 11px;
  font-weight: 700;
}

.question-text {
  flex: 1;
  font-size: 11px;
  font-weight: 700;
  line-height: 16px;
}

.faq-chevron {
  transition: transform 0.2s ease;
  color: #17244b;
}

.rotate {
  transform: rotate(180deg);
}

.faq-answer {
  padding: 0 44px 17px;
  color: #23335b;
  font-size: 11px;
  line-height: 18px;
  max-width: 95%;
}

/* ALL CATEGORIES */

.all-category-list {
  border: 1px solid #e1e6ed;
  border-radius: 9px;
  overflow: hidden;
  background: white;
}

.collapsed-category {
  border-bottom: 1px solid #e7eaf0;
}

.collapsed-category:last-child {
  border-bottom: none;
}

.collapsed-category-button {
  width: 100%;
  min-height: 64px;
  border: none;
  background: white;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #111936;
}

.collapsed-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.collapsed-left strong {
  color: #079b50;
  font-size: 12px;
}

.collapsed-right {
  display: flex;
  align-items: center;
  gap: 17px;
  color: #69718a;
  font-size: 10px;
}

.expanded-category {
  padding: 0 10px 10px;
}

/* RIGHT */

.faq-right {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.support-card,
.popular-card {
  border: 1px solid #e1e6ed;
  border-radius: 9px;
  background: white;
  padding: 17px;
}

.support-card h2,
.popular-card h2 {
  margin: 0;
  font-size: 14px;
  color: #10182d;
}

.support-card > p {
  font-size: 10px;
  color: #22315b;
  margin: 7px 0 0;
}

.support-divider {
  height: 1px;
  background: #e8ebf0;
  margin: 15px 0 5px;
}

.support-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px 0;
  border-bottom: 1px solid #edf0f4;
}

.support-item:last-child {
  border-bottom: none;
}

.support-icon {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.support-icon.green {
  background: #e4f6ec;
  color: #049c51;
}

.support-icon.blue {
  background: #e8f1ff;
  color: #0875ff;
}

.support-icon.orange {
  background: #fff0d8;
  color: #ff9b00;
}

.support-content {
  flex: 1;
  min-width: 0;
}

.support-title-row {
  display: flex;
  align-items: center;
  gap: 7px;
}

.support-title-row strong {
  font-size: 10px;
  color: #121c38;
}

.support-content p {
  margin: 5px 0;
  color: #27345a;
  font-size: 9px;
  line-height: 14px;
}

.support-content a {
  color: #0874ed;
  font-size: 9px;
  font-weight: 600;
  text-decoration: none;
}

.available-badge {
  color: #078d4a;
  background: #e4f7eb;
  border-radius: 10px;
  padding: 3px 7px;
  font-size: 8px;
  font-weight: 700;
}

.support-arrow {
  color: #15234c;
  margin-top: 12px;
}

/* POPULAR */

.popular-card {
  padding-bottom: 14px;
}

.popular-question {
  width: 100%;
  border: none;
  background: white;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  text-align: left;
  color: #17244a;
  font-size: 9px;
  line-height: 14px;
  padding: 12px 0;
}

.popular-question svg {
  min-width: 15px;
  color: #35456c;
}

.view-all-button {
  border: none;
  background: transparent;
  color: #009c50;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 700;
  margin: 8px auto 0;
}

/* BOTTOM */

.bottom-help {
  margin-top: 34px;
  min-height: 145px;
  border: 1px solid #dcefe5;
  background: #f2faf6;
  border-radius: 9px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.bottom-illustration {
  width: 105px;
  position: relative;
  display: flex;
  justify-content: center;
}

.woman-circle {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #d9f0e3;
  color: #0a9f55;
  display: flex;
  align-items: center;
  justify-content: center;
}

.question-bubble {
  position: absolute;
  right: 5px;
  top: -2px;
  width: 31px;
  height: 31px;
  border-radius: 50%;
  background: #94d9b4;
  color: white;
  font-size: 19px;
  font-weight: 800;
  display: flex;
  justify-content: center;
  align-items: center;
}

.bottom-text {
  flex: 1;
}

.bottom-text h2 {
  margin: 0;
  font-size: 14px;
  color: #10182f;
}

.bottom-text p {
  margin: 8px 0 0;
  font-size: 10px;
  color: #27355d;
}

.contact-button {
  border: none;
  background: #069f53;
  color: white;
  height: 37px;
  padding: 0 16px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

.bottom-divider {
  width: 1px;
  height: 80px;
  background: #d5e8dd;
}

.feedback {
  min-width: 280px;
}

.feedback h3 {
  margin: 0;
  font-size: 12px;
  color: #111a35;
}

.feedback p {
  font-size: 9px;
  color: #27355d;
  margin: 8px 0 13px;
}

.feedback-buttons {
  display: flex;
  gap: 10px;
}

.yes-button,
.no-button {
  min-height: 35px;
  padding: 0 12px;
  border-radius: 6px;
  background: white;
  font-size: 9px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}

.yes-button {
  color: #069f53;
  border: 1px solid #0aa85a;
}

.no-button {
  color: #ee3147;
  border: 1px solid #ef4052;
}

.yes-button.selected {
  background: #dff5e8;
}

.no-button.selected {
  background: #ffe7ea;
}

/* LOADING */

.faq-loading {
  min-height: 600px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #15234c;
}

.faq-loading h2 {
  margin: 15px 0 5px;
  font-size: 18px;
}

.faq-loading p {
  margin: 0;
  color: #68718a;
  font-size: 12px;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

/* ERROR */

.api-error {
  margin-top: 20px;
  border: 1px solid #ffd1d7;
  background: #fff5f6;
  border-radius: 8px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.api-error strong {
  color: #bd182d;
  font-size: 12px;
}

.api-error p {
  margin: 4px 0 0;
  font-size: 10px;
  color: #7b3340;
}

.api-error button {
  border: none;
  background: #e82c42;
  color: white;
  padding: 8px 14px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
}

/* EMPTY */

.empty-faq {
  min-height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  text-align: center;
  color: #69728a;
  padding: 30px;
}

.empty-faq svg {
  color: #0aa45a;
}

.empty-faq h3 {
  margin: 12px 0 5px;
  color: #17203b;
  font-size: 14px;
}

.empty-faq p {
  margin: 0;
  font-size: 10px;
}

/* MOBILE */

.mobile-menu-button {
  display: none;
  width: 36px;
  height: 36px;
  border: 1px solid #dce2eb;
  background: white;
  border-radius: 7px;
  align-items: center;
  justify-content: center;
}

.mobile-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.25);
  z-index: 25;
}

/* RESPONSIVE */

@media (max-width: 1100px) {

  .category-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .faq-layout {
    grid-template-columns: 1fr;
  }

  .faq-right {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .bottom-help {
    flex-wrap: wrap;
  }

  .bottom-divider {
    display: none;
  }

}

@media (max-width: 800px) {

  .sidebar {
    position: fixed;
    left: -210px;
    transition: left 0.2s ease;
  }

  .sidebar-mobile-open {
    left: 0;
  }

  .mobile-menu-button {
    display: flex;
  }

  .top-header {
    padding: 0 14px;
  }

  .header-search {
    flex: 1;
    width: auto;
  }

  .location-button {
    display: none;
  }

  .user-mini-text,
  .user-mini > svg {
    display: none;
  }

  .faq-content {
    padding: 20px 14px 40px;
  }

  .faq-hero {
    flex-wrap: wrap;
  }

  .faq-search {
    width: 100%;
    margin-left: 0;
  }

}

@media (max-width: 600px) {

  .header-icon {
    display: none;
  }

  .header-actions {
    gap: 5px;
  }

  .category-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .faq-right {
    grid-template-columns: 1fr;
  }

  .bottom-help {
    flex-direction: column;
    align-items: flex-start;
  }

  .feedback {
    min-width: 0;
    width: 100%;
  }

  .bottom-illustration {
    align-self: center;
  }

}
`;
