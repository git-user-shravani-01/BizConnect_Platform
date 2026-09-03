"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Filter,
  MoreVertical,
  Plus,
  RotateCcw,
  Search,
  WalletCards,
} from "lucide-react";
import AdminShell from "../../../components/AdminShell";
import {
  getPaymentDashboard,
  createAdminSubscription,
  exportPaymentTransactions,
} from "../../../services/adminPaymentSubscriptionService";
import "./payments-subscriptions.css";

const TABS = [
  "Transactions",
  "Subscriptions",
  "Plans & Pricing",
  "Invoices",
  "Refunds",
  "Payment Methods",
  "Coupons",
  "Payment Settings",
];

const PAGE_SIZE_OPTIONS = [10, 20, 50];

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function shortDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function shortTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Status({ children }) {
  return (
    <span className={`ps-status ${String(children).toLowerCase()}`}>
      {children}
    </span>
  );
}

function TypeBadge({ children }) {
  const cls = String(children).toLowerCase().replace(/\s+/g, "-");
  return <span className={`ps-type ${cls}`}>{children}</span>;
}

function Metric({ icon, title, value, change, tone = "" }) {
  return (
    <div className="ps-metric">
      <div className={`ps-metric-icon ${tone}`}>{icon}</div>
      <div className="ps-metric-copy">
        <div className="ps-metric-title">{title}</div>
        <div className="ps-metric-value">{value}</div>
        <div
          className={`ps-metric-change ${String(change).startsWith("↓") ? "down" : ""}`}
        >
          {change}
        </div>
      </div>
    </div>
  );
}

