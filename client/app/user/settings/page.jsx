"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Search,
  MapPin,
  ChevronDown,
  Heart,
  MessageSquare,
  User,
  Settings,
  Shield,
  Lock,
  Trash2,
  Star,
  CalendarDays,
  Link2,
  Download,
  CircleHelp,
  Headphones,
  Globe,
  Sun,
  IndianRupee,
  Ruler,
  LogOut,
  ChevronRight,
  Camera,
  CheckCircle2,
  BriefcaseBusiness,
  X,
  SlidersHorizontal,
  Moon,
  Loader2,
  Save,
  KeyRound,
} from "lucide-react";
import {
  getSettings,
  updateProfile,
  updatePassword,
  updateNotificationSettings,
  updatePreferences,
  updateSecuritySettings,
  updateConnectedAccount,
  deleteAccount,
} from "../../../services/settingsService";
import "./settings.css";

const navMain = [
  ["Explore", "/user/explore", Search],
  ["Businesses", "/user/businesses", BriefcaseBusiness],
  ["Services", "/user/services", SlidersHorizontal],
  ["Products", "/user/products", BriefcaseBusiness],
  ["Deals & Offers", "/user/deals-offers", Heart],
  ["Events", "/user/events", CalendarDays],
  ["Blog", "/user/blog", CircleHelp],
];
const navAccount = [
  ["My Profile", "/user/profile", User],
  ["Messages", "/user/messages", MessageSquare, "3"],
  ["My Enquiries", "/user/enquiries", BriefcaseBusiness, "8"],
  ["Reviews", "/user/reviews", Star, "12"],
  ["Favourites", "/user/favourites", Heart, "18"],
  ["My Addresses", "/user/addresses", MapPin],
  ["Notifications", "/user/notifications", Bell, "7"],
];

const go = (router, path) => router.push(path);

