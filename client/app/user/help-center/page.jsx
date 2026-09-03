"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  ChevronDown,
  Heart,
  MessageSquare,
  Bell,
  UserRound,
  Settings,
  ShieldCheck,
  Star,
  CalendarDays,
  FileText,
  Tag,
  BriefcaseBusiness,
  CircleHelp,
  Headphones,
  Globe,
  LogOut,
  ArrowRight,
  ChevronRight,
  BookOpen,
  MessageCircle,
  Mail,
  Phone,
  ThumbsUp,
  ThumbsDown,
  X,
  Loader2,
} from "lucide-react";
import {
  getHelpCenter,
  searchHelpArticles,
  submitHelpFeedback,
} from "../../../services/helpService";
import "./help.css";

const API_CATEGORIES = [
  {
    key: "getting-started",
    title: "Getting Started",
    desc: "New to BizConnect? Learn the basics and get started quickly.",
    count: 10,
    icon: UserRound,
    color: "green",
  },
  {
    key: "search-discover",
    title: "Search & Discover",
    desc: "Find businesses, services, products and more.",
    count: 12,
    icon: Search,
    color: "blue",
  },
  {
    key: "enquiries-messages",
    title: "Enquiries & Messages",
    desc: "Send enquiries, chat with businesses and manage replies.",
    count: 11,
    icon: MessageSquare,
    color: "purple",
  },
  {
    key: "reviews-favourites",
    title: "Reviews & Favourites",
    desc: "Write reviews, manage favourites and ratings.",
    count: 8,
    icon: Star,
    color: "orange",
  },
  {
    key: "account-settings",
    title: "Account & Settings",
    desc: "Manage your profile, settings, privacy and security.",
    count: 14,
    icon: ShieldCheck,
    color: "teal",
  },
  {
    key: "notifications",
    title: "Notifications",
    desc: "Manage your notification preferences.",
    count: 6,
    icon: Bell,
    color: "red",
  },
];

const FALLBACK_ARTICLES = [
  {
    _id: "1",
    title: "How to create an account on BizConnect India?",
    description: "Step-by-step guide to sign up and create your account.",
    category: "Getting Started",
    readTime: 2,
  },
  {
    _id: "2",
    title: "How to search for businesses and services?",
    description: "Learn different ways to find what you need on BizConnect.",
    category: "Search & Discover",
    readTime: 3,
  },
  {
    _id: "3",
    title: "How to send an enquiry to a business?",
    description: "Send enquiries and get quick responses from businesses.",
    category: "Enquiries & Messages",
    readTime: 2,
  },
  {
    _id: "4",
    title: "How to write a review?",
    description: "Share your experience and help others make better choices.",
    category: "Reviews & Favourites",
    readTime: 2,
  },
  {
    _id: "5",
    title: "How to update your profile information?",
    description: "Keep your profile information up to date and secure.",
    category: "Account & Settings",
    readTime: 3,
  },
];

const FALLBACK_LINKS = [
  "Getting Started Guide",
  "How It Works",
  "BizConnect Policies",
  "Community Guidelines",
  "Safety & Privacy",
  "Report a Problem",
];

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("businessToken")
  );
}

