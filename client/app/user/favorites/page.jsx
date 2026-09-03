"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FiSearch,
  FiMapPin,
  FiHeart,
  FiBell,
  FiUser,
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
  FiChevronDown,
  FiChevronRight,
  FiEye,
  FiTrash2,
  FiRefreshCw,
  FiFilter,
  FiSliders as FiSort,
  FiX,
} from "react-icons/fi";
import { getFavorites, removeFavorite } from "@/services/favoriteService";
import "./Favorites.css";

const MAIN_NAV = [
  ["Explore", "/", FiSearch],
  ["Businesses", "/businesses", FiBriefcase],
  ["Services", "/services", FiSliders],
  ["Products", "/products", FiPackage],
  ["Deals & Offers", "/deals", FiTag],
  ["Events", "/events", FiCalendar],
  ["Blog", "/blog", FiFileText],
];

const ACCOUNT_NAV = [
  ["My Profile", "/user/profile", FiUser],
  ["Messages", "/user/messages", FiMessageSquare],
  ["My Enquiries", "/user/enquiries", FiBriefcase],
  ["Reviews", "/user/reviews", FiStar],
  ["Favorites", "/user/favorites", FiHeart],
  ["My Addresses", "/user/addresses", FiMap],
  ["Notifications", "/user/notifications", FiBell],
];

const SETTINGS_NAV = [
  ["Account & Settings", "/user/settings", FiSettings],
  ["Privacy & Security", "/user/privacy", FiShield],
  ["Payment Methods", "/user/payments", FiCreditCard],
];

function getId(value) {
  if (!value) return "";
  return value._id || value.id || value;
}

function getType(favorite) {
  const raw = String(
    favorite?.itemModel || favorite?.type || favorite?.model || "",
  ).toLowerCase();
  if (raw.includes("service")) return "Service";
  if (raw.includes("product")) return "Product";
  return "Business";
}

function getItem(favorite) {
  return (
    favorite?.itemDetails ||
    favorite?.itemData ||
    favorite?.item ||
    favorite?.business ||
    favorite?.service ||
    favorite?.product ||
    {}
  );
}

