"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";
import {
  FiBell,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiChevronDown,
  FiClock,
  FiCode,
  FiCreditCard,
  FiDatabase,
  FiEye,
  FiGlobe,
  FiLock,
  FiMail,
  FiMessageCircle,
  FiPhone,
  FiSave,
  FiSearch,
  FiShield,
  FiSliders,
  FiUsers,
  FiXCircle,
} from "react-icons/fi";
import { getSettings, updateSettings } from "@/services/settingsService";
import "./settings.css";

const settingTabs = [
  ["general", "General", FiSliders],
  ["account", "Account", FiBriefcase],
  ["notifications", "Notifications", FiBell],
  ["privacy", "Privacy & Visibility", FiEye],
  ["business-preferences", "Business Preferences", FiSliders],
  ["billing", "Billing Preferences", FiCreditCard],
  ["integrations", "Integrations", FiCode],
  ["seo", "SEO Settings", FiSearch],
  ["team", "Team & Permissions", FiUsers],
  ["data", "Data Management", FiDatabase],
  ["security", "Security", FiShield],
  ["templates", "Communication Templates", FiMail],
  ["legal", "Legal", FiLock],
  ["support", "Support", FiMessageCircle],
  ["danger", "Danger Zone", FiXCircle],
];

const defaultSettings = {
  businessName: "Sharma Electronics",
  ownerName: "Rahul Sharma",
  businessEmail: "rahul.sharma@sharmaelectronics.in",
  businessPhone: "+91 98765 43210",
  businessWebsite: "www.sharmaelectronics.in",
  businessCategory: "Electronics Store",
  preferredLanguage: "English",
  timeZone: "(GMT+05:30) Asia/Kolkata",
  dateFormat: "22 Jun 2025",
  timeFormat: "12 Hour (01:30 PM)",
  profileVisibility: "Public",
  showPhone: "Show to all",
  showEmail: "Show to all",
  showAddress: "Show to all",
  showHours: "Show to all",
  showWebsite: "Show to all",
  leadContact: "WhatsApp",
  hours: {
    Monday: ["09:00 AM", "07:00 PM", true],
    Tuesday: ["09:00 AM", "07:00 PM", true],
    Wednesday: ["09:00 AM", "07:00 PM", true],
    Thursday: ["09:00 AM", "07:00 PM", true],
    Friday: ["09:00 AM", "07:00 PM", true],
    Saturday: ["10:00 AM", "05:00 PM", true],
    Sunday: ["Closed", "", false],
  },
  preferences: {
    email: true,
    whatsapp: true,
    lead: true,
    sms: true,
    browser: true,
    review: true,
    marketing: false,
    weekly: true,
    payment: true,
  },
};

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      className={`set-toggle ${checked ? "on" : ""}`}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      <span />
    </button>
  );
}

function SelectBox({ value, onChange, options }) {
  return (
    <div className="set-select-wrap">
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <FiChevronDown />
    </div>
  );
}

