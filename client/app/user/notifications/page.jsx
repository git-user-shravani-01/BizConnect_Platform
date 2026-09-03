"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Bell,
  Search,
  MapPin,
  Heart,
  MessageSquare,
  ChevronDown,
  CheckCircle2,
  Settings,
  Tag,
  Star,
  Megaphone,
  Mail,
  BriefcaseBusiness,
  Trash2,
  User,
  LogOut,
  HelpCircle,
  Shield,
  CircleHelp,
  Menu,
  X,
} from "lucide-react";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  clearAllNotifications,
} from "@/services/notificationService";

import "./Notifications.css";

/* =====================================================
   SIDEBAR DATA
===================================================== */

const navMain = [
  {
    label: "My Profile",
    href: "/user/profile",
    icon: User,
  },
  {
    label: "Messages",
    href: "/user/messages",
    icon: MessageSquare,
  },
  {
    label: "My Enquiries",
    href: "/user/enquiries",
    icon: BriefcaseBusiness,
  },
  {
    label: "Reviews",
    href: "/user/reviews",
    icon: Star,
  },
];

const navAccount = [
  {
    label: "Favourites",
    href: "/user/favorites",
    icon: Heart,
  },
  {
    label: "My Addresses",
    href: "/user/addresses",
    icon: MapPin,
  },
  {
    label: "Notifications",
    href: "/user/notifications",
    icon: Bell,
  },
];

const filters = [
  ["all", "All"],
  ["unread", "Unread"],
  ["message", "Messages"],
  ["offer", "Offers"],
  ["update", "Updates"],
  ["enquiry", "Enquiries"],
];

/* =====================================================
   ICON BY NOTIFICATION TYPE
===================================================== */

const iconFor = (type) => {
  switch (type) {
    case "message":
      return MessageSquare;
    case "offer":
      return Tag;
    case "update":
      return Megaphone;
    case "enquiry":
      return Mail;
    case "review":
      return Star;
    case "favorite":
      return Heart;
    case "system":
      return Bell;
    default:
      return Bell;
  }
};

/* =====================================================
   COLOR CLASS
===================================================== */

const classFor = (type) => {
  switch (type) {
    case "message":
      return "message";
    case "offer":
      return "offer";
    case "update":
      return "update";
    case "enquiry":
      return "enquiry";
    case "review":
      return "review";
    case "favorite":
      return "favorite";
    case "system":
      return "system";
    default:
      return "system";
  }
};

/* =====================================================
   DATE GROUP
===================================================== */