export default function PaymentsSubscriptionsPage() {
  const [activeTab, setActiveTab] = useState("Transactions");
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({});
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All Status");
  const [type, setType] = useState("All Types");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getPaymentDashboard({
        page,
        limit,
        search: query,
        status,
        type,
        tab: activeTab,
      });
      setRows(result?.data || []);
      setSummary(result?.stats || {});
      setCounts(result?.counts || {});
    } catch (e) {
      setError(e?.message || "Unable to load payment data.");
    } finally {
      setLoading(false);
    }
  }, [page, limit, query, status, type, activeTab]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Number(summary.totalPages || 1));

  const filteredRows = useMemo(() => rows, [rows]);

  const resetFilters = () => {
    setQuery("");
    setStatus("All Status");
    setType("All Types");
    setPage(1);
  };

  const exportReport = async () => {
    try {
      const blob = await exportPaymentTransactions({
        search: query,
        status,
        type,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "bizconnect-payment-transactions.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e?.message || "Export failed.");
    }
  };

  const createSubscription = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await createAdminSubscription({
        customerName: form.get("customerName"),
        customerType: form.get("customerType"),
        plan: form.get("plan"),
        amount: Number(form.get("amount")),
        paymentMethod: form.get("paymentMethod"),
      });
      setShowNew(false);
      setPage(1);
      await load();
    } catch (e) {
      setError(e?.message || "Could not create subscription.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      <div className="payments-page">
        <div className="ps-heading">
          <div>
            <h1>Payments &amp; Subscriptions</h1>
            <p>
              Manage all transactions, subscriptions, plans and billing
              activities.
            </p>
          </div>
          <div className="ps-heading-actions">
            <button className="ps-btn secondary" onClick={exportReport}>
              <Download size={16} /> Export Report
            </button>
            <button className="ps-btn primary" onClick={() => setShowNew(true)}>
              <Plus size={17} /> New Subscription
            </button>
          </div>
        </div>

        <div className="ps-metrics">
          <Metric
            tone="green"
            icon={<span>₹</span>}
            title="Total Revenue"
            value={money(summary.totalRevenue)}
            change="↑ 18.7%  vs last 30 days"
          />
          <Metric
            tone="blue"
            icon={<WalletCards size={20} />}
            title="Total Transactions"
            value={(summary.totalTransactions || 0).toLocaleString("en-IN")}
            change="↑ 16.2%  vs last 30 days"
          />
          <Metric
            tone="orange"
            icon={<WalletCards size={20} />}
            title="Active Subscriptions"
            value={(summary.activeSubscriptions || 0).toLocaleString("en-IN")}
            change="↑ 14.3%  vs last 30 days"
          />
          <Metric
            tone="purple"
            icon={<Plus size={20} />}
            title="New Subscriptions"
            value={(summary.newSubscriptions || 0).toLocaleString("en-IN")}
            change="↑ 12.6%  vs last 30 days"
          />
          <Metric
            tone="red"
            icon={<WalletCards size={20} />}
            title="Failed Transactions"
            value={(summary.failedTransactions || 0).toLocaleString("en-IN")}
            change="↓ 2.4%  vs last 30 days"
          />
          <Metric
            tone="teal"
            icon={<span>↗</span>}
            title="Refunds (This Month)"
            value={money(summary.refundsThisMonth)}
            change="↑ 6.4%  vs last 30 days"
          />
        </div>

        <div className="ps-layout">
          <section className="ps-main-card">
            <div className="ps-tabs">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  className={activeTab === tab ? "active" : ""}
                  onClick={() => {
                    setActiveTab(tab);
                    setPage(1);
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="ps-filters">
              <div className="ps-search">
                <Search size={16} />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by transaction ID, order ID, business, user..."
                />
              </div>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option>All Status</option>
                <option>Paid</option>
                <option>Pending</option>
                <option>Failed</option>
                <option>Refunded</option>
              </select>
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setPage(1);
                }}
              >
                <option>All Types</option>
                <option>Subscription</option>
                <option>Plan Upgrade</option>
                <option>Add On</option>
                <option>Refund</option>
              </select>
              <button className="ps-date">
                <CalendarDays size={15} /> 18 May – 17 Jun 2025
              </button>
              <button className="ps-filter-btn" onClick={load}>
                <Filter size={15} /> Filter
              </button>
              <button className="ps-reset" onClick={resetFilters}>
                <RotateCcw size={15} /> Reset
              </button>
            </div>

            {error && <div className="ps-error">{error}</div>}

            <div className="ps-table-wrap">
              <table className="ps-table">
                <thead>
                  <tr>
                    <th className="check">
                      <input type="checkbox" aria-label="Select all" />
                    </th>
                    <th>Transaction ID</th>
                    <th>Business / User</th>
                    <th>Type</th>
                    <th>Plan / Item</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment Method</th>
                    <th>Date &amp; Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="10" className="ps-empty">
                        Loading transactions…
                      </td>
                    </tr>
                  ) : filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="ps-empty">
                        No transactions found.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((tx) => (
                      <tr key={tx._id || tx.transactionId}>
                        <td className="check">
                          <input
                            type="checkbox"
                            aria-label={`Select ${tx.transactionId}`}
                          />
                        </td>
                        <td>
                          <button className="ps-id">
                            {tx.transactionId} ↗
                          </button>
                        </td>
                        <td>
                          <div className="ps-customer">
                            <div className="ps-avatar">
                              {String(tx.customerName || "?").charAt(0)}
                            </div>
                            <div>
                              <b>{tx.customerName}</b>
                              <small>{tx.location || "India"}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <TypeBadge>{tx.type}</TypeBadge>
                        </td>
                        <td>
                          <b>{tx.plan || "—"}</b>
                          <small className="ps-cell-sub">{tx.item || ""}</small>
                        </td>
                        <td>
                          <b>{money(tx.amount)}</b>
                        </td>
                        <td>
                          <Status>{tx.status}</Status>
                        </td>
                        <td>
                          <b>{tx.paymentMethod || "—"}</b>
                          <small className="ps-cell-sub">
                            {tx.paymentDetail || ""}
                          </small>
                        </td>
                        <td>
                          <b>{shortDate(tx.date)}</b>
                          <small className="ps-cell-sub">
                            {shortTime(tx.date)}
                          </small>
                        </td>
                        <td>
                          <div className="ps-row-actions">
                            <button title="View">
                              <Eye size={15} />
                            </button>
                            <button title="Download">
                              <Download size={15} />
                            </button>
                            <button title="More">
                              <MoreVertical size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="ps-pagination">
              <span>
                Showing {filteredRows.length ? (page - 1) * limit + 1 : 0} to{" "}
                {Math.min(
                  (page - 1) * limit + filteredRows.length,
                  Number(summary.total || 0),
                )}{" "}
                of {Number(summary.total || 0).toLocaleString("en-IN")}{" "}
                transactions
              </span>
              <div className="ps-pages">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                {[...Array(Math.min(totalPages, 4))].map((_, i) => (
                  <button
                    key={i}
                    className={page === i + 1 ? "current" : ""}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                {totalPages > 4 && (
                  <>
                    <span>…</span>
                    <button onClick={() => setPage(totalPages)}>
                      {totalPages}
                    </button>
                  </>
                )}
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <label>
                Rows per page{" "}
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  {PAGE_SIZE_OPTIONS.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <aside className="ps-side">
            <div className="ps-side-card">
              <div className="ps-side-title">
                <b>Revenue Overview</b>
                <select>
                  <option>This Month</option>
                  <option>Last Month</option>
                </select>
              </div>
              <div className="ps-side-total">
                Total Revenue<strong>{money(summary.totalRevenue)}</strong>
                <small>↑ 18.7% &nbsp; vs last month</small>
              </div>
              <div className="ps-spark">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="ps-revenue-grid">
                <div>
                  Subscription Revenue
                  <strong>{money(summary.subscriptionRevenue)}</strong>
                </div>
                <div>
                  Add-on<strong>{money(summary.addOnRevenue)}</strong>
                </div>
                <div>
                  One-time Revenue
                  <strong>{money(summary.oneTimeRevenue)}</strong>
                </div>
              </div>
            </div>

            <div className="ps-side-card">
              <div className="ps-side-title">
                <b>Recent Transactions</b>
                <button>View All</button>
              </div>
              {(summary.recent || []).map((tx) => (
                <div className="ps-recent" key={tx._id}>
                  <span>{tx.customerName}</span>
                  <b>{money(tx.amount)}</b>
                  <small>{shortDate(tx.date)}</small>
                  <Status>{tx.status}</Status>
                </div>
              ))}
            </div>

            <div className="ps-side-card">
              <div className="ps-side-title">
                <b>Payment Methods</b>
                <button>Manage</button>
              </div>
              {[
                "Razorpay",
                "UPI",
                "Cards (Visa, Mastercard)",
                "Net Banking",
                "Wallets",
              ].map((m, i) => (
                <div className="ps-method" key={m}>
                  <span>
                    {["◈", "⌁", "▱", "⌂", "▣"][i]} &nbsp; {m}
                  </span>
                  <button>{i === 0 ? "Default" : "Manage"}</button>
                </div>
              ))}
            </div>

            <div className="ps-side-card">
              <div className="ps-side-title">
                <b>Quick Actions</b>
              </div>
              <div className="ps-quick">
                <button onClick={() => setShowNew(true)}>
                  <Plus size={15} /> Create New Plan
                </button>
                <button>
                  <WalletCards size={15} /> View Invoices
                </button>
                <button>
                  <RotateCcw size={15} /> Refund Payment
                </button>
                <button onClick={exportReport}>
                  <Download size={15} /> Download Report
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showNew && (
        <div
          className="ps-modal-backdrop"
          onMouseDown={() => !saving && setShowNew(false)}
        >
          <form
            className="ps-modal"
            onSubmit={createSubscription}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="ps-modal-head">
              <h2>New Subscription</h2>
              <button type="button" onClick={() => setShowNew(false)}>
                ×
              </button>
            </div>
            <label>
              Business / User
              <input name="customerName" required placeholder="Customer name" />
            </label>
            <label>
              Customer Type
              <select name="customerType">
                <option>Business</option>
                <option>User</option>
              </select>
            </label>
            <label>
              Plan
              <input name="plan" required placeholder="Premium Business" />
            </label>
            <label>
              Amount
              <input
                name="amount"
                required
                type="number"
                min="0"
                placeholder="5999"
              />
            </label>
            <label>
              Payment Method
              <select name="paymentMethod">
                <option>Razorpay</option>
                <option>UPI</option>
                <option>Cards</option>
                <option>Net Banking</option>
              </select>
            </label>
            <button className="ps-btn primary" disabled={saving}>
              {saving ? "Saving…" : "Create Subscription"}
            </button>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