function imageFor(item, type) {
  return (
    item?.image ||
    item?.imageUrl ||
    item?.logo ||
    item?.coverImage ||
    item?.images?.[0] ||
    (type === "Product"
      ? "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
      : type === "Service"
        ? "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=80"
        : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80")
  );
}

function itemName(item, type) {
  return (
    item?.businessName ||
    item?.name ||
    item?.serviceName ||
    item?.productName ||
    (type === "Business"
      ? "Saved Business"
      : type === "Service"
        ? "Saved Service"
        : "Saved Product")
  );
}

function itemSubtitle(item, type) {
  return (
    item?.categoryName ||
    item?.category?.name ||
    item?.subcategory ||
    (type === "Business" ? item?.category || "Business" : type)
  );
}

function locationOrPrice(item, type) {
  if (type === "Product")
    return item?.price != null
      ? `₹${Number(item.price).toLocaleString("en-IN")}`
      : "Price unavailable";
  return (
    [item?.area || item?.locality, item?.city || "Pune"]
      .filter(Boolean)
      .join(", ") || "Pune"
  );
}

function rating(item) {
  const value = Number(item?.rating ?? item?.averageRating ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function SidebarItem({ icon, label, href, count }) {
  const pathname = usePathname();

  const isActive =
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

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
export default function FavoritesPage() {
  const pathname = usePathname();
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("All");
  const [sort, setSort] = useState("Recently Added");
  const [showFilter, setShowFilter] = useState(false);
  const [deleting, setDeleting] = useState("");
  const [user, setUser] = useState(null);
  const [visibleCount, setVisibleCount] = useState(5);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getFavorites();
      if (!result?.success)
        throw new Error(result?.message || "Unable to load favorites");
      setFavorites(Array.isArray(result?.data?.all) ? result.data.all : []);
    } catch (e) {
      setError(e.message || "Unable to load favorites");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } catch {}
    loadFavorites();
  }, []);

  const typed = useMemo(
    () =>
      favorites.map((fav) => ({
        favorite: fav,
        type: getType(fav),
        item: getItem(fav),
      })),
    [favorites],
  );

  const counts = useMemo(
    () => ({
      All: typed.length,
      Business: typed.filter((x) => x.type === "Business").length,
      Service: typed.filter((x) => x.type === "Service").length,
      Product: typed.filter((x) => x.type === "Product").length,
    }),
    [typed],
  );

  useEffect(() => {
    setVisibleCount(5);
  }, [search, tab, sort]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = typed.filter(({ type, item }) => {
      const matchesTab =
        tab === "All" ||
        type === tab.slice(0, -1) ||
        (tab === "Businesses" && type === "Business") ||
        (tab === "Services" && type === "Service") ||
        (tab === "Products" && type === "Product");
      const hay =
        `${itemName(item, type)} ${itemSubtitle(item, type)} ${item?.city || ""} ${item?.area || ""}`.toLowerCase();
      return matchesTab && (!q || hay.includes(q));
    });
    if (sort === "Oldest Added")
      list.sort(
        (a, b) =>
          new Date(a.favorite?.createdAt || 0) -
          new Date(b.favorite?.createdAt || 0),
      );
    else if (sort === "Name A-Z")
      list.sort((a, b) =>
        itemName(a.item, a.type).localeCompare(itemName(b.item, b.type)),
      );
    else
      list.sort(
        (a, b) =>
          new Date(b.favorite?.createdAt || 0) -
          new Date(a.favorite?.createdAt || 0),
      );
    return list;
  }, [typed, search, tab, sort]);

  const remove = async (favoriteId) => {
    if (!favoriteId || deleting) return;
    if (!window.confirm("Remove this item from favorites?")) return;
    try {
      setDeleting(favoriteId);
      await removeFavorite(favoriteId);
      setFavorites((current) => current.filter((x) => getId(x) !== favoriteId));
    } catch (e) {
      alert(e.message || "Unable to remove favorite");
    } finally {
      setDeleting("");
    }
  };

  const openItem = (entry) => {
    const id = getId(entry.item);
    if (!id) return;
    const path =
      entry.type === "Business"
        ? `/businesses/${id}`
        : entry.type === "Service"
          ? `/services/${id}`
          : `/products/${id}`;
    router.push(path);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("businessToken");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <div className="favorites-page">
      <aside className="favorites-sidebar">
        <div className="fav-brand">
          <div className="fav-brand-pin">
            <FiMapPin />
          </div>
          <div>
            <strong>BizConnect</strong>
            <small>INDIA</small>
          </div>
        </div>
        <nav>
          <div className="fav-nav-section">
            <p>MAIN</p>
            {MAIN_NAV.map(([label, href, Icon]) => (
              <SidebarItem key={href} label={label} href={href} Icon={Icon} />
            ))}
          </div>
          <div className="fav-divider" />
          <div className="fav-nav-section">
            <p>MY ACCOUNT</p>
            {ACCOUNT_NAV.map(([label, href, Icon]) => (
              <SidebarItem
                key={href}
                label={label}
                href={href}
                Icon={Icon}
                active={href === pathname}
                favoriteCount={counts.All}
              />
            ))}
          </div>
          <div className="fav-divider" />
          <div className="fav-nav-section">
            <p>ACCOUNT & SETTINGS</p>
            {SETTINGS_NAV.map(([label, href, Icon]) => (
              <SidebarItem key={href} label={label} href={href} Icon={Icon} />
            ))}
          </div>
          <div className="fav-divider" />
          <div className="fav-nav-section">
            <p>HELP & SUPPORT</p>
            <SidebarItem label="Help Center" href="/help" Icon={FiHelpCircle} />
            <SidebarItem
              label="Contact Support"
              href="/support"
              Icon={FiMessageSquare}
            />
            <SidebarItem label="FAQs" href="/faqs" Icon={FiHelpCircle} />
          </div>
        </nav>
        <button className="fav-logout" onClick={logout}>
          <FiLogOut /> Logout
        </button>
      </aside>

      <main className="favorites-main">
        <header className="favorites-header">
          <div className="fav-search-global">
            <FiSearch />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search businesses, services, products..."
            />
          </div>
          <button className="fav-location">
            <FiMapPin /> Pune <FiChevronDown />
          </button>
          <button
            className="fav-header-icon"
            onClick={() => router.push("/user/favorites")}
          >
            <FiHeart />
            <span>{counts?.All ?? 0}</span>
          </button>
          <button className="fav-header-icon">
            <FiMessageSquare />
            <span>3</span>
          </button>
          <button className="fav-header-icon">
            <FiBell />
            <span>7</span>
          </button>
          <Link href="/user/profile" className="fav-header-user">
            <div className="fav-avatar">
              {user?.fullName?.charAt(0)?.toUpperCase() || "R"}
            </div>
            <div>
              <strong>{user?.fullName || "Rahul Sharma"}</strong>
              <small>View Profile</small>
            </div>
            <FiChevronDown />
          </Link>
        </header>

        <section className="favorites-content">
          <div className="fav-title-row">
            <div>
              <h1>Favourites</h1>
              <p>All the businesses, services and products you have saved.</p>
            </div>
          </div>

          <div className="fav-stat-grid">
            <div className="fav-stat business">
              <div className="stat-circle">
                <FiBriefcase />
              </div>
              <div>
                <small>Businesses</small>
                <strong>{counts.Business}</strong>
                <span>Saved businesses</span>
              </div>
            </div>
            <div className="fav-stat service">
              <div className="stat-circle">
                <FiSettings />
              </div>
              <div>
                <small>Services</small>
                <strong>{counts.Service}</strong>
                <span>Saved services</span>
              </div>
            </div>
            <div className="fav-stat product">
              <div className="stat-circle">
                <FiPackage />
              </div>
              <div>
                <small>Products</small>
                <strong>{counts.Product}</strong>
                <span>Saved products</span>
              </div>
            </div>
          </div>

          <div className="fav-tabs-row">
            <div className="fav-tabs">
              {[
                ["All", "All"],
                ["Businesses", "Business"],
                ["Services", "Service"],
                ["Products", "Product"],
              ].map(([label, key]) => (
                <button
                  key={key}
                  className={tab === key ? "active" : ""}
                  onClick={() => setTab(key)}
                >
                  {label} <b>{counts[key]}</b>
                </button>
              ))}
            </div>
            <div className="fav-controls">
              <button
                className="fav-sort"
                onClick={() =>
                  setSort((s) =>
                    s === "Recently Added"
                      ? "Oldest Added"
                      : s === "Oldest Added"
                        ? "Name A-Z"
                        : "Recently Added",
                  )
                }
              >
                <FiSort /> {sort}
                <FiChevronDown />
              </button>
              <button
                className="fav-filter-btn"
                onClick={() => setShowFilter((v) => !v)}
              >
                <FiFilter /> Filter
              </button>
            </div>
          </div>

          {showFilter && (
            <div className="fav-filter-panel">
              <label>
                Search favorites
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your favorites..."
                />
              </label>
              <button
                onClick={() => {
                  setSearch("");
                  setShowFilter(false);
                }}
              >
                <FiX /> Clear
              </button>
            </div>
          )}

          <div className="fav-recent-head">
            <h2>Recently Added</h2>
            <button
              onClick={() => {
                setTab("All");
                setSearch("");
                setVisibleCount(5);
              }}
            >
              View All <FiChevronRight />
            </button>
          </div>

          {loading ? (
            <div className="fav-loading">
              <FiRefreshCw className="spin" /> Loading favorites...
            </div>
          ) : error ? (
            <div className="fav-error">
              <strong>{error}</strong>
              <button onClick={loadFavorites}>Try Again</button>
            </div>
          ) : filtered.length > 0 ? (
            <div className="fav-card-grid">
              {filtered.slice(0, 5).map((entry) => {
                const id = getId(entry.favorite);
                const item = entry.item;
                const name = itemName(item, entry.type);
                return (
                  <article className="fav-card" key={id || name}>
                    <div className="fav-card-image">
                      <img
                        src={imageFor(item, entry.type)}
                        alt={name}
                        onError={(e) => {
                          e.currentTarget.style.visibility = "hidden";
                        }}
                      />
                      <button
                        className="fav-heart"
                        onClick={() => remove(id)}
                        disabled={deleting === id}
                      >
                        <FiHeart fill="currentColor" />
                      </button>
                    </div>
                    <div className="fav-card-body">
                      <div className="fav-card-top">
                        <span
                          className={`type-pill ${entry.type.toLowerCase()}`}
                        >
                          {entry.type}
                        </span>
                        <button className="dots" onClick={() => remove(id)}>
                          •••
                        </button>
                      </div>
                      <h3>{name}</h3>
                      <p>{itemSubtitle(item, entry.type)}</p>
                      <span className="fav-location-line">
                        <FiMapPin /> {locationOrPrice(item, entry.type)}
                      </span>
                      {entry.type !== "Product" && (
                        <div className="fav-rating">
                          <span>{rating(item).toFixed(1)}</span>
                          <span>★</span>
                          <em>
                            ({item?.reviewCount || item?.reviewsCount || 0})
                          </em>
                        </div>
                      )}
                      {entry.type === "Product" && (
                        <div className="fav-price">
                          {locationOrPrice(item, entry.type)}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}

          <section className="fav-all-section">
            <div className="fav-recent-head">
              <h2>All Favourites</h2>
            </div>
            {filtered.length > 0 ? (
              <div className="fav-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Type</th>
                      <th>Category</th>
                      <th>Location / Price</th>
                      <th>Added On</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.slice(0, visibleCount).map((entry) => {
                      const id = getId(entry.favorite);
                      const item = entry.item;
                      return (
                        <tr key={id}>
                          <td>
                            <div className="table-item">
                              <img
                                src={imageFor(item, entry.type)}
                                alt={itemName(item, entry.type)}
                                onError={(e) => {
                                  e.currentTarget.style.visibility = "hidden";
                                }}
                              />
                              <div>
                                <strong>{itemName(item, entry.type)}</strong>
                                <span>{itemSubtitle(item, entry.type)}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`type-pill ${entry.type.toLowerCase()}`}
                            >
                              {entry.type}
                            </span>
                          </td>
                          <td>
                            {item?.category?.name ||
                              item?.categoryName ||
                              itemSubtitle(item, entry.type)}
                          </td>
                          <td>
                            <strong>{locationOrPrice(item, entry.type)}</strong>
                            {entry.type !== "Product" && (
                              <span className="table-rating">
                                {rating(item).toFixed(1)} ★
                              </span>
                            )}
                          </td>
                          <td>
                            {entry.favorite?.createdAt
                              ? new Date(
                                  entry.favorite.createdAt,
                                ).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "—"}
                          </td>
                          <td>
                            <div className="table-actions">
                              <button onClick={() => openItem(entry)}>
                                <FiEye /> View
                              </button>
                              <button
                                className="delete"
                                onClick={() => remove(id)}
                                disabled={deleting === id}
                              >
                                <FiTrash2 />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="fav-empty">
                <FiHeart />
                <h3>No favourites yet</h3>
                <p>
                  Save businesses, services and products you love and they will
                  appear here.
                </p>
                <div>
                  <Link href="/businesses">Explore Businesses</Link>
                  <Link href="/services">Explore Services</Link>
                </div>
              </div>
            )}
          </section>

          {filtered.length > visibleCount && (
            <button
              className="load-more"
              onClick={() => setVisibleCount((count) => count + 5)}
            >
              Load More <FiChevronDown />
            </button>
          )}
        </section>
      </main>
    </div>
  );
}