const dateGroup = (date) => {
  const d = new Date(date);
  const now = new Date();

  if (d.toDateString() === now.toDateString()) {
    return "Today";
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (d.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return d.toLocaleDateString([], {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

/* =====================================================
   TIME FORMAT
===================================================== */

const formatTime = (date) => {
  const d = new Date(date);

  return d.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
};

/* =====================================================
   SIDEBAR ITEM
===================================================== */

function SidebarItem({ label, href, Icon, count = 0, closeSidebar }) {
  const pathname = usePathname();

  const isActive =
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      className={`side-item ${isActive ? "active" : ""}`}
      onClick={closeSidebar}
    >
      <Icon size={18} strokeWidth={1.8} />

      <span>{label}</span>

      {count > 0 && <b>{count}</b>}
    </Link>
  );
}

/* =====================================================
   SIDEBAR
===================================================== */

function Sidebar({ stats }) {
  const [open, setOpen] = useState(false);

  const closeSidebar = () => {
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        className="mobile-menu"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-pin">
            <MapPin size={27} fill="currentColor" />
          </div>

          <div>
            <strong>BizConnect</strong>
            <small>INDIA</small>
          </div>

          <button
            type="button"
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="side-scroll">
          {/* MAIN */}

          <nav>
            {navMain.map((item) => (
              <SidebarItem
                key={item.href}
                label={item.label}
                href={item.href}
                Icon={item.icon}
                count={
                  item.label === "Messages"
                    ? stats?.messages || 0
                    : item.label === "My Enquiries"
                      ? stats?.enquiries || 0
                      : 0
                }
                closeSidebar={closeSidebar}
              />
            ))}
          </nav>

          {/* MY ACCOUNT */}

          <div className="side-title">MY ACCOUNT</div>

          <nav>
            {navAccount.map((item) => (
              <SidebarItem
                key={item.href}
                label={item.label}
                href={item.href}
                Icon={item.icon}
                count={item.label === "Notifications" ? stats?.unread || 0 : 0}
                closeSidebar={closeSidebar}
              />
            ))}
          </nav>

          {/* ACCOUNT SETTINGS */}

          <div className="side-title">ACCOUNT & SETTINGS</div>

          <nav>
            <SidebarItem
              label="Account & Settings"
              href="/user/settings"
              Icon={Settings}
              closeSidebar={closeSidebar}
            />

            <SidebarItem
              label="Privacy & Security"
              href="/user/privacy"
              Icon={Shield}
              closeSidebar={closeSidebar}
            />
          </nav>

          {/* HELP */}

          <div className="side-title">HELP & SUPPORT</div>

          <nav>
            <SidebarItem
              label="Help Center"
              href="/user/help"
              Icon={CircleHelp}
              closeSidebar={closeSidebar}
            />

            <SidebarItem
              label="Contact Support"
              href="/user/contact-support"
              Icon={MessageSquare}
              closeSidebar={closeSidebar}
            />

            <SidebarItem
              label="FAQs"
              href="/user/faqs"
              Icon={HelpCircle}
              closeSidebar={closeSidebar}
            />
          </nav>

          <div className="side-divider" />

          {/* LOGOUT */}

          <button
            type="button"
            className="side-item logout-item"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("userToken");
              localStorage.removeItem("businessToken");

              window.location.href = "/login";
            }}
          >
            <LogOut size={18} strokeWidth={1.8} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {open && <div className="side-overlay" onClick={closeSidebar} />}
    </>
  );
}

/* =====================================================
   NOTIFICATIONS PAGE
===================================================== */

export default function NotificationsPage() {
  const [filter, setFilter] = useState("all");

  const [notifications, setNotifications] = useState([]);

  const [stats, setStats] = useState({
    all: 0,
    unread: 0,
    messages: 0,
    offers: 0,
    updates: 0,
    enquiries: 0,
  });

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  /* ===================================================
     LOAD
  =================================================== */

  const load = async (
    selectedFilter = filter,
    selectedPage = 1,
    append = false,
  ) => {
    try {
      setLoading(true);
      setError("");

      const result = await getNotifications({
        filter: selectedFilter,
        page: selectedPage,
        limit: 20,
      });

      setNotifications((prev) =>
        append ? [...prev, ...(result?.data || [])] : result?.data || [],
      );

      setStats(
        result?.stats || {
          all: 0,
          unread: 0,
          messages: 0,
          offers: 0,
          updates: 0,
          enquiries: 0,
        },
      );

      setPage(result?.pagination?.page || selectedPage);

      setHasMore(Boolean(result?.pagination?.hasMore));
    } catch (e) {
      console.error(e);
      setError(e?.message || "Unable to load notifications");
    } finally {
      setLoading(false);
    }
  };

  /* ===================================================
     INITIAL LOAD
  =================================================== */

  useEffect(() => {
    load("all", 1, false);
  }, []);

  /* ===================================================
     CHANGE FILTER
  =================================================== */

  const changeFilter = (newFilter) => {
    setFilter(newFilter);
    setPage(1);
    load(newFilter, 1, false);
  };

  /* ===================================================
     MARK ONE READ
  =================================================== */

  const markRead = async (id) => {
    try {
      await markNotificationRead(id);

      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
      );

      setStats((s) => ({
        ...s,
        unread: Math.max((s.unread || 0) - 1, 0),
      }));
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  /* ===================================================
     MARK ALL
  =================================================== */

  const markAll = async () => {
    try {
      setBusy(true);

      await markAllNotificationsRead();

      setNotifications((prev) =>
        prev.map((n) => ({
          ...n,
          isRead: true,
        })),
      );

      setStats((s) => ({
        ...s,
        unread: 0,
        messages: 0,
        offers: 0,
        updates: 0,
        enquiries: 0,
      }));
    } catch (e) {
      console.error(e);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  /* ===================================================
     CLEAR ALL
  =================================================== */

  const clearAll = async () => {
    if (!window.confirm("Clear all notifications?")) {
      return;
    }

    try {
      setBusy(true);

      await clearAllNotifications();

      setNotifications([]);

      setStats({
        all: 0,
        unread: 0,
        messages: 0,
        offers: 0,
        updates: 0,
        enquiries: 0,
      });
    } catch (e) {
      console.error(e);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  /* ===================================================
     GROUP NOTIFICATIONS
  =================================================== */

  const grouped = useMemo(() => {
    const out = [];
    let last = "";

    for (const n of notifications) {
      const group = dateGroup(n.createdAt);

      if (group !== last) {
        out.push({
          group,
          items: [],
        });

        last = group;
      }

      out[out.length - 1].items.push(n);
    }

    return out;
  }, [notifications]);

  /* ===================================================
     UI
  =================================================== */

  return (
    <div className="notifications-shell">
      <Sidebar stats={stats} />

      <main className="page">
        {/* TOP BAR */}

        <header className="topbar">
          <div className="searchbox">
            <Search size={20} />

            <input placeholder="Search businesses, services, products..." />
          </div>

          <button type="button" className="location">
            <MapPin size={19} />
            <span>Pune</span>
            <ChevronDown size={17} />
          </button>

          <div className="top-actions">
            <Link
              href="/user/favorites"
              className="top-action-link"
              aria-label="Favorites"
            >
              <Heart size={25} />
            </Link>

            <Link
              href="/user/messages"
              className="top-action-link top-icon"
              aria-label="Messages"
            >
              <MessageSquare size={24} />

              {stats.messages > 0 && <i>{stats.messages}</i>}
            </Link>

            <Link
              href="/user/notifications"
              className="top-action-link top-icon"
              aria-label="Notifications"
            >
              <Bell size={25} />

              {stats.unread > 0 && <i>{stats.unread}</i>}
            </Link>

            <Link href="/user/profile" className="profile">
              <div className="avatar">RS</div>

              <span>Rahul Sharma</span>

              <ChevronDown size={16} />
            </Link>
          </div>
        </header>

        {/* CONTENT */}

        <section className="content">
          <div className="heading-row">
            <div>
              <h1>Notifications</h1>

              <p>Stay updated with important updates and activities.</p>
            </div>

            <div className="heading-actions">
              <button
                type="button"
                onClick={markAll}
                disabled={busy || !stats.unread}
              >
                <CheckCircle2 size={17} />
                Mark all as read
              </button>

              <Link
                href="/user/settings"
                className="notification-settings-link"
              >
                <Settings size={17} />
                Notification Settings
              </Link>
            </div>
          </div>

          {error && <div className="error-box">{error}</div>}

          {/* STATS */}

          <div className="stats-grid">
            <div className="stat-card green">
              <span className="stat-icon">
                <Bell />
              </span>

              <div>
                <small>All Notifications</small>

                <strong>{stats.all ?? 0}</strong>

                <span>Total</span>
              </div>
            </div>

            <div className="stat-card blue">
              <span className="stat-icon">
                <span className="dot-icon" />
              </span>

              <div>
                <small>Unread</small>

                <strong>{stats.unread ?? 0}</strong>

                <span>New</span>
              </div>
            </div>

            <div className="stat-card purple">
              <span className="stat-icon">
                <MessageSquare />
              </span>

              <div>
                <small>Messages</small>

                <strong>{stats.messages ?? 0}</strong>

                <span>Unread</span>
              </div>
            </div>

            <div className="stat-card yellow">
              <span className="stat-icon">
                <Tag />
              </span>

              <div>
                <small>Offers</small>

                <strong>{stats.offers ?? 0}</strong>

                <span>Unread</span>
              </div>
            </div>
          </div>

          {/* FILTERS */}

          <div className="tabs-row">
            <div className="tabs">
              {filters.map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  className={filter === key ? "active" : ""}
                  onClick={() => changeFilter(key)}
                >
                  {label}

                  <em>
                    {key === "all"
                      ? (stats.all ?? 0)
                      : key === "unread"
                        ? (stats.unread ?? 0)
                        : (stats[
                            key === "message"
                              ? "messages"
                              : key === "offer"
                                ? "offers"
                                : key === "update"
                                  ? "updates"
                                  : "enquiries"
                          ] ?? 0)}
                  </em>
                </button>
              ))}
            </div>

            {notifications.length > 0 && (
              <button
                type="button"
                className="clear-btn"
                onClick={clearAll}
                disabled={busy}
              >
                <Trash2 size={15} />
                Clear all
              </button>
            )}
          </div>

          {/* NOTIFICATION LIST */}

          <div className="notification-list">
            {loading && <div className="state">Loading notifications...</div>}

            {!loading && notifications.length === 0 && (
              <div className="state">No notifications found.</div>
            )}

            {!loading &&
              grouped.map(({ group, items }) => (
                <div className="group" key={group}>
                  <h3>{group}</h3>

                  <div className="notification-card">
                    {items.map((n) => {
                      const Icon = iconFor(n.type);

                      return (
                        <article
                          key={n._id}
                          className={`notification-item ${
                            !n.isRead ? "unread" : ""
                          }`}
                          onClick={() => {
                            if (!n.isRead) {
                              markRead(n._id);
                            }
                          }}
                        >
                          <div
                            className={`notification-icon ${classFor(n.type)}`}
                          >
                            <Icon size={23} />
                          </div>

                          <div className="notification-copy">
                            <div className="notif-title">
                              {n.title}

                              {!n.isRead && <span className="green-dot" />}
                            </div>

                            <p>{n.message}</p>

                            {n.actionLabel && (
                              <button
                                type="button"
                                className="view-action"
                                onClick={(e) => {
                                  e.stopPropagation();

                                  markRead(n._id);
                                }}
                              >
                                {n.actionLabel}
                              </button>
                            )}
                          </div>

                          <div className="notif-time">
                            {formatTime(n.createdAt)}
                          </div>

                          {!n.isRead && <span className="right-dot" />}
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>

          {/* LOAD MORE */}

          {hasMore && (
            <button
              type="button"
              className="load-more"
              onClick={() => load(filter, page + 1, true)}
            >
              Load More
              <ChevronDown size={17} />
            </button>
          )}
        </section>
      </main>
    </div>
  );
}