export default function SettingsPage() {
  const [active, setActive] = useState("general");
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const result = await getSettings();
        if (mounted && result?.data) {
          setSettings((s) => ({
            ...s,
            ...result.data,
            preferences: {
              ...s.preferences,
              ...(result.data.preferences || {}),
            },
          }));
        }
      } catch (_) {
        // Keep the Figma-matching defaults so the page remains usable if the API is not seeded yet.
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const setField = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  const setPref = (key, value) =>
    setSettings((s) => ({
      ...s,
      preferences: { ...s.preferences, [key]: value },
    }));

  const setHour = (day, index, value) =>
    setSettings((s) => ({
      ...s,
      hours: {
        ...s.hours,
        [day]: [
          ...s.hours[day].slice(0, index),
          value,
          ...s.hours[day].slice(index + 1),
        ],
      },
    }));

  const save = async () => {
    setSaving(true);
    setMessage("");
    try {
      await updateSettings(settings);
      setMessage("Settings saved successfully.");
    } catch (e) {
      setMessage(e?.message || "Unable to save settings.");
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const tab = useMemo(() => settingTabs.find((x) => x[0] === active), [active]);

  return (
    <DashboardLayout>
      <div className="settings-page">
        <header className="settings-header">
          <div>
            <h1>Settings</h1>
            <p>Manage your account, preferences and system settings.</p>
          </div>
          <div className="settings-header-actions">
            <button className="profile-btn">
              <FiEye /> View Public Profile
            </button>
            <div className="notification-bell">
              <FiBell />
              <b>3</b>
            </div>
            <div className="owner-chip">
              <div className="owner-avatar">RS</div>
              <div>
                <strong>Rahul Sharma</strong>
                <span>Business Owner</span>
              </div>
              <FiChevronDown />
            </div>
          </div>
        </header>

        <div className="settings-body">
          <aside className="settings-tabs">
            <div className="settings-tab-title">SETTINGS</div>
            {settingTabs.map(([id, label, Icon]) => (
              <button
                key={id}
                className={active === id ? "active" : ""}
                onClick={() => setActive(id)}
              >
                <Icon />
                <span>{label}</span>
              </button>
            ))}
          </aside>

          <main className="settings-content">
            <div className="settings-title">
              <h2>{tab?.[1] || "General Settings"}</h2>
              <p>
                {active === "general"
                  ? "Update your basic information and preferences."
                  : "Manage your BizConnect settings."}
              </p>
            </div>

            {active !== "general" ? (
              <section className="placeholder-panel">
                <div className="placeholder-icon">
                  {tab?.[2] &&
                    (() => {
                      const I = tab[2];
                      return <I />;
                    })()}
                </div>
                <h3>{tab?.[1]}</h3>
                <p>
                  This section is ready for configuration. General settings and
                  notification preferences are fully connected in this module.
                </p>
              </section>
            ) : (
              <>
                <section className="settings-card business-info-card">
                  <div className="card-heading">
                    <h3>Business Information</h3>
                  </div>
                  <div className="form-grid three">
                    <label>
                      Business Name
                      <input
                        value={settings.businessName}
                        onChange={(e) =>
                          setField("businessName", e.target.value)
                        }
                      />
                    </label>
                    <label>
                      Owner Name
                      <input
                        value={settings.ownerName}
                        onChange={(e) => setField("ownerName", e.target.value)}
                      />
                    </label>
                    <label>
                      Business Email
                      <input
                        type="email"
                        value={settings.businessEmail}
                        onChange={(e) =>
                          setField("businessEmail", e.target.value)
                        }
                      />
                    </label>
                    <label>
                      Business Phone
                      <div className="phone-field">
                        <span>🇮🇳</span>
                        <input
                          value={settings.businessPhone}
                          onChange={(e) =>
                            setField("businessPhone", e.target.value)
                          }
                        />
                      </div>
                    </label>
                    <label>
                      Business Website
                      <div className="icon-input">
                        <FiGlobe />
                        <input
                          value={settings.businessWebsite}
                          onChange={(e) =>
                            setField("businessWebsite", e.target.value)
                          }
                        />
                      </div>
                    </label>
                    <label>
                      Business Category
                      <SelectBox
                        value={settings.businessCategory}
                        onChange={(v) => setField("businessCategory", v)}
                        options={[
                          "Electronics Store",
                          "Home Appliances",
                          "Mobile Store",
                          "Automotive",
                          "Restaurant",
                        ]}
                      />
                    </label>
                  </div>
                  <div className="form-grid four bottom-fields">
                    <label>
                      Preferred Language
                      <SelectBox
                        value={settings.preferredLanguage}
                        onChange={(v) => setField("preferredLanguage", v)}
                        options={["English", "Hindi", "Marathi"]}
                      />
                    </label>
                    <label>
                      Time Zone
                      <SelectBox
                        value={settings.timeZone}
                        onChange={(v) => setField("timeZone", v)}
                        options={[
                          "(GMT+05:30) Asia/Kolkata",
                          "(GMT+00:00) UTC",
                        ]}
                      />
                    </label>
                    <label>
                      Date Format
                      <SelectBox
                        value={settings.dateFormat}
                        onChange={(v) => setField("dateFormat", v)}
                        options={["22 Jun 2025", "06/22/2025", "22/06/2025"]}
                      />
                    </label>
                    <label>
                      Time Format
                      <SelectBox
                        value={settings.timeFormat}
                        onChange={(v) => setField("timeFormat", v)}
                        options={["12 Hour (01:30 PM)", "24 Hour (13:30)"]}
                      />
                    </label>
                  </div>
                  <button
                    className="green-save top-save"
                    onClick={save}
                    disabled={saving}
                  >
                    <FiSave /> {saving ? "Saving..." : "Save Changes"}
                  </button>
                </section>

                <div className="three-panels">
                  <section className="settings-card">
                    <h3>
                      <FiEye /> Profile Visibility
                    </h3>
                    <p>Control who can see your business profile.</p>
                    <label>
                      Profile Visibility
                      <SelectBox
                        value={settings.profileVisibility}
                        onChange={(v) => setField("profileVisibility", v)}
                        options={["Public", "Private"]}
                      />
                    </label>
                    <label>
                      Show Phone Number
                      <SelectBox
                        value={settings.showPhone}
                        onChange={(v) => setField("showPhone", v)}
                        options={["Show to all", "Hide from all"]}
                      />
                    </label>
                    <label>
                      Show Email Address
                      <SelectBox
                        value={settings.showEmail}
                        onChange={(v) => setField("showEmail", v)}
                        options={["Show to all", "Hide from all"]}
                      />
                    </label>
                    <label>
                      Show Business Address
                      <SelectBox
                        value={settings.showAddress}
                        onChange={(v) => setField("showAddress", v)}
                        options={["Show to all", "Hide from all"]}
                      />
                    </label>
                    <label>
                      Show Business Hours
                      <SelectBox
                        value={settings.showHours}
                        onChange={(v) => setField("showHours", v)}
                        options={["Show to all", "Hide from all"]}
                      />
                    </label>
                    <label>
                      Show Website
                      <SelectBox
                        value={settings.showWebsite}
                        onChange={(v) => setField("showWebsite", v)}
                        options={["Show to all", "Hide from all"]}
                      />
                    </label>
                    <a className="privacy-link">View Privacy Policy ↗</a>
                  </section>

                  <section className="settings-card">
                    <h3>
                      <FiPhone /> Default Lead Contact Method
                    </h3>
                    <p>Choose how you want to receive leads by default.</p>
                    {[
                      [
                        "Phone Call",
                        FiPhone,
                        "Customers will call you directly",
                      ],
                      [
                        "WhatsApp",
                        FiMessageCircle,
                        "Customers will message you on WhatsApp",
                      ],
                      ["Email", FiMail, "Customers will email you"],
                      [
                        "Enquiry Form",
                        FiMessageCircle,
                        "Customers will fill enquiry form on your profile",
                      ],
                    ].map(([name, Icon, desc]) => (
                      <button
                        key={name}
                        className={`contact-option ${settings.leadContact === name.replace(" ", "") || settings.leadContact === name ? "selected" : ""}`}
                        onClick={() => setField("leadContact", name)}
                      >
                        <Icon />
                        <span>
                          <b>{name}</b>
                          <small>{desc}</small>
                        </span>
                        <i />
                      </button>
                    ))}
                  </section>

                  <section className="settings-card">
                    <h3>
                      <FiClock /> Business Hours
                    </h3>
                    <p>Set your regular business hours.</p>
                    {Object.entries(settings.hours).map(([day, values]) => (
                      <div className="hours-row" key={day}>
                        <b>{day}</b>
                        {values[2] ? (
                          <>
                            <input
                              value={values[0]}
                              onChange={(e) => setHour(day, 0, e.target.value)}
                            />
                            <span>–</span>
                            <input
                              value={values[1]}
                              onChange={(e) => setHour(day, 1, e.target.value)}
                            />
                          </>
                        ) : (
                          <em>Closed</em>
                        )}
                        <Toggle
                          checked={values[2]}
                          onChange={(v) => setHour(day, 2, v)}
                        />
                      </div>
                    ))}
                    <button className="holiday-btn">＋ Add Holiday</button>
                  </section>
                </div>

                <section className="settings-card preferences-card">
                  <div className="card-heading">
                    <h3>Preferences</h3>
                    <p>
                      Manage your communication and notification preferences.
                    </p>
                  </div>
                  <div className="preference-grid">
                    {[
                      [
                        "email",
                        "Email Notifications",
                        "Receive important updates on your email",
                        FiMail,
                      ],
                      [
                        "whatsapp",
                        "WhatsApp Notifications",
                        "Receive updates on WhatsApp",
                        FiMessageCircle,
                      ],
                      [
                        "lead",
                        "Lead Notifications",
                        "Get notified for new leads & enquiries",
                        FiUsers,
                      ],
                      [
                        "sms",
                        "SMS Notifications",
                        "Receive important updates on your phone",
                        FiMessageCircle,
                      ],
                      [
                        "browser",
                        "Browser Notifications",
                        "Receive notifications on your browser",
                        FiBell,
                      ],
                      [
                        "review",
                        "Review Notifications",
                        "Get notified for new reviews",
                        FiCheckCircle,
                      ],
                      [
                        "marketing",
                        "Marketing Emails",
                        "Receive offers and marketing emails",
                        FiSendIcon,
                      ],
                      [
                        "weekly",
                        "Weekly Summary",
                        "Receive weekly performance summary",
                        FiBarChartIcon,
                      ],
                      [
                        "payment",
                        "Payment Notifications",
                        "Get notified for payments & invoices",
                        FiCreditCard,
                      ],
                    ].map(([key, name, desc, Icon]) => (
                      <div className="preference-item" key={key}>
                        <div className="pref-icon">
                          <Icon />
                        </div>
                        <div>
                          <b>{name}</b>
                          <small>{desc}</small>
                        </div>
                        <Toggle
                          checked={!!settings.preferences[key]}
                          onChange={(v) => setPref(key, v)}
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    className="green-save preference-save"
                    onClick={save}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Preferences"}
                  </button>
                </section>
                {message && <div className="save-message">{message}</div>}
              </>
            )}
          </main>
        </div>
      </div>
    </DashboardLayout>
  );
}

// Lightweight aliases keep the page independent of additional icon packages.
function FiSendIcon() {
  return <FiMessageCircle />;
}
function FiBarChartIcon() {
  return <FiSliders />;
}
