"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import "./audit.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const API_URL = `${API_BASE}/api/admin/audit-logs`;

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [selectedLog, setSelectedLog] = useState(null);

  // =====================================================
  // TOKEN
  // =====================================================

  const getToken = () => {
    if (typeof window === "undefined") return "";

    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      sessionStorage.getItem("token") ||
      sessionStorage.getItem("accessToken") ||
      ""
    );
  };

  // =====================================================
  // FETCH AUDIT LOGS
  // =====================================================

  const fetchLogs = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = getToken();

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {}),
        },
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || `Unable to load audit logs (${response.status})`,
        );
      }

      const receivedLogs =
        result.data?.auditLogs ||
        result.data?.logs ||
        result.auditLogs ||
        result.logs ||
        result.data ||
        [];

      setLogs(Array.isArray(receivedLogs) ? receivedLogs : []);
    } catch (err) {
      console.error("Audit logs error:", err);
      setError(err.message || "Failed to load audit logs.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // =====================================================
  // INITIAL LOAD + AUTO REFRESH
  // =====================================================

  useEffect(() => {
    fetchLogs();

    const interval = setInterval(() => {
      fetchLogs(true);
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchLogs]);

  // =====================================================
  // FILTERS
  // =====================================================

  const actions = useMemo(() => {
    return [
      ...new Set(
        logs
          .map((log) => String(log.action || "").toUpperCase())
          .filter(Boolean),
      ),
    ];
  }, [logs]);

  const roles = useMemo(() => {
    return [
      ...new Set(
        logs
          .map((log) => String(log.performedByRole || "").toLowerCase())
          .filter(Boolean),
      ),
    ];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return logs.filter((log) => {
      const searchableText = [
        log.action,
        log.description,
        log.performedByName,
        log.performedByRole,
        log.ipAddress,
        log.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchableText.includes(query);

      const matchesAction =
        actionFilter === "ALL" ||
        String(log.action || "").toUpperCase() === actionFilter;

      const matchesRole =
        roleFilter === "ALL" ||
        String(log.performedByRole || "").toLowerCase() ===
          roleFilter.toLowerCase();

      return matchesSearch && matchesAction && matchesRole;
    });
  }, [logs, search, actionFilter, roleFilter]);

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalEvents = logs.length;

  const loginCount = logs.filter(
    (log) => String(log.action || "").toUpperCase() === "LOGIN",
  ).length;

  const logoutCount = logs.filter(
    (log) => String(log.action || "").toUpperCase() === "LOGOUT",
  ).length;

  const failedCount = logs.filter(
    (log) => String(log.action || "").toUpperCase() === "LOGIN_FAILED",
  ).length;

  // =====================================================
  // HELPERS
  // =====================================================

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const getActionClass = (action) => {
    const value = String(action || "").toUpperCase();

    if (value === "LOGIN") return "audit-action login";
    if (value === "LOGOUT") return "audit-action logout";
    if (value === "LOGIN_FAILED") return "audit-action failed";
    if (value.includes("DELETE")) return "audit-action delete";
    if (value.includes("CREATE")) return "audit-action create";
    if (value.includes("UPDATE")) return "audit-action update";

    return "audit-action default";
  };

  const getRoleClass = (role) => {
    const value = String(role || "").toLowerCase();

    if (value === "admin") return "audit-role admin";
    if (value === "business") return "audit-role business";

    if (value === "customer" || value === "user") {
      return "audit-role customer";
    }

    return "audit-role default";
  };

  const getActionIcon = (action) => {
    const value = String(action || "").toUpperCase();

    if (value === "LOGIN") return "↗";
    if (value === "LOGOUT") return "↙";
    if (value === "LOGIN_FAILED") return "!";
    if (value.includes("DELETE")) return "×";
    if (value.includes("CREATE")) return "+";
    if (value.includes("UPDATE")) return "↻";

    return "•";
  };

  const getUserName = (log) => {
    return (
      log.performedByName ||
      log.user ||
      log.email ||
      log.metadata?.identity ||
      "Unknown User"
    );
  };

  const clearFilters = () => {
    setSearch("");
    setActionFilter("ALL");
    setRoleFilter("ALL");
  };

  // =====================================================
  // EXPORT CSV
  // =====================================================

  const exportCSV = () => {
    if (!filteredLogs.length) return;

    const headers = [
      "Date & Time",
      "Action",
      "Description",
      "User",
      "Role",
      "Category",
      "IP Address",
    ];

    const rows = filteredLogs.map((log) => [
      formatDate(log.createdAt || log.timestamp),
      log.action || "",
      log.description || "",
      getUserName(log),
      log.performedByRole || "",
      log.category || "",
      log.ipAddress || "",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? "");
            return `"${text.replace(/"/g, '""')}"`;
          })
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `bizconnect-audit-logs-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="audit-page">
      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className="audit-header">
        <div>
          <div className="audit-breadcrumb">
            Administration <span>/</span> Audit Logs
          </div>

          <div className="audit-title-row">
            <div className="audit-title-icon">
              <span>◉</span>
            </div>

            <div>
              <h1>Audit Logs</h1>

              <p>
                Monitor authentication and administrative activity across
                BizConnect India.
              </p>
            </div>
          </div>
        </div>

        <div className="audit-header-actions">
          <button
            className="audit-refresh-button"
            onClick={() => fetchLogs(true)}
            disabled={refreshing}
          >
            <span className={refreshing ? "audit-spin" : ""}>↻</span>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            className="audit-export-button"
            onClick={exportCSV}
            disabled={!filteredLogs.length}
          >
            ↓ Export CSV
          </button>
        </div>
      </div>

      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div className="audit-stats-grid">
        <div className="audit-stat-card">
          <div className="audit-stat-icon total">◈</div>

          <div>
            <span>Total Events</span>
            <strong>{totalEvents}</strong>
            <small>All recorded activities</small>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon login">↗</div>

          <div>
            <span>Successful Logins</span>
            <strong>{loginCount}</strong>
            <small>Successful authentication</small>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon logout">↙</div>

          <div>
            <span>Logouts</span>
            <strong>{logoutCount}</strong>
            <small>Completed sessions</small>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon failed">!</div>

          <div>
            <span>Failed Attempts</span>
            <strong>{failedCount}</strong>
            <small>Authentication failures</small>
          </div>
        </div>
      </div>

      {/* =================================================
          MAIN AUDIT CARD
      ================================================= */}

      <div className="audit-main-card">
        <div className="audit-card-heading">
          <div>
            <h2>System Activity</h2>
            <p>Real-time record of user, business and admin activity.</p>
          </div>

          <div className="audit-live">
            <span></span>
            Live
          </div>
        </div>

        {/* TOOLBAR */}

        <div className="audit-toolbar">
          <div className="audit-search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search user, action, IP address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="audit-search-clear"
              >
                ×
              </button>
            )}
          </div>

          <div className="audit-filter-group">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              <option value="ALL">All Actions</option>

              {actions.map((action) => (
                <option key={action} value={action}>
                  {action.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>

              {roles.map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>

            {(search || actionFilter !== "ALL" || roleFilter !== "ALL") && (
              <button className="audit-clear-button" onClick={clearFilters}>
                Clear
              </button>
            )}
          </div>
        </div>

        {/* RESULT BAR */}

        <div className="audit-result-bar">
          <span>
            Showing <strong>{filteredLogs.length}</strong> of{" "}
            <strong>{logs.length}</strong> events
          </span>

          <span className="audit-auto-refresh">
            Auto-refreshing every 10 seconds
          </span>
        </div>

        {/* ERROR */}

        {error && (
          <div className="audit-error-box">
            <div className="audit-error-icon">!</div>

            <div>
              <strong>Unable to load audit logs</strong>
              <p>{error}</p>
            </div>

            <button onClick={() => fetchLogs()}>Try Again</button>
          </div>
        )}

        {/* LOADING */}

        {loading ? (
          <div className="audit-loading">
            <div className="audit-loader"></div>
            <strong>Loading audit activity...</strong>
            <span>Fetching the latest records.</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="audit-empty">
            <div className="audit-empty-icon">◈</div>

            <h3>No audit logs found</h3>

            <p>No activity matches your current search or filters.</p>

            {(search || actionFilter !== "ALL" || roleFilter !== "ALL") && (
              <button onClick={clearFilters}>Clear Filters</button>
            )}
          </div>
        ) : (
          <div className="audit-table-container">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>ACTIVITY</th>
                  <th>USER</th>
                  <th>ROLE</th>
                  <th>DATE & TIME</th>
                  <th>IP ADDRESS</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log, index) => {
                  const userName = getUserName(log);

                  return (
                    <tr
                      key={log._id || `${log.action}-${log.createdAt}-${index}`}
                    >
                      {/* ACTIVITY */}

                      <td>
                        <div className="audit-activity-cell">
                          <div
                            className={`audit-activity-icon ${String(
                              log.action || "",
                            ).toLowerCase()}`}
                          >
                            {getActionIcon(log.action)}
                          </div>

                          <div>
                            <span className={getActionClass(log.action)}>
                              {String(log.action || "UNKNOWN").replaceAll(
                                "_",
                                " ",
                              )}
                            </span>

                            <p>
                              {log.description || "System activity recorded"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* USER */}

                      <td>
                        <div className="audit-user-cell">
                          <div className="audit-avatar">
                            {userName.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{userName}</strong>

                            {log.performedBy && (
                              <small>
                                ID: {String(log.performedBy).slice(-8)}
                              </small>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* ROLE */}

                      <td>
                        <span className={getRoleClass(log.performedByRole)}>
                          {log.performedByRole || "Unknown"}
                        </span>
                      </td>

                      {/* DATE */}

                      <td>
                        <div className="audit-date">
                          {formatDate(log.createdAt || log.timestamp)}
                        </div>
                      </td>

                      {/* IP */}

                      <td>
                        <code>{log.ipAddress || "—"}</code>
                      </td>

                      {/* VIEW */}

                      <td>
                        <button
                          className="audit-view-button"
                          onClick={() => setSelectedLog(log)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* FOOTER */}

        {!loading && filteredLogs.length > 0 && (
          <div className="audit-table-footer">
            <span>
              {filteredLogs.length} record
              {filteredLogs.length !== 1 ? "s" : ""} displayed
            </span>

            <span>Latest records appear automatically.</span>
          </div>
        )}
      </div>

      {/* =================================================
          DETAILS MODAL
      ================================================= */}

      {selectedLog && (
        <div
          className="audit-modal-overlay"
          onClick={() => setSelectedLog(null)}
        >
          <div className="audit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="audit-modal-header">
              <div>
                <span>Audit Event Details</span>

                <h2>
                  {String(selectedLog.action || "Audit Event").replaceAll(
                    "_",
                    " ",
                  )}
                </h2>
              </div>

              <button
                className="audit-modal-close"
                onClick={() => setSelectedLog(null)}
              >
                ×
              </button>
            </div>

            <div className="audit-modal-body">
              <div className="audit-detail-highlight">
                <div
                  className={`audit-detail-icon ${String(
                    selectedLog.action || "",
                  ).toLowerCase()}`}
                >
                  {getActionIcon(selectedLog.action)}
                </div>

                <div>
                  <strong>
                    {selectedLog.description || "System activity recorded"}
                  </strong>

                  <span>
                    {formatDate(selectedLog.createdAt || selectedLog.timestamp)}
                  </span>
                </div>
              </div>

              <div className="audit-detail-grid">
                <div>
                  <label>User</label>
                  <p>{getUserName(selectedLog)}</p>
                </div>

                <div>
                  <label>Role</label>
                  <p>{selectedLog.performedByRole || "Unknown"}</p>
                </div>

                <div>
                  <label>Category</label>
                  <p>{selectedLog.category || "—"}</p>
                </div>

                <div>
                  <label>Section</label>
                  <p>{selectedLog.section || "—"}</p>
                </div>

                <div>
                  <label>IP Address</label>
                  <p>{selectedLog.ipAddress || "—"}</p>
                </div>

                <div>
                  <label>Event</label>
                  <p>
                    {selectedLog.metadata?.event || selectedLog.action || "—"}
                  </p>
                </div>

                <div className="audit-detail-full">
                  <label>User Agent</label>
                  <p className="audit-break">{selectedLog.userAgent || "—"}</p>
                </div>
              </div>

              {selectedLog.changes &&
                Object.keys(selectedLog.changes).length > 0 && (
                  <div className="audit-json-section">
                    <label>Changes</label>

                    <pre>{JSON.stringify(selectedLog.changes, null, 2)}</pre>
                  </div>
                )}

              {selectedLog.metadata &&
                Object.keys(selectedLog.metadata).length > 0 && (
                  <div className="audit-json-section">
                    <label>Metadata</label>

                    <pre>{JSON.stringify(selectedLog.metadata, null, 2)}</pre>
                  </div>
                )}
            </div>

            <div className="audit-modal-footer">
              <button onClick={() => setSelectedLog(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
