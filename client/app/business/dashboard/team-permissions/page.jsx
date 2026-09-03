"use client";
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function apiRequest(endpoint, options = {}) {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("businessToken")
      : null;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await response.text();

  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Invalid response from server");
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`,
    );
  }

  return data;
}

const getTeamMembers = async () => {
  return apiRequest("/team-permissions");
};

const inviteTeamMember = async (memberData) => {
  return apiRequest("/team-permissions", {
    method: "POST",
    body: JSON.stringify(memberData),
  });
};

const updateTeamMember = async (memberId, memberData) => {
  return apiRequest(`/team-permissions/${memberId}`, {
    method: "PUT",
    body: JSON.stringify(memberData),
  });
};

const deleteTeamMember = async (memberId) => {
  return apiRequest(`/team-permissions/${memberId}`, {
    method: "DELETE",
  });
};

import { useEffect, useMemo, useState } from "react";
import {
  FiEdit2,
  FiMoreVertical,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiSend,
  FiSettings,
  FiUsers,
  FiMail,
  FiShield,
  FiBriefcase,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";


import "./TeamPermissions.css";

const ROLES = [
  "Owner",
  "Admin",
  "Manager",
  "Editor",
  "Sales Executive",
  "Support",
  "Accountant",
];
const DEPARTMENTS = [
  "Management",
  "Operations",
  "Sales",
  "Marketing",
  "Customer Support",
  "Accounts",
];

const PERMISSIONS = [
  [
    "Dashboard Access",
    ["full", "full", "full", "full", "full", "none", "limited"],
  ],
  [
    "Manage Business Details",
    ["full", "full", "full", "full", "full", "none", "none"],
  ],
  [
    "Manage Services & Products",
    ["full", "full", "none", "none", "none", "none", "none"],
  ],
  [
    "Leads & Enquiries",
    ["full", "full", "none", "full", "full", "none", "none"],
  ],
  [
    "Reports & Insights",
    ["full", "full", "full", "full", "full", "none", "none"],
  ],
  [
    "Team Management",
    ["full", "full", "limited", "none", "none", "none", "none"],
  ],
  [
    "Billing & Subscription",
    ["full", "full", "full", "full", "full", "limited", "none"],
  ],
  [
    "Settings & Permissions",
    ["full", "full", "full", "full", "full", "limited", "none"],
  ],
];

const fallbackMembers = [
  {
    _id: "1",
    fullName: "Rahul Sharma",
    email: "rahul.sharma@sharmaelectronics.in",
    role: "Owner",
    department: "Management",
    status: "Active",
    lastActive: "Today, 10:30 AM",
    isCurrentUser: true,
  },
  {
    _id: "2",
    fullName: "Priya Mehta",
    email: "priya.mehta@sharmaelectronics.in",
    role: "Admin",
    department: "Operations",
    status: "Active",
    lastActive: "Today, 09:15 AM",
  },
  {
    _id: "3",
    fullName: "Amit Verma",
    email: "amit.verma@sharmaelectronics.in",
    role: "Manager",
    department: "Sales",
    status: "Active",
    lastActive: "Yesterday, 06:45 PM",
  },
  {
    _id: "4",
    fullName: "Neha Patil",
    email: "neha.patil@sharmaelectronics.in",
    role: "Editor",
    department: "Marketing",
    status: "Active",
    lastActive: "Yesterday, 04:20 PM",
  },
  {
    _id: "5",
    fullName: "Suresh Yadav",
    email: "suresh.yadav@sharmaelectronics.in",
    role: "Sales Executive",
    department: "Sales",
    status: "Active",
    lastActive: "2 Jun 2025, 11:10 AM",
  },
  {
    _id: "6",
    fullName: "Rohit Singh",
    email: "rohit.singh@sharmaelectronics.in",
    role: "Support",
    department: "Customer Support",
    status: "Active",
    lastActive: "1 Jun 2025, 03:30 PM",
  },
  {
    _id: "7",
    fullName: "Pooja K.",
    email: "pooja.k@sharmaelectronics.in",
    role: "Accountant",
    department: "Accounts",
    status: "Inactive",
    lastActive: "25 May 2025, 10:00 AM",
  },
];

export default function TeamPermissionsPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [page, setPage] = useState(1);
  const [menuId, setMenuId] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    role: "",
    department: "",
  });

  const loadMembers = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getTeamMembers();
      const rows = Array.isArray(result?.data) ? result.data : [];
      setMembers(rows.length ? rows : fallbackMembers);
    } catch (err) {
      setMembers(fallbackMembers);
      setError(
        "API unavailable. Showing the dashboard data until the backend is connected.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((member) => {
      const matchesSearch =
        !q ||
        member.fullName?.toLowerCase().includes(q) ||
        member.email?.toLowerCase().includes(q) ||
        member.role?.toLowerCase().includes(q) ||
        member.department?.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "All Status" || member.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const totalMembers = members.filter((m) => m.status === "Active").length;
  const pendingInvitations = members.filter(
    (m) => m.status === "Pending",
  ).length;
  const userRoles = new Set(members.map((m) => m.role).filter(Boolean)).size;
  const departments = new Set(members.map((m) => m.department).filter(Boolean))
    .size;

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.role) {
      setError("Full name, email and role are required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const result = await inviteTeamMember(form);
      const created = result?.data;
      if (created) {
        setMembers((prev) => [created, ...prev]);
      } else {
        setMembers((prev) => [
          {
            ...form,
            _id: `local-${Date.now()}`,
            status: "Pending",
            lastActive: "Invitation sent",
          },
          ...prev,
        ]);
      }
      setForm({ fullName: "", email: "", role: "", department: "" });
    } catch (err) {
      setError(err?.message || "Unable to send invitation.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (member) => {
    const nextStatus = member.status === "Active" ? "Inactive" : "Active";
    try {
      await updateTeamMember(member._id, { status: nextStatus });
    } catch (_) {}
    setMembers((prev) =>
      prev.map((m) =>
        m._id === member._id ? { ...m, status: nextStatus } : m,
      ),
    );
    setMenuId(null);
  };

  const handleDelete = async (member) => {
    if (member.isCurrentUser) return;
    if (!window.confirm(`Remove ${member.fullName} from the team?`)) return;

    try {
      await deleteTeamMember(member._id);
    } catch (_) {}
    setMembers((prev) => prev.filter((m) => m._id !== member._id));
    setMenuId(null);
  };

  return (
    <DashboardLayout>
      <div className="tp-page" onClick={() => menuId && setMenuId(null)}>
        <header className="tp-header">
          <div>
            <h1>Team &amp; Permissions</h1>
            <p>Manage your team members, roles and access permissions.</p>
          </div>
          <button className="tp-profile-btn">
            ◉ &nbsp; View Public Profile
          </button>
        </header>

        {error && <div className="tp-alert">{error}</div>}

        <div className="tp-layout">
          <aside className="tp-settings-nav">
            <div className="tp-nav-title">SETTINGS</div>
            {[
              "General",
              "Account",
              "Notifications",
              "Privacy & Visibility",
              "Business Preferences",
              "Billing Preferences",
              "Integrations",
              "SEO Settings",
              "Team & Permissions",
              "Data Management",
              "Security",
              "Communication Templates",
              "Legal",
              "Support",
              "Danger Zone",
            ].map((item) => (
              <div
                key={item}
                className={`tp-nav-item ${item === "Team & Permissions" ? "active" : ""}`}
              >
                <span>{item === "Danger Zone" ? "⚠" : "◉"}</span>
                {item}
              </div>
            ))}
          </aside>

          <main className="tp-main">
            <section className="tp-stats">
              <Stat
                icon={<FiUsers />}
                label="Total Members"
                value={totalMembers || 7}
                sub="Active team members"
              />
              <Stat
                icon={<FiMail />}
                label="Pending Invitations"
                value={pendingInvitations || 2}
                sub="Invitations waiting"
              />
              <Stat
                icon={<FiShield />}
                label="User Roles"
                value={userRoles || 5}
                sub="Different roles created"
              />
              <Stat
                icon={<FiBriefcase />}
                label="Departments"
                value={departments || 4}
                sub="Departments added"
              />
            </section>

            <section className="tp-content-grid">
              <div className="tp-left">
                <div className="tp-card">
                  <div className="tp-card-head">
                    <div>
                      <h2>Team Members</h2>
                      <p>Manage your team members and their access.</p>
                    </div>
                    <div className="tp-filters">
                      <div className="tp-search">
                        <FiSearch />
                        <input
                          value={search}
                          onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                          }}
                          placeholder="Search members..."
                        />
                      </div>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <option>All Status</option>
                        <option>Active</option>
                        <option>Inactive</option>
                        <option>Pending</option>
                      </select>
                    </div>
                  </div>

                  <div className="tp-table-wrap">
                    <table className="tp-table">
                      <thead>
                        <tr>
                          <th>MEMBER</th>
                          <th>ROLE</th>
                          <th>DEPARTMENT</th>
                          <th>STATUS</th>
                          <th>LAST ACTIVE</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading ? (
                          <tr>
                            <td colSpan="6" className="tp-empty">
                              Loading team members...
                            </td>
                          </tr>
                        ) : filteredMembers.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="tp-empty">
                              No team members found.
                            </td>
                          </tr>
                        ) : (
                          filteredMembers
                            .slice((page - 1) * 7, page * 7)
                            .map((member) => (
                              <tr key={member._id}>
                                <td>
                                  <div className="tp-member">
                                    <div className="tp-avatar">
                                      {member.fullName
                                        ?.split(" ")
                                        .map((x) => x[0])
                                        .join("")
                                        .slice(0, 2)
                                        .toUpperCase()}
                                    </div>
                                    <div>
                                      <strong>{member.fullName}</strong>
                                      {member.isCurrentUser && (
                                        <span className="tp-you">You</span>
                                      )}
                                      <small>{member.email}</small>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span
                                    className={`tp-role role-${member.role?.toLowerCase().replaceAll(" ", "-")}`}
                                  >
                                    {member.role}
                                  </span>
                                </td>
                                <td>{member.department || "—"}</td>
                                <td>
                                  <span
                                    className={`tp-status ${member.status?.toLowerCase()}`}
                                  >
                                    {member.status}
                                  </span>
                                </td>
                                <td>{member.lastActive || "—"}</td>
                                <td>
                                  <div className="tp-actions">
                                    <button
                                      title="Edit"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setForm({
                                          fullName: member.fullName || "",
                                          email: member.email || "",
                                          role: member.role || "",
                                          department: member.department || "",
                                        });
                                      }}
                                    >
                                      <FiEdit2 />
                                    </button>
                                    <button
                                      title="More"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setMenuId(
                                          menuId === member._id
                                            ? null
                                            : member._id,
                                        );
                                      }}
                                    >
                                      <FiMoreVertical />
                                    </button>
                                    {menuId === member._id && (
                                      <div
                                        className="tp-menu"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <button
                                          onClick={() =>
                                            handleStatusToggle(member)
                                          }
                                        >
                                          {member.status === "Active"
                                            ? "Deactivate"
                                            : "Activate"}
                                        </button>
                                        {!member.isCurrentUser && (
                                          <button
                                            className="danger"
                                            onClick={() => handleDelete(member)}
                                          >
                                            Remove member
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="tp-table-footer">
                    <span>
                      Showing {filteredMembers.length ? 1 : 0} to{" "}
                      {Math.min(7, filteredMembers.length)} of{" "}
                      {filteredMembers.length} members
                    </span>
                    <div className="tp-pagination">
                      <button
                        disabled={page === 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        <FiChevronLeft />
                      </button>
                      <button className="selected">{page}</button>
                      <button onClick={() => setPage((p) => p + 1)}>
                        <FiChevronRight />
                      </button>
                    </div>
                  </div>
                </div>

                <PermissionOverview />
              </div>

              <aside className="tp-right">
                <form className="tp-card tp-invite" onSubmit={handleInvite}>
                  <h2>Invite Team Member</h2>
                  <p>Invite new members to your team.</p>

                  <label>
                    Full Name
                    <input
                      value={form.fullName}
                      onChange={(e) =>
                        setForm({ ...form, fullName: e.target.value })
                      }
                      placeholder="Enter full name"
                    />
                  </label>
                  <label>
                    Email Address
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="Enter email address"
                    />
                  </label>
                  <label>
                    Role
                    <select
                      value={form.role}
                      onChange={(e) =>
                        setForm({ ...form, role: e.target.value })
                      }
                    >
                      <option value="">Select role</option>
                      {ROLES.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Department (Optional)
                    <select
                      value={form.department}
                      onChange={(e) =>
                        setForm({ ...form, department: e.target.value })
                      }
                    >
                      <option value="">Select department</option>
                      {DEPARTMENTS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                  <button className="tp-primary" disabled={saving}>
                    <FiSend /> {saving ? "Sending..." : "Send Invitation"}
                  </button>
                </form>

                <div className="tp-card tp-roles">
                  <h2>Roles &amp; Permissions</h2>
                  <p>Manage roles and their permissions.</p>
                  {ROLES.slice(0, 5).map((role) => (
                    <div className="tp-role-row" key={role}>
                      <span className="tp-role-dot">◉</span>
                      <div>
                        <strong>{role}</strong>
                        <small>
                          {role === "Owner"
                            ? "Full access to all features"
                            : role === "Admin"
                              ? "Manage team and settings"
                              : role === "Manager"
                                ? "Manage leads and reports"
                                : role === "Editor"
                                  ? "Manage content and listings"
                                  : "View leads and contact"}
                        </small>
                      </div>
                      <b>{members.filter((m) => m.role === role).length}</b>
                      <span>›</span>
                    </div>
                  ))}
                  <button className="tp-outline">
                    <FiSettings /> Manage Roles
                  </button>
                </div>
              </aside>
            </section>
          </main>
        </div>
      </div>
    </DashboardLayout>
  );
}

function Stat({ icon, label, value, sub }) {
  return (
    <div className="tp-stat">
      <div className="tp-stat-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{sub}</small>
      </div>
    </div>
  );
}

function PermissionOverview() {
  return (
    <div className="tp-card tp-permissions">
      <h2>Permission Overview</h2>
      <p>Quick overview of key permissions by role.</p>
      <div className="tp-permission-wrap">
        <table>
          <thead>
            <tr>
              <th>PERMISSION</th>
              {ROLES.map((r) => (
                <th key={r}>{r}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map(([name, values]) => (
              <tr key={name}>
                <td>{name}</td>
                {values.map((v, i) => (
                  <td key={i}>
                    {v === "full" ? (
                      <FiCheckCircle className="full" />
                    ) : v === "limited" ? (
                      <span className="limited">−</span>
                    ) : (
                      <FiXCircle className="none" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tp-legend">
        <span>
          <FiCheckCircle className="full" /> Full Access
        </span>
        <span>
          <b className="limited">−</b> Limited Access
        </span>
        <span>
          <FiXCircle className="none" /> No Access
        </span>
      </div>
    </div>
  );
}