export default function SettingsPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await getSettings();
      if (!r?.success) throw new Error(r?.message || "Unable to load settings");
      setData(r.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const local = (section, patch) =>
    setData((p) => ({ ...p, [section]: { ...p[section], ...patch } }));
  const run = async (fn, success = "Saved successfully") => {
    setSaving(true);
    setError("");
    try {
      await fn();
      setNotice(success);
      setTimeout(() => setNotice(""), 2200);
    } catch (e) {
      setError(e.message);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const toggleNotification = (key) => {
    const value = !data.notifications[key];
    local("notifications", { [key]: value });
    run(
      () => updateNotificationSettings({ [key]: value }),
      "Notification setting updated",
    );
  };
  const toggle2FA = () => {
    const value = !data.security.twoFactorEnabled;
    local("security", { twoFactorEnabled: value });
    run(
      () => updateSecuritySettings({ twoFactorEnabled: value }),
      "Security setting updated",
    );
  };
  const savePreferences = async (form) => {
    await run(async () => {
      const r = await updatePreferences(form);
      local("preferences", r.data || form);
      setModal(null);
    }, "Preferences updated");
  };
  const saveProfile = async (form) => {
    await run(async () => {
      const r = await updateProfile(form);
      setData((p) => ({ ...p, profile: { ...p.profile, ...r.data } }));
      setModal(null);
    }, "Profile updated");
  };
  const savePassword = async (form) =>
    await run(async () => {
      await updatePassword(form);
      setModal(null);
    }, "Password changed successfully");
  const connect = (provider) => {
    const value = !data.connectedAccounts[provider];
    local("connectedAccounts", { [provider]: value });
    run(
      () => updateConnectedAccount(provider, value),
      `${provider} account updated`,
    );
  };
  const removeAccount = async () => {
    await run(async () => {
      await deleteAccount();
      localStorage.clear();
      router.push("/login");
    }, "Account deleted");
  };

  if (loading)
    return (
      <div className="settings-loading">
        <Loader2 className="spin" size={25} />
        <span>Loading settings...</span>
      </div>
    );
  if (!data)
    return (
      <div className="settings-error-page">
        <h2>Unable to load Account & Settings</h2>
        <p>{error || "Please log in again."}</p>
        <button onClick={() => router.push("/login")}>Go to Login</button>
        <button className="secondary-btn" onClick={load}>
          Retry
        </button>
      </div>
    );

  const { profile, notifications, preferences, security, connectedAccounts } =
    data;
  const memberSince = profile.memberSince
    ? new Date(profile.memberSince).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

  return (
    <div className="settings-page">
      <header className="settings-topbar">
        <div className="settings-search">
          <Search size={19} />
          <span>Search businesses, services, products...</span>
        </div>
        <button
          className="settings-location"
          onClick={() => go(router, "/user/explore")}
        >
          <MapPin size={19} />
          <span>Pune</span>
          <ChevronDown size={15} />
        </button>
        <div className="settings-top-actions">
          <button onClick={() => go(router, "/user/favourites")}>
            <Heart />
          </button>
          <button
            className="top-badge"
            onClick={() => go(router, "/user/messages")}
          >
            <MessageSquare />
            <b>3</b>
          </button>
          <button
            className="top-badge"
            onClick={() => go(router, "/user/notifications")}
          >
            <Bell />
            <b>7</b>
          </button>
          <button
            className="mini-profile"
            onClick={() => go(router, "/user/profile")}
          >
            {profile.profileImage ? (
              <img src={profile.profileImage} alt="Profile" />
            ) : (
              <span>
                <User size={21} />
              </span>
            )}
            <strong>{profile.fullName}</strong>
            <ChevronDown size={15} />
          </button>
        </div>
      </header>

      <aside className="settings-sidebar">
        <button
          className="settings-brand"
          onClick={() => go(router, "/user/explore")}
        >
          <span className="brand-pin">
            <MapPin fill="currentColor" />
          </span>
          <span>
            <strong>BizConnect</strong>
            <small>INDIA</small>
          </span>
        </button>
        <SidebarGroup items={navMain} router={router} />
        <SidebarGroup title="MY ACCOUNT" items={navAccount} router={router} />
        <SidebarGroup
          title="ACCOUNT & SETTINGS"
          router={router}
          items={[
            ["Account & Settings", "/user/settings", Settings, null, true],
            ["Privacy & Security", "/user/privacy-security", Shield],
          ]}
        />
        <SidebarGroup
          title="HELP & SUPPORT"
          router={router}
          items={[
            ["Help Center", "/user/help-center", CircleHelp],
            ["Contact Support", "/user/contact-support", Headphones],
            ["FAQs", "/user/faqs", CircleHelp],
          ]}
        />
        <button
          className="sidebar-logout"
          onClick={() => {
            localStorage.clear();
            router.push("/login");
          }}
        >
          <LogOut size={18} /> Logout
        </button>
      </aside>

      <main className="settings-main">
        {error && (
          <div className="settings-alert error">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}
        {notice && (
          <div className="settings-alert success">
            <CheckCircle2 size={16} />
            <span>{notice}</span>
          </div>
        )}
        <div className="settings-heading">
          <h1>Account &amp; Settings</h1>
          <p>Manage your account details, preferences and app settings.</p>
        </div>

        <section className="profile-card">
          <div className="profile-user">
            <div className="avatar-wrap">
              {profile.profileImage ? (
                <img src={profile.profileImage} alt={profile.fullName} />
              ) : (
                <div className="avatar-fallback">
                  <User size={48} />
                </div>
              )}
              <button onClick={() => setModal("profile")}>
                <Camera size={13} />
              </button>
            </div>
            <div className="profile-copy">
              <div className="profile-name">
                <h2>{profile.fullName}</h2>
                {profile.isVerified && (
                  <span>
                    <CheckCircle2 size={13} /> Verified
                  </span>
                )}
              </div>
              <p>{profile.email}</p>
              <p>{profile.mobile}</p>
            </div>
          </div>
          <div className="profile-separator" />
          <div className="profile-stats">
            <Stat
              icon={<CalendarDays />}
              label="Member Since"
              value={memberSince}
            />
            <Stat icon={<Star />} label="Total Reviews" value="12" orange />
          </div>
          <button
            className="edit-profile-btn"
            onClick={() => setModal("profile")}
          >
            Edit Profile
          </button>
        </section>

        <div className="settings-grid">
          <SettingsCard icon={<User />} title="Account Settings" tone="green">
            <SettingRow
              icon={<User />}
              title="Personal Information"
              description="Update your name, email and phone"
              onClick={() => setModal("profile")}
            />
            <SettingRow
              icon={<Lock />}
              title="Password"
              description="Change your account password"
              onClick={() => setModal("password")}
            />
            <SettingRow
              icon={<Settings />}
              title="Account Preferences"
              description="Manage language, currency & other preferences"
              onClick={() => setModal("preferences")}
            />
            <SettingRow
              icon={<Trash2 />}
              title="Delete Account"
              description="Permanently delete your account and all data"
              danger
              onClick={() => setModal("delete")}
            />
          </SettingsCard>
          <SettingsCard
            icon={<Bell />}
            title="Notification Settings"
            tone="purple"
          >
            <ToggleRow
              icon={<MessageSquare />}
              title="Messages"
              description="Get notified about new messages"
              checked={notifications.messages}
              onChange={() => toggleNotification("messages")}
            />
            <ToggleRow
              icon={<BriefcaseBusiness />}
              title="Enquiries"
              description="Get notified about enquiry updates"
              checked={notifications.enquiries}
              onChange={() => toggleNotification("enquiries")}
            />
            <ToggleRow
              icon={<Heart />}
              title="Offers & Deals"
              description="Receive updates on offers and discounts"
              checked={notifications.offers}
              onChange={() => toggleNotification("offers")}
            />
            <ToggleRow
              icon={<Star />}
              title="Reviews & Ratings"
              description="Get notified about reviews and ratings"
              checked={notifications.reviews}
              onChange={() => toggleNotification("reviews")}
            />
            <ToggleRow
              icon={<CalendarDays />}
              title="Events & Updates"
              description="Stay updated on events and news"
              checked={notifications.events}
              onChange={() => toggleNotification("events")}
            />
            <button
              className="manage-link"
              onClick={() => go(router, "/user/notifications")}
            >
              Manage All Notifications <ChevronRight size={17} />
            </button>
          </SettingsCard>
        </div>

        <div className="settings-grid">
          <SettingsCard
            icon={<Shield />}
            title="Privacy & Security"
            tone="blue"
          >
            <SettingRow
              icon={<Shield />}
              title="Two-Factor Authentication"
              description="Add an extra layer of security to your account"
              trailing={
                <Toggle
                  checked={security.twoFactorEnabled}
                  onChange={toggle2FA}
                />
              }
            />
            <SettingRow
              icon={<Lock />}
              title="Login & Security"
              description="Review your account security settings"
              onClick={() => setModal("security")}
            />
            <SettingRow
              icon={<Link2 />}
              title="Connected Accounts"
              description="Manage accounts connected to BizConnect"
              onClick={() => setModal("connected")}
            />
          </SettingsCard>
          <SettingsCard icon={<Settings />} title="Preferences" tone="orange">
            <PreferenceRow
              icon={<Globe />}
              title="Language"
              value={preferences.language}
            />
            <PreferenceRow
              icon={<IndianRupee />}
              title="Currency"
              value={preferences.currency}
            />
            <PreferenceRow
              icon={<Ruler />}
              title="Distance Unit"
              value={preferences.distanceUnit}
            />
            <PreferenceRow
              icon={preferences.theme === "dark" ? <Moon /> : <Sun />}
              title="Theme"
              value={preferences.theme === "dark" ? "Dark" : "Light"}
            />
            <button
              className="outline-wide"
              onClick={() => setModal("preferences")}
            >
              Edit Preferences <ChevronRight size={16} />
            </button>
          </SettingsCard>
        </div>

        <section className="wide-card">
          <div className="wide-title">
            <div className="icon-circle purple">
              <Download />
            </div>
            <div>
              <h3>Data &amp; Account</h3>
              <p>Manage your account data and support options.</p>
            </div>
          </div>
          <div className="support-grid">
            <button className="support-item">
              <Download />
              <span>
                <strong>Download My Data</strong>
                <small>Get a copy of your account information</small>
              </span>
              <ChevronRight />
            </button>
            <button
              className="support-item"
              onClick={() => go(router, "/user/help-center")}
            >
              <CircleHelp />
              <span>
                <strong>Help Center</strong>
                <small>Find answers to common questions</small>
              </span>
              <ChevronRight />
            </button>
            <button
              className="support-item"
              onClick={() => go(router, "/user/contact-support")}
            >
              <Headphones />
              <span>
                <strong>Contact Support</strong>
                <small>Talk to the BizConnect team</small>
              </span>
              <ChevronRight />
            </button>
          </div>
        </section>
        <div className="security-banner">
          <div className="security-icon">
            <Shield />
          </div>
          <div>
            <strong>Your account is protected</strong>
            <p>
              We use secure authentication and encryption to protect your
              information. <span>Learn more</span>
            </p>
          </div>
        </div>
      </main>

      {modal === "profile" && (
        <ProfileModal
          profile={profile}
          onClose={() => setModal(null)}
          onSave={saveProfile}
          saving={saving}
        />
      )}
      {modal === "password" && (
        <PasswordModal
          onClose={() => setModal(null)}
          onSave={savePassword}
          saving={saving}
        />
      )}
      {modal === "preferences" && (
        <PreferencesModal
          preferences={preferences}
          onClose={() => setModal(null)}
          onSave={savePreferences}
          saving={saving}
        />
      )}
      {modal === "delete" && (
        <ConfirmModal
          title="Delete Account"
          text="This will permanently delete your account and its settings. This action cannot be undone."
          confirm="Delete Account"
          danger
          onClose={() => setModal(null)}
          onConfirm={removeAccount}
          saving={saving}
        />
      )}
      {modal === "security" && (
        <SimpleModal
          title="Login & Security"
          text="Use the two-factor switch on this page to control extra login protection."
          onClose={() => setModal(null)}
        />
      )}
      {modal === "connected" && (
        <ConnectedModal
          accounts={connectedAccounts}
          onToggle={connect}
          onClose={() => setModal(null)}
          saving={saving}
        />
      )}
    </div>
  );
}

function SidebarGroup({ title, items, router }) {
  return (
    <div className="sidebar-group">
      {title && <div className="sidebar-label">{title}</div>}
      {items.map(([label, path, Icon, badge, active]) => (
        <button
          key={label}
          className={`sidebar-item ${active ? "active" : ""}`}
          onClick={() => router.push(path)}
        >
          <Icon size={18} />
          <span>{label}</span>
          {badge && <b>{badge}</b>}
        </button>
      ))}
    </div>
  );
}
function Stat({ icon, label, value, orange }) {
  return (
    <div className="stat">
      <div className={`stat-icon ${orange ? "orange" : "green"}`}>{icon}</div>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}
function SettingsCard({ icon, title, tone, children }) {
  return (
    <section className="settings-card">
      <div className="card-title">
        <div className={`card-icon ${tone}`}>{icon}</div>
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}
function SettingRow({ icon, title, description, onClick, trailing, danger }) {
  return (
    <button
      className={`setting-row ${danger ? "danger" : ""}`}
      onClick={onClick}
      disabled={!onClick && !trailing}
    >
      <span className="row-icon">{icon}</span>
      <span className="row-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      {trailing || <ChevronRight className="row-arrow" size={18} />}
    </button>
  );
}
function ToggleRow({ icon, title, description, checked, onChange }) {
  return (
    <div className="toggle-row">
      <span className="row-icon">{icon}</span>
      <span className="row-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}
function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      className={`switch ${checked ? "on" : ""}`}
      onClick={onChange}
    >
      <span />
    </button>
  );
}
function PreferenceRow({ icon, title, value }) {
  return (
    <div className="preference-row">
      <span className="row-icon">{icon}</span>
      <span className="row-copy">
        <strong>{title}</strong>
        <small>{value}</small>
      </span>
    </div>
  );
}
function ModalShell({ title, children, onClose }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="settings-modal">
        <button className="modal-close" onClick={onClose}>
          <X />
        </button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
function ProfileModal({ profile, onClose, onSave, saving }) {
  const [f, setF] = useState({
    fullName: profile.fullName || "",
    email: profile.email || "",
    mobile: profile.mobile || "",
    profileImage: profile.profileImage || "",
  });
  return (
    <ModalShell title="Edit Profile" onClose={onClose}>
      <p>Update your personal information.</p>
      <div className="form-grid">
        <label>
          Full name
          <input
            value={f.fullName}
            onChange={(e) => setF({ ...f, fullName: e.target.value })}
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={f.email}
            onChange={(e) => setF({ ...f, email: e.target.value })}
          />
        </label>
        <label>
          Mobile number
          <input
            value={f.mobile}
            onChange={(e) => setF({ ...f, mobile: e.target.value })}
          />
        </label>
        <label>
          Profile image URL
          <input
            value={f.profileImage}
            onChange={(e) => setF({ ...f, profileImage: e.target.value })}
            placeholder="Optional"
          />
        </label>
      </div>
      <ModalActions
        onClose={onClose}
        onSave={() => onSave(f)}
        saving={saving}
      />
    </ModalShell>
  );
}
function PasswordModal({ onClose, onSave, saving }) {
  const [f, setF] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [e, setE] = useState("");
  const submit = () => {
    if (f.newPassword !== f.confirmPassword)
      return setE("New passwords do not match");
    if (f.newPassword.length < 6)
      return setE("Password must be at least 6 characters");
    onSave({ currentPassword: f.currentPassword, newPassword: f.newPassword });
  };
  return (
    <ModalShell title="Change Password" onClose={onClose}>
      <p>Choose a strong password for your account.</p>
      {e && <div className="form-error">{e}</div>}
      <div className="form-grid">
        <label>
          Current password
          <input
            type="password"
            value={f.currentPassword}
            onChange={(x) => setF({ ...f, currentPassword: x.target.value })}
          />
        </label>
        <label>
          New password
          <input
            type="password"
            value={f.newPassword}
            onChange={(x) => setF({ ...f, newPassword: x.target.value })}
          />
        </label>
        <label>
          Confirm password
          <input
            type="password"
            value={f.confirmPassword}
            onChange={(x) => setF({ ...f, confirmPassword: x.target.value })}
          />
        </label>
      </div>
      <ModalActions
        onClose={onClose}
        onSave={submit}
        saving={saving}
        label="Change Password"
      />
    </ModalShell>
  );
}
function PreferencesModal({ preferences, onClose, onSave, saving }) {
  const [f, setF] = useState(preferences);
  return (
    <ModalShell title="Account Preferences" onClose={onClose}>
      <p>Manage language, currency, distance and theme.</p>
      <div className="form-grid">
        <label>
          Language
          <select
            value={f.language}
            onChange={(e) => setF({ ...f, language: e.target.value })}
          >
            <option>English (India)</option>
            <option>Hindi</option>
            <option>Marathi</option>
          </select>
        </label>
        <label>
          Currency
          <select
            value={f.currency}
            onChange={(e) => setF({ ...f, currency: e.target.value })}
          >
            <option>INR (₹) - Indian Rupee</option>
            <option>USD ($) - US Dollar</option>
            <option>EUR (€) - Euro</option>
          </select>
        </label>
        <label>
          Distance unit
          <select
            value={f.distanceUnit}
            onChange={(e) => setF({ ...f, distanceUnit: e.target.value })}
          >
            <option>Kilometers (km)</option>
            <option>Miles (mi)</option>
          </select>
        </label>
        <label>
          Theme
          <select
            value={f.theme}
            onChange={(e) => setF({ ...f, theme: e.target.value })}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </div>
      <ModalActions
        onClose={onClose}
        onSave={() => onSave(f)}
        saving={saving}
      />
    </ModalShell>
  );
}
function ConnectedModal({ accounts, onToggle, onClose, saving }) {
  const rows = [
    ["google", "Google", Chrome],
    ["facebook", "Facebook", Facebook],
    ["apple", "Apple", Apple],
    ["whatsapp", "WhatsApp", MessageCircle],
  ];
  return (
    <ModalShell title="Connected Accounts" onClose={onClose}>
      <p>Connect or disconnect your external accounts.</p>
      <div className="connected-list">
        {rows.map(([key, name, Icon]) => (
          <div className="connected-row" key={key}>
            <Icon size={20} />
            <span>{name}</span>
            <button
              disabled={saving}
              className={accounts[key] ? "connected" : ""}
              onClick={() => onToggle(key)}
            >
              {accounts[key] ? "Connected" : "Connect"}
            </button>
          </div>
        ))}
      </div>
    </ModalShell>
  );
}
function ConfirmModal({
  title,
  text,
  confirm,
  danger,
  onClose,
  onConfirm,
  saving,
}) {
  return (
    <ModalShell title={title} onClose={onClose}>
      <p>{text}</p>
      <div className="confirm-actions">
        <button className="cancel-btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className={danger ? "danger-btn" : "primary-btn"}
          disabled={saving}
          onClick={onConfirm}
        >
          {saving ? <Loader2 className="spin" size={15} /> : null}
          {confirm}
        </button>
      </div>
    </ModalShell>
  );
}
function SimpleModal({ title, text, onClose }) {
  return (
    <ModalShell title={title} onClose={onClose}>
      <p>{text}</p>
      <button className="primary-btn" onClick={onClose}>
        Close
      </button>
    </ModalShell>
  );
}
function ModalActions({ onClose, onSave, saving, label = "Save Changes" }) {
  return (
    <div className="modal-actions">
      <button className="cancel-btn" onClick={onClose}>
        Cancel
      </button>
      <button className="primary-btn" disabled={saving} onClick={onSave}>
        {saving ? <Loader2 className="spin" size={15} /> : <Save size={15} />}{" "}
        {label}
      </button>
    </div>
  );
}
