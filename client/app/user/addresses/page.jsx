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
  FiPlus,
  FiHome,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiBriefcase as FiWork,
  FiMoreVertical,
  FiPhone,
  FiX,
} from "react-icons/fi";

import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/services/addressService";

import "./Addresses.css";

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
  ["Favourites", "/user/favorites", FiHeart],
  ["My Addresses", "/user/addresses", FiMap],
  ["Notifications", "/user/notifications", FiBell],
];

const SETTINGS_NAV = [
  ["Account & Settings", "/user/settings", FiSettings],
  ["Privacy & Security", "/user/privacy", FiShield],
  ["Payment Methods", "/user/payments", FiCreditCard],
];

const EMPTY_FORM = {
  label: "Home",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
  isDefault: false,
};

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

function addressType(address) {
  const value = String(
    address?.label || address?.type || "Other",
  ).toLowerCase();
  if (value.includes("home")) return "Home";
  if (value.includes("work") || value.includes("office")) return "Work";
  return "Other";
}

function addressText(address) {
  return [
    address?.addressLine1 || address?.address || "",
    address?.addressLine2 || "",
    [address?.city, address?.state, address?.pincode]
      .filter(Boolean)
      .join(" - "),
  ]
    .filter(Boolean)
    .join(", ");
}

function TypeIcon({ type }) {
  if (type === "Home") return <FiHome />;
  if (type === "Work") return <FiWork />;
  return <FiMapPin />;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function MyAddressesPage() {
  const pathname = usePathname();
  const router = useRouter();

  const [addresses, setAddresses] = useState([]);
  const [user, setUser] = useState(null);
  const [counts, setCounts] = useState({
    messages: 0,
    enquiries: 0,
    reviews: 0,
    favorites: 0,
    notifications: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getAddresses();
      const list = Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result?.data?.addresses)
          ? result.data.addresses
          : Array.isArray(result?.addresses)
            ? result.addresses
            : [];
      setAddresses(list);
    } catch (e) {
      setError(e.message || "Unable to load addresses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } catch {}

    loadAddresses();

    // Reuse the already-existing user dashboard data source for sidebar badges.
    // It does not control the address CRUD; address CRUD is handled by /api/addresses.
    const loadSidebarCounts = async () => {
      try {
        const stored = localStorage.getItem("user");
        if (!stored) return;

        const currentUser = JSON.parse(stored);
        const userId = currentUser?._id || currentUser?.id;
        if (!userId) return;

        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
        const token =
          localStorage.getItem("token") ||
          localStorage.getItem("userToken") ||
          localStorage.getItem("businessToken");

        const response = await fetch(`${apiUrl}/user-dashboard/${userId}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!response.ok) return;

        const result = await response.json();
        const data = result?.data || {};

        setCounts({
          messages: Array.isArray(data.messages) ? data.messages.length : 0,
          enquiries: Array.isArray(data.enquiries) ? data.enquiries.length : 0,
          reviews: Array.isArray(data.reviews) ? data.reviews.length : 0,
          favorites: Array.isArray(data.favoriteProducts)
            ? data.favoriteProducts.length
            : Number(data.stats?.favorites || 0),
          notifications: Array.isArray(data.notifications)
            ? data.notifications.length
            : 0,
        });
      } catch {}
    };

    loadSidebarCounts();
  }, []);

  const stats = useMemo(() => {
    const total = addresses.length;
    const home = addresses.filter((x) => addressType(x) === "Home").length;
    const work = addresses.filter((x) => addressType(x) === "Work").length;
    const other = addresses.filter((x) => addressType(x) === "Other").length;

    return { total, home, work, other };
  }, [addresses]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (address) => {
    setEditing(address);
    setForm({
      label: address?.label || address?.type || "Home",
      addressLine1: address?.addressLine1 || address?.address || "",
      addressLine2: address?.addressLine2 || "",
      city: address?.city || "",
      state: address?.state || "",
      pincode: address?.pincode || "",
      phone: address?.phone || address?.mobile || "",
      isDefault: Boolean(address?.isDefault || address?.default),
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!form.addressLine1.trim() || !form.city.trim() || !form.state.trim()) {
      alert("Please fill address, city and state.");
      return;
    }

    try {
      setSaving(true);

      if (editing?._id || editing?.id) {
        const id = editing._id || editing.id;
        const result = await updateAddress(id, form);
        const updated = result?.data || result?.address;

        setAddresses((current) =>
          current.map((item) =>
            (item._id || item.id) === id
              ? updated || { ...item, ...form }
              : item,
          ),
        );
      } else {
        const result = await createAddress(form);
        const created = result?.data || result?.address;
        if (created) setAddresses((current) => [created, ...current]);
        else await loadAddresses();
      }

      // If this address was made default, refresh to ensure all other
      // addresses lose their default flag.
      if (form.isDefault) await loadAddresses();

      closeModal();
    } catch (e) {
      alert(e.message || "Unable to save address");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (address) => {
    const id = address?._id || address?.id;
    if (!id || deleting) return;

    if (!window.confirm(`Delete "${address?.label || "this address"}"?`))
      return;

    try {
      setDeleting(id);
      await deleteAddress(id);
      setAddresses((current) =>
        current.filter((item) => (item._id || item.id) !== id),
      );
    } catch (e) {
      alert(e.message || "Unable to delete address");
    } finally {
      setDeleting("");
    }
  };

  const handleSetDefault = async (address) => {
    const id = address?._id || address?.id;
    if (!id || address?.isDefault) return;

    try {
      await setDefaultAddress(id);
      await loadAddresses();
    } catch (e) {
      alert(e.message || "Unable to set default address");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userToken");
    localStorage.removeItem("businessToken");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const profileName =
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "Rahul Sharma";

  return (
    <div className="addresses-page">
      <aside className="addresses-sidebar">
        <div className="addr-brand">
          <div className="addr-brand-pin">
            <FiMapPin />
          </div>
          <div>
            <strong>BizConnect</strong>
            <small>INDIA</small>
          </div>
        </div>

        <nav>
          <div className="addr-nav-section">
            <p>MAIN</p>
            {MAIN_NAV.map(([label, href, Icon]) => (
              <SidebarItem key={href} label={label} href={href} Icon={Icon} />
            ))}
          </div>

          <div className="addr-divider" />

          <div className="addr-nav-section">
            <p>MY ACCOUNT</p>
            {ACCOUNT_NAV.map(([label, href, Icon]) => {
              const count =
                label === "Messages"
                  ? counts.messages
                  : label === "My Enquiries"
                    ? counts.enquiries
                    : label === "Reviews"
                      ? counts.reviews
                      : label === "Favourites"
                        ? counts.favorites
                        : label === "Notifications"
                          ? counts.notifications
                          : 0;

              return (
                <SidebarItem
                  key={href}
                  label={label}
                  href={href}
                  Icon={Icon}
                  active={href === pathname}
                  count={count}
                />
              );
            })}
          </div>

          <div className="addr-divider" />

          <div className="addr-nav-section">
            <p>ACCOUNT & SETTINGS</p>
            {SETTINGS_NAV.map(([label, href, Icon]) => (
              <SidebarItem key={href} label={label} href={href} Icon={Icon} />
            ))}
          </div>

          <div className="addr-divider" />

          <div className="addr-nav-section">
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

        <button className="addr-logout" onClick={logout}>
          <FiLogOut /> Logout
        </button>
      </aside>

      <main className="addresses-main">
        <header className="addresses-header">
          <div className="addr-search-global">
            <FiSearch />
            <input placeholder="Search businesses, services, products..." />
          </div>

          <button className="addr-location">
            <FiMapPin /> Pune <FiChevronDown />
          </button>

          <button
            className="addr-header-icon"
            onClick={() => router.push("/user/favorites")}
          >
            <FiHeart />
            {counts.favorites > 0 ? <span>{counts.favorites}</span> : null}
          </button>

          <button
            className="addr-header-icon"
            onClick={() => router.push("/user/messages")}
          >
            <FiMessageSquare />
            {counts.messages > 0 ? <span>{counts.messages}</span> : null}
          </button>

          <button
            className="addr-header-icon"
            onClick={() => router.push("/user/notifications")}
          >
            <FiBell />
            {counts.notifications > 0 ? (
              <span>{counts.notifications}</span>
            ) : null}
          </button>

          <Link href="/user/profile" className="addr-header-user">
            <div className="addr-avatar">
              {profileName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{profileName}</strong>
              <small>View Profile</small>
            </div>
            <FiChevronDown />
          </Link>
        </header>

        <section className="addresses-content">
          <div className="addr-title-row">
            <div>
              <h1>My Addresses</h1>
              <p>
                Manage your saved addresses for enquiries, bookings and more.
              </p>
            </div>

            <button className="add-address-btn" onClick={openAdd}>
              <FiPlus /> Add New Address
            </button>
          </div>

          <div className="address-stat-grid">
            <div className="address-stat total">
              <div className="address-stat-icon">
                <FiMapPin />
              </div>
              <div>
                <small>Total Addresses</small>
                <strong>{stats.total}</strong>
                <span>Saved addresses</span>
              </div>
            </div>

            <div className="address-stat home">
              <div className="address-stat-icon">
                <FiHome />
              </div>
              <div>
                <small>Home</small>
                <strong>{stats.home}</strong>
                <span>{stats.home === 1 ? "Address" : "Addresses"}</span>
              </div>
            </div>

            <div className="address-stat work">
              <div className="address-stat-icon">
                <FiWork />
              </div>
              <div>
                <small>Work</small>
                <strong>{stats.work}</strong>
                <span>{stats.work === 1 ? "Address" : "Addresses"}</span>
              </div>
            </div>

            <div className="address-stat other">
              <div className="address-stat-icon">
                <FiMapPin />
              </div>
              <div>
                <small>Other</small>
                <strong>{stats.other}</strong>
                <span>{stats.other === 1 ? "Address" : "Addresses"}</span>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="addr-state">Loading your addresses...</div>
          ) : error ? (
            <div className="addr-state error">
              <strong>{error}</strong>
              <button onClick={loadAddresses}>Try Again</button>
            </div>
          ) : addresses.length === 0 ? (
            <div className="addr-empty">
              <FiMapPin />
              <h2>No saved addresses yet</h2>
              <p>Add an address to make enquiries and bookings faster.</p>
              <button onClick={openAdd}>
                <FiPlus /> Add New Address
              </button>
            </div>
          ) : (
            <div className="address-list">
              {addresses.map((address) => {
                const type = addressType(address);
                const id = address._id || address.id;
                const isDefault = Boolean(address.isDefault || address.default);

                return (
                  <article
                    className={`address-card ${isDefault ? "default" : ""}`}
                    key={id}
                  >
                    <div className={`address-type-icon ${type.toLowerCase()}`}>
                      <TypeIcon type={type} />
                      <span>{type}</span>
                    </div>

                    <div className="address-details">
                      <div className="address-name-row">
                        <h2>{address.label || type}</h2>
                        {isDefault ? (
                          <span className="default-pill">Default</span>
                        ) : null}
                      </div>

                      <p className="address-lines">
                        {addressText(address) || "Saved address"}
                      </p>

                      <div className="address-meta">
                        <span>
                          <FiMapPin />{" "}
                          {[address.city, address.state]
                            .filter(Boolean)
                            .join(", ") || "Pune, Maharashtra"}
                        </span>
                        {address.phone || address.mobile ? (
                          <span>
                            <FiPhone /> {address.phone || address.mobile}
                          </span>
                        ) : null}
                      </div>

                      <small className="address-added">
                        {formatDate(address.createdAt)
                          ? `Added ${formatDate(address.createdAt)}`
                          : ""}
                      </small>
                    </div>

                    <div className="address-card-side">
                      {isDefault ? (
                        <button className="default-status">
                          <FiCheckCircle /> Default Address
                        </button>
                      ) : (
                        <button
                          className="make-default"
                          onClick={() => handleSetDefault(address)}
                        >
                          Make Default
                        </button>
                      )}

                      <div className="address-actions">
                        <button onClick={() => openEdit(address)}>
                          <FiEdit2 /> Edit
                        </button>
                        <button
                          className="delete"
                          disabled={deleting === id}
                          onClick={() => handleDelete(address)}
                        >
                          <FiTrash2 /> Delete
                        </button>
                      </div>
                    </div>

                    <button className="address-more" title="More options">
                      <FiMoreVertical />
                    </button>
                  </article>
                );
              })}
            </div>
          )}

          <div className="address-security">
            <div>
              <FiShield />
            </div>
            <div>
              <strong>Your addresses are safe with us.</strong>
              <p>
                We use secure encryption to protect your personal information.
              </p>
            </div>
          </div>
        </section>
      </main>

      {showModal && (
        <div className="address-modal-backdrop" onMouseDown={closeModal}>
          <div
            className="address-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="address-modal-head">
              <div>
                <h2>{editing ? "Edit Address" : "Add New Address"}</h2>
                <p>Save an address for faster enquiries and bookings.</p>
              </div>
              <button onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-grid">
                <label>
                  Address Type
                  <select
                    name="label"
                    value={form.label}
                    onChange={handleChange}
                  >
                    <option>Home</option>
                    <option>Work</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Phone Number
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                  />
                </label>

                <label className="full">
                  Address Line 1
                  <input
                    name="addressLine1"
                    value={form.addressLine1}
                    onChange={handleChange}
                    placeholder="Flat / House / Building"
                    required
                  />
                </label>

                <label className="full">
                  Address Line 2
                  <input
                    name="addressLine2"
                    value={form.addressLine2}
                    onChange={handleChange}
                    placeholder="Area, landmark, street"
                  />
                </label>

                <label>
                  City
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  State
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Pincode
                  <input
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="411057"
                  />
                </label>

                <label className="default-check">
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={form.isDefault}
                    onChange={handleChange}
                  />
                  Set as default address
                </label>
              </div>

              <div className="address-modal-actions">
                <button type="button" className="cancel" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="save" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Add Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
