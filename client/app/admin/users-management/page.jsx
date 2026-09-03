"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  MoreVertical,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Plus,
  Eye,
  Pencil,
  Trash2,
  UserRound,
  Users,
  UserCheck,
  UserPlus,
  UserX,
  Trash,
  CalendarDays,
  Download,
  Columns3,
  ChevronUp,
  Mail,
  Phone,
} from "lucide-react";

import AdminShell from "../../../components/AdminShell";

import {
  getAdminUsers,
  toggleAdminUserStatus,
  deleteAdminUser,
} from "../../../services/adminUserService";

import "./users-management.css";

function getUserId(user) {
  return user?._id || user?.id || user?.userId || "";
}

function getUserName(user) {
  return (
    user?.name ||
    user?.fullName ||
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
    user?.username ||
    "Unknown User"
  );
}

function getEmail(user) {
  return user?.email || user?.emailAddress || "-";
}

function getPhone(user) {
  return user?.phone || user?.mobile || user?.phoneNumber || "-";
}

function getRole(user) {
  const role = user?.role || user?.userType || user?.accountType || "User";

  const normalized = String(role).toLowerCase();

  if (normalized === "admin") return "Admin";
  if (normalized.includes("business") || normalized === "businessowner") {
    return "Business Owner";
  }

  return "User";
}

function getStatus(user) {
  if (
    user?.isDeleted === true ||
    String(user?.status || "").toLowerCase() === "deleted"
  ) {
    return "Deleted";
  }

  if (
    user?.isBlocked === true ||
    String(user?.status || "").toLowerCase() === "blocked"
  ) {
    return "Blocked";
  }

  if (
    user?.isActive === false ||
    String(user?.status || "").toLowerCase() === "inactive"
  ) {
    return "Inactive";
  }

  return "Active";
}

function getDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);

  if (!parts.length) return "U";

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function UsersManagementPage() {
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [dateFilter, setDateFilter] = useState("All Time");

  const [openMenu, setOpenMenu] = useState(null);

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadUsers = useCallback(async () => {
    try {
      setError("");

      const result = await getAdminUsers();

      const received =
        result?.data?.users || result?.users || result?.data || [];

      setUsers(Array.isArray(received) ? received : []);
    } catch (err) {
      console.error("Admin Users Error:", err);
      setError(err?.message || "Unable to load users.");
      setUsers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((user) => {
      const name = getUserName(user).toLowerCase();
      const email = getEmail(user).toLowerCase();
      const phone = getPhone(user).toLowerCase();
      const role = getRole(user);
      const status = getStatus(user);

      const matchesSearch =
        !term ||
        name.includes(term) ||
        email.includes(term) ||
        phone.includes(term);

      const matchesRole = roleFilter === "All Roles" || role === roleFilter;

      const matchesStatus =
        statusFilter === "All Status" || status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / rowsPerPage));

  const safePage = Math.min(page, totalPages);

  const paginatedUsers = filteredUsers.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage,
  );

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, statusFilter, dateFilter]);

  const activeUsers = users.filter(
    (user) => getStatus(user) === "Active",
  ).length;

  const blockedUsers = users.filter(
    (user) => getStatus(user) === "Blocked",
  ).length;

  const deletedUsers = users.filter(
    (user) => getStatus(user) === "Deleted",
  ).length;

  const newUsers = users.filter((user) => {
    const value =
      user?.createdAt ||
      user?.created_at ||
      user?.registeredAt ||
      user?.createdDate;

    if (!value) return false;

    const created = new Date(value);

    if (Number.isNaN(created.getTime())) return false;

    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

    return created.getTime() >= thirtyDaysAgo;
  }).length;

  async function handleToggle(user) {
    const id = getUserId(user);

    if (!id) {
      alert("User ID is missing.");
      return;
    }

    try {
      const currentStatus = getStatus(user);
      const isActive = currentStatus !== "Active";

      await toggleAdminUserStatus(id, isActive);

      setOpenMenu(null);
      await loadUsers();
    } catch (err) {
      console.error(err);
      alert(err?.message || "Unable to update user.");
    }
  }

  async function handleDelete(user) {
    const id = getUserId(user);

    if (!id) {
      alert("User ID is missing.");
      return;
    }

    const name = getUserName(user);

    const confirmed = window.confirm(
      `Are you sure you want to delete ${name}?`,
    );

    if (!confirmed) return;

    try {
      await deleteAdminUser(id);

      setOpenMenu(null);
      await loadUsers();
    } catch (err) {
      console.error(err);
      alert(err?.message || "Unable to delete user.");
    }
  }

  function handleRefresh() {
    setRefreshing(true);
    loadUsers();
  }

  const firstRow =
    filteredUsers.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;

  const lastRow = Math.min(safePage * rowsPerPage, filteredUsers.length);

  return (
    <AdminShell>
      <div className="users-page">
        {/* HEADER */}
        <div className="users-page-header">
          <div>
            <div className="breadcrumb">
              <span>Dashboard</span>
              <ChevronRight size={14} />
              <strong>User Management</strong>
            </div>

            <h1>User Management</h1>

            <p>Manage all platform users, view details, and control access.</p>
          </div>

          <button
            className="refresh-button"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={17} className={refreshing ? "spin" : ""} />
            Refresh
          </button>
        </div>

        {/* STATISTICS */}
        <section className="user-stat-grid">
          <StatCard
            icon={<Users size={26} />}
            iconClass="blue"
            title="Total Users"
            value={users.length.toLocaleString()}
            footer={
              <>
                <span className="green-text">↗ 12.5%</span>
                <span>vs last 30 days</span>
              </>
            }
          />

          <StatCard
            icon={<UserCheck size={26} />}
            iconClass="green"
            title="Active Users"
            value={activeUsers.toLocaleString()}
            footer={
              <>
                <span className="green-text">
                  {users.length
                    ? ((activeUsers / users.length) * 100).toFixed(1)
                    : 0}
                  %
                </span>
                <span>of total users</span>
              </>
            }
          />

          <StatCard
            icon={<UserPlus size={26} />}
            iconClass="orange"
            title="New Users (30 Days)"
            value={newUsers.toLocaleString()}
            footer={
              <>
                <span className="green-text">↗ 10.8%</span>
                <span>vs last 30 days</span>
              </>
            }
          />

          <StatCard
            icon={<UserX size={26} />}
            iconClass="red"
            title="Blocked Users"
            value={blockedUsers.toLocaleString()}
            footer={
              <>
                <span className="red-text">
                  {users.length
                    ? ((blockedUsers / users.length) * 100).toFixed(1)
                    : 0}
                  %
                </span>
                <span>of total users</span>
              </>
            }
          />

          <StatCard
            icon={<Trash size={25} />}
            iconClass="purple"
            title="Deleted Users"
            value={deletedUsers.toLocaleString()}
            footer={
              <>
                <span className="purple-text">
                  {users.length
                    ? ((deletedUsers / users.length) * 100).toFixed(1)
                    : 0}
                  %
                </span>
                <span>of total users</span>
              </>
            }
          />
        </section>

        {/* FILTERS */}
        <section className="filters-card">
          <div className="search-box">
            <Search size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name, email or phone..."
            />
          </div>

          <FilterSelect
            label="Role"
            value={roleFilter}
            options={["All Roles", "User", "Business Owner", "Admin"]}
            onChange={setRoleFilter}
          />

          <FilterSelect
            label="Status"
            value={statusFilter}
            options={["All Status", "Active", "Blocked", "Inactive", "Deleted"]}
            onChange={setStatusFilter}
          />

          <div className="date-filter">
            <label>Joined Date</label>

            <button>
              <span>{dateFilter}</span>
              <CalendarDays size={16} />
            </button>
          </div>

          <button className="more-filter-button">
            <SlidersHorizontal size={17} />
            More Filters
          </button>

          <button className="add-user-button">
            <Plus size={18} />
            Add User
          </button>
        </section>

        {/* TABLE */}
        <section className="users-table-card">
          <div className="table-top">
            <div>
              <h2>
                All Users <span>({filteredUsers.length.toLocaleString()})</span>
              </h2>
            </div>

            <div className="table-tools">
              <button className="outline-tool">
                <Download size={16} />
                Export
                <ChevronDown size={15} />
              </button>

              <button className="outline-tool">
                <Columns3 size={16} />
                Columns
              </button>
            </div>
          </div>

          {error && <div className="error-banner">{error}</div>}

          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th className="checkbox-column">
                    <input type="checkbox" />
                  </th>

                  <th>User</th>
                  <th>Email / Phone</th>
                  <th>Role</th>
                  <th>Status</th>

                  <th>
                    <span className="sortable-heading">
                      Joined Date
                      <ChevronUp size={13} />
                    </span>
                  </th>

                  <th>
                    <span className="sortable-heading">
                      Last Active
                      <ChevronUp size={13} />
                    </span>
                  </th>

                  <th className="actions-column">Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="loading-row">
                      Loading users...
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-row">
                      No users found
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user, index) => {
                    const id = getUserId(user);
                    const name = getUserName(user);
                    const email = getEmail(user);
                    const phone = getPhone(user);
                    const role = getRole(user);
                    const status = getStatus(user);

                    const joined =
                      user?.createdAt || user?.created_at || user?.registeredAt;

                    const lastActive =
                      user?.lastActiveAt || user?.lastLogin || user?.updatedAt;

                    return (
                      <tr key={id || index}>
                        <td className="checkbox-column">
                          <input type="checkbox" />
                        </td>

                        <td>
                          <div className="user-cell">
                            <div className="avatar">
                              {user?.profileImage || user?.avatar ? (
                                <img
                                  src={user.profileImage || user.avatar}
                                  alt={name}
                                />
                              ) : (
                                <span>{getInitials(name)}</span>
                              )}
                            </div>

                            <div>
                              <strong>{name}</strong>
                              <small>
                                ID: {id ? String(id).slice(-8) : "—"}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="contact-cell">
                            <span>
                              <Mail size={15} />
                              {email}
                            </span>

                            <span>
                              <span className="phone-icon">☎</span>
                              {phone}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`role-badge ${role
                              .toLowerCase()
                              .replace(/\s+/g, "-")}`}
                          >
                            {role}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${status.toLowerCase()}`}
                          >
                            <i />
                            {status}
                          </span>
                        </td>

                        <td>
                          <div className="date-cell">
                            <strong>{getDate(joined)}</strong>
                            <small>{getTime(joined)}</small>
                          </div>
                        </td>

                        <td>
                          <div className="date-cell">
                            <strong>{getDate(lastActive)}</strong>
                            <small>{getTime(lastActive)}</small>
                          </div>
                        </td>

                        <td className="actions-column">
                          <div className="row-actions">
                            <button title="View user" className="icon-action">
                              <Eye size={17} />
                            </button>

                            <button title="Edit user" className="icon-action">
                              <Pencil size={17} />
                            </button>

                            <div className="action-menu-wrapper">
                              <button
                                className="icon-action"
                                onClick={() =>
                                  setOpenMenu(openMenu === id ? null : id)
                                }
                              >
                                <MoreVertical size={18} />
                              </button>

                              {openMenu === id && (
                                <div className="action-menu">
                                  <button onClick={() => handleToggle(user)}>
                                    <UserRound size={16} />
                                    {status === "Active"
                                      ? "Deactivate"
                                      : "Activate"}
                                  </button>

                                  <button
                                    className="delete-action"
                                    onClick={() => handleDelete(user)}
                                  >
                                    <Trash2 size={16} />
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="pagination">
            <div className="pagination-info">
              Showing {firstRow} to {lastRow} of{" "}
              {filteredUsers.length.toLocaleString()} users
            </div>

            <div className="pagination-controls">
              <button
                disabled={safePage === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft size={17} />
              </button>

              {[1, 2, 3].map((number) => (
                <button
                  key={number}
                  className={safePage === number ? "active" : ""}
                  disabled={number > totalPages}
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              ))}

              {totalPages > 4 && (
                <>
                  <span className="pagination-dots">...</span>

                  <button
                    onClick={() => setPage(totalPages)}
                    className={safePage === totalPages ? "active" : ""}
                  >
                    {totalPages}
                  </button>
                </>
              )}

              <button
                disabled={safePage >= totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
              >
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="rows-selector">
              <span>Rows per page</span>

              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>

              <ChevronDown size={15} />
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

function StatCard({ icon, iconClass, title, value, footer }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${iconClass}`}>{icon}</div>

      <div className="stat-content">
        <span className="stat-title">{title}</span>
        <strong className="stat-value">{value}</strong>

        <div className="stat-footer">{footer}</div>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <div className="filter-select">
      <label>{label}</label>

      <div className="select-wrapper">
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>

        <ChevronDown size={16} />
      </div>
    </div>
  );
}