export default function HelpCenterPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [categories, setCategories] = useState(API_CATEGORIES);
  const [articles, setArticles] = useState(FALLBACK_ARTICLES);
  const [quickLinks, setQuickLinks] = useState(FALLBACK_LINKS);
  const [feedback, setFeedback] = useState(null);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const result = await getHelpCenter();
        if (!alive) return;
        if (result?.data?.categories?.length)
          setCategories(result.data.categories);
        if (result?.data?.articles?.length) setArticles(result.data.articles);
        if (result?.data?.quickLinks?.length)
          setQuickLinks(result.data.quickLinks);
      } catch (error) {
        console.warn("Help Center API fallback:", error.message);
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, []);

  const visibleArticles = useMemo(() => {
    return articles.slice(0, 5);
  }, [articles]);

  async function handleSearch(e) {
    e?.preventDefault();
    const value = query.trim();

    if (!value) {
      setArticles(FALLBACK_ARTICLES);
      return;
    }

    setSearching(true);
    try {
      const result = await searchHelpArticles(value);
      setArticles(result?.data?.articles || []);
    } catch (error) {
      console.error(error);
    } finally {
      setSearching(false);
    }
  }

  async function handleFeedback(value) {
    setFeedback(value);
    try {
      await submitHelpFeedback({
        helpful: value === "yes",
        page: "help-center",
      });
      setFeedbackSent(true);
    } catch (error) {
      console.warn("Feedback could not be saved:", error.message);
      setFeedbackSent(true);
    }
  }

  function openArticle(article) {
    if (article?._id) router.push(`/user/help/${article._id}`);
  }

  return (
    <div className="help-page">
      <aside className="help-sidebar">
        <div className="help-brand">
          <div className="brand-pin">
            <MapPin size={30} fill="currentColor" />
          </div>
          <div>
            <div className="brand-name">BizConnect</div>
            <div className="brand-india">INDIA</div>
          </div>
        </div>

        <nav className="side-nav">
          <SideItem
            icon={<Search />}
            label="Explore"
            onClick={() => router.push("/")}
          />
          <SideItem
            icon={<BriefcaseBusiness />}
            label="Businesses"
            onClick={() => router.push("/businesses")}
          />
          <SideItem icon={<Tag />} label="Services" />
          <SideItem icon={<BriefcaseBusiness />} label="Products" />
          <SideItem icon={<Tag />} label="Deals & Offers" />
          <SideItem icon={<CalendarDays />} label="Events" />
          <SideItem icon={<FileText />} label="Blog" />
        </nav>

        <div className="side-section">
          <div className="side-title">MY ACCOUNT</div>
          <SideItem icon={<UserRound />} label="My Profile" />
          <SideItem icon={<MessageSquare />} label="Messages" badge="3" />
          <SideItem icon={<FileText />} label="My Enquiries" badge="8" />
          <SideItem icon={<Star />} label="Reviews" badge="12" />
          <SideItem icon={<Heart />} label="Favourites" badge="18" />
          <SideItem icon={<MapPin />} label="My Addresses" />
          <SideItem icon={<Bell />} label="Notifications" badge="7" />
        </div>

        <div className="side-section">
          <div className="side-title">ACCOUNT & SETTINGS</div>
          <SideItem
            icon={<Settings />}
            label="Account & Settings"
            onClick={() => router.push("/user/settings")}
          />
          <SideItem icon={<ShieldCheck />} label="Privacy & Security" />
        </div>

        <div className="side-section">
          <div className="side-title">HELP & SUPPORT</div>
          <SideItem icon={<CircleHelp />} label="Help Center" active />
          <SideItem icon={<MessageCircle />} label="Contact Support" />
          <SideItem icon={<CircleHelp />} label="FAQs" />
        </div>

        <button className="logout-item" onClick={() => router.push("/login")}>
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="help-main">
        <header className="help-header">
          <div className="header-search">
            <Search size={19} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch(e)}
              placeholder="Search businesses, services, products..."
            />
          </div>

          <button className="location-pill">
            <MapPin size={18} />
            <span>Pune</span>
            <ChevronDown size={15} />
          </button>

          <div className="header-actions">
            <button aria-label="Favourites">
              <Heart />
            </button>
            <button aria-label="Messages" className="notification-icon">
              <MessageSquare />
              <span>3</span>
            </button>
            <button aria-label="Notifications" className="notification-icon">
              <Bell />
              <span>7</span>
            </button>

            <div
              className="profile-mini"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <div className="avatar">R</div>
              <strong>Rahul Sharma</strong>
              <ChevronDown size={15} />
              {profileOpen && (
                <div className="profile-menu">
                  <button onClick={() => router.push("/user/settings")}>
                    Account Settings
                  </button>
                  <button onClick={() => router.push("/user/settings")}>
                    Profile
                  </button>
                  <button onClick={() => router.push("/login")}>Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section className="help-content">
          <div className="page-heading">
            <h1>Help Center</h1>
            <p>
              Find answers, learn how to use BizConnect India and get the
              support you need.
            </p>
          </div>

          <section className="hero-help">
            <div className="hero-help-copy">
              <h2>How can we help you?</h2>
              <p>Search for help articles and guides.</p>
              <form onSubmit={handleSearch} className="help-search">
                <Search size={19} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for help articles..."
                />
                <button type="submit" disabled={searching}>
                  {searching ? (
                    <Loader2 className="spin" size={19} />
                  ) : (
                    <Search size={19} />
                  )}
                </button>
              </form>
            </div>
            <div className="help-illustration" aria-hidden="true">
              <div className="cloud cloud-1" />
              <div className="cloud cloud-2" />
              <div className="big-question">?</div>
              <div className="small-bubble bubble-yellow">▬</div>
              <div className="small-bubble bubble-green">•••</div>
              <div className="person-head" />
              <div className="person-body" />
              <div className="laptop" />
              <div className="plant">
                <span />
                <span />
                <span />
              </div>
            </div>
          </section>

          <section className="section-block">
            <div className="section-title-row">
              <h2>Browse by Category</h2>
              <button>
                View all categories <ArrowRight size={17} />
              </button>
            </div>

            <div className="category-grid">
              {categories.slice(0, 6).map((cat, index) => {
                const fallback = API_CATEGORIES[index] || API_CATEGORIES[0];
                const Icon = fallback.icon;
                const color = fallback.color;
                return (
                  <button
                    key={cat.key || cat._id || index}
                    className="category-card"
                    onClick={() => setQuery(cat.title)}
                  >
                    <div className={`category-icon ${color}`}>
                      <Icon size={26} />
                    </div>
                    <div className="category-text">
                      <h3>{cat.title}</h3>
                      <p>{cat.desc || cat.description}</p>
                      <span>{cat.count || cat.articleCount || 0} articles</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="lower-grid">
            <section className="articles-panel panel">
              <div className="panel-heading">
                <h2>Popular Articles</h2>
                <button onClick={() => router.push("/user/help/articles")}>
                  View all articles <ArrowRight size={17} />
                </button>
              </div>

              <div className="article-list">
                {loading ? (
                  <div className="center-loading">
                    <Loader2 className="spin" /> Loading articles...
                  </div>
                ) : visibleArticles.length ? (
                  visibleArticles.map((article) => (
                    <button
                      className="article-row"
                      key={article._id}
                      onClick={() => openArticle(article)}
                    >
                      <div className="article-icon">
                        <FileText size={22} />
                      </div>
                      <div className="article-copy">
                        <h3>{article.title}</h3>
                        <p>{article.description}</p>
                        <div className="article-meta">
                          <span>{article.category}</span>
                          <b>•</b>
                          <span>{article.readTime || 2} min read</span>
                        </div>
                      </div>
                      <ChevronRight size={18} />
                    </button>
                  ))
                ) : (
                  <div className="empty-results">
                    <Search size={28} />
                    <strong>No articles found</strong>
                    <span>Try another search.</span>
                  </div>
                )}
              </div>

              <button
                className="view-all-button"
                onClick={() => router.push("/user/help/articles")}
              >
                View all articles <ArrowRight size={17} />
              </button>
            </section>

            <div className="right-column">
              <section className="panel quick-panel">
                <h2>Quick Links</h2>
                {quickLinks.slice(0, 6).map((link, index) => (
                  <button key={index} className="quick-link">
                    <span>
                      <BookOpen size={15} /> {link.title || link}
                    </span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </section>

              <section className="panel support-panel">
                <h2>Still need help?</h2>
                <p>Our support team is here for you.</p>

                <div className="support-item">
                  <div className="support-icon green">
                    <MessageCircle />
                  </div>
                  <div>
                    <strong>Chat with us</strong>
                    <span>Start a live chat with our support team.</span>
                  </div>
                  <em>Available</em>
                </div>

                <div className="support-item">
                  <div className="support-icon blue">
                    <Mail />
                  </div>
                  <div>
                    <strong>Email Support</strong>
                    <span>Drop us an email and we'll get back to you.</span>
                    <b>support@bizconnectindia.in</b>
                  </div>
                </div>

                <div className="support-item">
                  <div className="support-icon orange">
                    <Phone />
                  </div>
                  <div>
                    <strong>Call Support</strong>
                    <span>Mon - Sat: 9:00 AM - 6:00 PM</span>
                    <b>+91 98765 43210</b>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <section className="feedback-panel">
            <div className="feedback-icon">
              <MessageCircle />
            </div>
            <div>
              <h3>Was this page helpful?</h3>
              <p>Your feedback helps us improve our Help Center.</p>
            </div>
            <div className="feedback-actions">
              <button
                className={feedback === "yes" ? "selected yes" : ""}
                onClick={() => handleFeedback("yes")}
              >
                <ThumbsUp size={17} /> Yes, it was helpful
              </button>
              <button
                className={feedback === "no" ? "selected no" : ""}
                onClick={() => handleFeedback("no")}
              >
                <ThumbsDown size={17} /> No, not really
              </button>
            </div>
            {feedbackSent && (
              <span className="feedback-saved">Thanks for your feedback!</span>
            )}
          </section>
        </section>
      </main>
    </div>
  );
}

function SideItem({ icon, label, badge, active, onClick }) {
  return (
    <button className={`side-item ${active ? "active" : ""}`} onClick={onClick}>
      {icon}
      <span>{label}</span>
      {badge && <small>{badge}</small>}
    </button>
  );
}
