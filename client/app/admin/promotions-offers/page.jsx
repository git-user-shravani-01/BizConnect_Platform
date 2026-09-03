"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  MoreVertical,
  Tag,
  PlayCircle,
  CalendarDays,
  Clock3,
  Ticket,
  IndianRupee,
  Users,
  Package,
  Wrench,
  X,
  RefreshCw,
  Trash2,
  PauseCircle,
  Copy,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Megaphone,
} from "lucide-react";
import AdminShell from "../../../components/AdminShell";
import {
  getAdminPromotions,
  updateAdminPromotionStatus,
  deleteAdminPromotion,
  duplicateAdminPromotion,
  createAdminPromotion,
  updateAdminPromotion,
} from "../../../services/adminPromotionService";
import "./promotions-offers.css";

const PAGE_SIZE = 8;

const TABS = [
  ["all", "All"],
  ["Active", "Active"],
  ["Scheduled", "Scheduled"],
  ["Completed", "Expired"],
  ["Draft", "Draft"],
];

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const number = (value) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const dateText = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatus = (promotion) => {
  const raw = String(promotion?.status || "Draft").trim();
  return raw === "Completed" ? "Expired" : raw;
};

const getType = (promotion) => {
  if (promotion?.promotionType) return promotion.promotionType;
  const objective = String(promotion?.objective || "").toLowerCase();
  return objective.includes("offer") ? "Offer" : "Discount";
};

const getTarget = (promotion) => {
  if (promotion?.target) return promotion.target;
  const placements = Array.isArray(promotion?.placements)
    ? promotion.placements
    : [];
  const text = placements
    .map((p) => `${p?.name || ""} ${p?.placementId || ""}`)
    .join(" ")
    .toLowerCase();
  if (text.includes("product")) return "Product";
  if (text.includes("service")) return "Service";
  return "All";
};

const getBusinessName = (promotion) => {
  if (promotion?.businessName && promotion.businessName !== "Business") {
    return promotion.businessName;
  }
  if (promotion?.business?.name) return promotion.business.name;
  if (promotion?.business?.businessName) return promotion.business.businessName;
  return "Business";
};

const getDateRange = (promotion) => {
  if (promotion?.customStart || promotion?.customEnd) {
    return `${dateText(promotion.customStart)} – ${dateText(promotion.customEnd)}`;
  }
  return `${dateText(promotion?.createdAt)} – ${dateText(promotion?.updatedAt)}`;
};

function statusClass(status) {
  const s = String(status || "").toLowerCase();
  if (s === "active") return "status-active";
  if (s === "scheduled" || s === "pending payment") return "status-scheduled";
  if (s === "completed" || s === "expired" || s === "cancelled")
    return "status-expired";
  return "status-draft";
}

function TargetIcon({ target }) {
  const value = String(target || "").toLowerCase();
  if (value.includes("product")) return <Package size={15} />;
  if (value.includes("service")) return <Wrench size={15} />;
  return <Users size={15} />;
}

function normalizeResponse(result) {
  const data = result?.data || {};
  return {
    promotions: Array.isArray(data)
      ? data
      : Array.isArray(data.promotions)
        ? data.promotions
        : [],
    stats: data?.stats || result?.stats || {},
    filters: data?.filters || result?.filters || { businesses: [] },
    pagination: data?.pagination || result?.pagination || {},
  };
}

export default function AdminPromotionsOffersPage() {
  const [promotions, setPromotions] = useState([]);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({ businesses: [] });
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [target, setTarget] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editingSaving, setEditingSaving] = useState(false);
  const [form, setForm] = useState({
    business: "",
    campaignName: "",
    objective: "Discount",
    duration: 30,
    budget: 0,
    gst: 0,
    grandTotal: 0,
    status: "Draft",
  });

  const load = useCallback(
    async (refresh = false) => {
      try {
        if (refresh) setRefreshing(true);
        else setLoading(true);

        setError("");

        const result = await getAdminPromotions({
          search,
          type,
          target,
          status,
          page,
          limit: PAGE_SIZE,
        });

        if (!result?.success) {
          throw new Error(result?.message || "Unable to load promotions.");
        }

        const normalized = normalizeResponse(result);
        setPromotions(normalized.promotions);
        setStats(normalized.stats);
        setFilters(normalized.filters);

        const pages =
          normalized.pagination?.totalPages ||
          Math.ceil(
            Number(
              normalized.pagination?.total || normalized.promotions.length || 0,
            ) / PAGE_SIZE,
          ) ||
          1;

        setTotalPages(Math.max(Number(pages) || 1, 1));

        // IMPORTANT: do not update selected here.
        // Updating selected inside the fetch callback caused a fetch loop/blinking UI.
      } catch (err) {
        console.error("Admin promotions load error:", err);
        setError(err?.message || "Unable to load promotions.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, type, target, status, page],
  );

  useEffect(() => {
    load(false);
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, type, target, status]);

  useEffect(() => {
    if (!selected) return;
    const fresh = promotions.find(
      (item) => String(item._id) === String(selected._id),
    );
    if (fresh && fresh !== selected) setSelected(fresh);
    if (!fresh) setSelected(null);
  }, [promotions]); // intentionally not dependent on selected

  useEffect(() => {
    const close = () => setMenuId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  const activeTab = status === "all" ? "all" : status;

  const handleTab = (value) => {
    setStatus(value);
    setPage(1);
  };

  const selectPromotion = (promotion) => {
    setSelected(promotion);
    setMenuId(null);
  };

  const handleStatus = async (promotion, nextStatus) => {
    try {
      setMenuId(null);
      const result = await updateAdminPromotionStatus(
        promotion._id,
        nextStatus,
      );
      if (!result?.success)
        throw new Error(result?.message || "Status update failed.");
      setNotice(`Promotion ${nextStatus.toLowerCase()} successfully.`);
      await load(true);
    } catch (err) {
      setError(err?.message || "Unable to update promotion.");
    }
  };

  const handleDelete = async (promotion) => {
    setMenuId(null);
    if (
      !window.confirm(`Delete "${promotion.campaignName || promotion.title}"?`)
    )
      return;

    try {
      const result = await deleteAdminPromotion(promotion._id);
      if (!result?.success)
        throw new Error(result?.message || "Delete failed.");
      if (String(selected?._id) === String(promotion._id)) setSelected(null);
      setNotice("Promotion deleted successfully.");
      await load(true);
    } catch (err) {
      setError(err?.message || "Unable to delete promotion.");
    }
  };

  const handleDuplicate = async (promotion) => {
    try {
      setMenuId(null);
      const result = await duplicateAdminPromotion(promotion._id);
      if (!result?.success)
        throw new Error(result?.message || "Duplicate failed.");
      setNotice("Promotion duplicated successfully.");
      await load(true);
    } catch (err) {
      setError(err?.message || "Unable to duplicate promotion.");
    }
  };

  const openEdit = (promotion) => {
    setMenuId(null);
    setEditing(promotion);
    setShowEdit(true);
  };

  const submitEdit = async (event) => {
    event.preventDefault();
    if (!editing) return;

    if (!editing.business || !String(editing.campaignName || "").trim()) {
      setError("Business and promotion name are required.");
      return;
    }

    try {
      setEditingSaving(true);
      setError("");

      const budget = Number(editing.budget) || 0;
      const gst = Number(editing.gst) || 0;
      const payload = {
        business: editing.business,
        campaignName: String(editing.campaignName).trim(),
        objective: editing.objective || "Discount",
        duration: Number(editing.duration) || 1,
        customStart: editing.customStart || "",
        customEnd: editing.customEnd || "",
        budget,
        gst,
        grandTotal: budget + gst,
        status: editing.status || "Draft",
      };

      const result = await updateAdminPromotion(
        editing._id || editing.id,
        payload,
      );
      if (!result?.success) {
        throw new Error(result?.message || "Unable to update promotion.");
      }

      setShowEdit(false);
      setEditing(null);
      setNotice("Promotion updated successfully.");
      await load(true);
    } catch (err) {
      setError(err?.message || "Unable to update promotion.");
    } finally {
      setEditingSaving(false);
    }
  };

  const submitCreate = async (event) => {
    event.preventDefault();

    if (!form.business || !form.campaignName.trim()) {
      setError("Business and promotion name are required.");
      return;
    }

    try {
      setCreating(true);
      setError("");

      const budget = Number(form.budget) || 0;
      const gst = Number(form.gst) || 0;

      const result = await createAdminPromotion({
        ...form,
        campaignName: form.campaignName.trim(),
        duration: Number(form.duration) || 1,
        budget,
        gst,
        grandTotal: Number(form.grandTotal) || budget + gst,
      });

      if (!result?.success)
        throw new Error(result?.message || "Unable to create promotion.");

      setShowCreate(false);
      setForm({
        business: "",
        campaignName: "",
        objective: "Discount",
        duration: 30,
        budget: 0,
        gst: 0,
        grandTotal: 0,
        status: "Draft",
      });
      setNotice("Promotion created successfully.");
      await load(true);
    } catch (err) {
      setError(err?.message || "Unable to create promotion.");
    } finally {
      setCreating(false);
    }
  };

  const statCards = [
    {
      title: "Total Promotions",
      value: stats.total ?? stats.totalPromotions ?? 0,
      icon: Tag,
      tone: "green",
      note: `${number(stats.active ?? stats.activePromotions)} active`,
    },
    {
      title: "Active Promotions",
      value: stats.active ?? stats.activePromotions ?? 0,
      icon: PlayCircle,
      tone: "green",
      note: "Currently running",
    },
    {
      title: "Scheduled",
      value: stats.scheduled ?? stats.scheduledPromotions ?? 0,
      icon: CalendarDays,
      tone: "blue",
      note: "Upcoming campaigns",
    },
    {
      title: "Expired",
      value: stats.expired ?? stats.expiredPromotions ?? 0,
      icon: Clock3,
      tone: "red",
      note: "Completed campaigns",
    },
    {
      title: "Total Redemptions",
      value: stats.redemptions ?? stats.totalRedemptions ?? 0,
      icon: Ticket,
      tone: "purple",
      note: "Recorded in database",
    },
    {
      title: "Total Revenue (Offers)",
      value: money(stats.revenue ?? stats.totalRevenue ?? 0),
      icon: IndianRupee,
      tone: "orange",
      note: "Promotion value",
    },
  ];

  const businesses = Array.isArray(filters?.businesses)
    ? filters.businesses
    : [];

  return (
    <AdminShell>
      <div className="promotions-page">
        <div className="promotions-header">
          <div>
            <div className="promotions-breadcrumb">
              <span>Dashboard</span>
              <b>›</b>
              <strong>Promotions &amp; Offers</strong>
            </div>
            <h1>Promotions &amp; Offers</h1>
            <p>
              Create, manage and monitor promotions, offers and discounts for
              businesses, services and products.
            </p>
          </div>

          <button
            className="create-promotion-btn"
            onClick={() => setShowCreate(true)}
          >
            <Plus size={18} /> Create New Promotion
          </button>
        </div>

        {error && (
          <div className="promotion-notice error">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}

        {notice && (
          <div className="promotion-notice success">
            <CheckCircle2 size={17} />
            <span>{notice}</span>
            <button onClick={() => setNotice("")}>
              <X size={15} />
            </button>
          </div>
        )}

        <section className="promotion-stats-grid">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <article className="promotion-stat-card" key={card.title}>
                <div className={`promotion-stat-icon ${card.tone}`}>
                  <Icon size={22} />
                </div>
                <div className="promotion-stat-content">
                  <span>{card.title}</span>
                  <strong>{card.value}</strong>
                  <small>{card.note}</small>
                </div>
              </article>
            );
          })}
        </section>

        <section className="promotion-workspace">
          <div className="promotion-main">
            <div className="promotion-tabs">
              {TABS.map(([value, label]) => {
                const count =
                  value === "all"
                    ? (stats.total ?? stats.totalPromotions)
                    : value === "Active"
                      ? (stats.active ?? stats.activePromotions)
                      : value === "Scheduled"
                        ? (stats.scheduled ?? stats.scheduledPromotions)
                        : value === "Completed"
                          ? (stats.expired ?? stats.expiredPromotions)
                          : (stats.draft ?? stats.draftPromotions);

                return (
                  <button
                    key={value}
                    className={activeTab === value ? "active" : ""}
                    onClick={() => handleTab(value)}
                  >
                    {label}
                    {count !== undefined ? ` (${number(count)})` : ""}
                  </button>
                );
              })}
            </div>

            <div className="promotion-filters">
              <div className="promotion-search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search promotion title, business, type..."
                />
              </div>

              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="all">All Types</option>
                <option value="Discount">Discount</option>
                <option value="Offer">Offer</option>
              </select>

              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                <option value="all">All Targets</option>
                <option value="Service">Services</option>
                <option value="Product">Products</option>
                <option value="All">All</option>
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Expired</option>
                <option value="Draft">Draft</option>
              </select>

              <button
                className="filter-reset"
                onClick={() => {
                  setSearch("");
                  setType("all");
                  setTarget("all");
                  setStatus("all");
                  setPage(1);
                }}
              >
                <RefreshCw size={15} /> Reset
              </button>
            </div>

            <div className="promotion-table-wrap">
              {loading ? (
                <div className="promotion-empty">
                  <RefreshCw className="spin" size={25} />
                  <span>Loading promotions...</span>
                </div>
              ) : promotions.length === 0 ? (
                <div className="promotion-empty">
                  <Megaphone size={34} />
                  <strong>No promotions found</strong>
                  <span>Create a promotion or change your filters.</span>
                </div>
              ) : (
                <table className="promotion-table">
                  <thead>
                    <tr>
                      <th className="check-col">
                        <input type="checkbox" aria-label="Select all" />
                      </th>
                      <th>Promotion / Offer</th>
                      <th>Type</th>
                      <th>Target</th>
                      <th>Valid Period</th>
                      <th>Status</th>
                      <th>Redemptions</th>
                      <th>Impressions</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promotions.map((promotion) => {
                      const pStatus = getStatus(promotion);
                      const pType = getType(promotion);
                      const pTarget = getTarget(promotion);
                      const title =
                        promotion.campaignName ||
                        promotion.title ||
                        "Untitled Promotion";
                      const businessName = getBusinessName(promotion);

                      return (
                        <tr
                          key={promotion._id || promotion.id}
                          className={
                            selected?._id === promotion._id
                              ? "selected-row"
                              : ""
                          }
                          onClick={() => selectPromotion(promotion)}
                        >
                          <td onClick={(e) => e.stopPropagation()}>
                            <input type="checkbox" />
                          </td>
                          <td>
                            <div className="promotion-name-cell">
                              <div className="promotion-thumb">
                                <Tag size={18} />
                              </div>
                              <div>
                                <strong>{title}</strong>
                                <span>{businessName}</span>
                                {promotion.objective && (
                                  <small>{promotion.objective}</small>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="type-badge">{pType}</span>
                            <small className="cell-sub">
                              {promotion.objective || "Promotion"}
                            </small>
                          </td>
                          <td>
                            <div className="target-cell">
                              <TargetIcon target={pTarget} />
                              <div>
                                <strong>{pTarget}</strong>
                                <small>
                                  {pTarget === "All"
                                    ? "All categories"
                                    : pTarget}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <strong className="date-strong">
                              {getDateRange(promotion)}
                            </strong>
                            <small className="cell-sub">
                              {promotion.duration || 0} days
                            </small>
                          </td>
                          <td>
                            <span
                              className={`status-badge ${statusClass(pStatus)}`}
                            >
                              <span />
                              {pStatus}
                            </span>
                          </td>
                          <td>
                            <strong>{number(promotion.redemptions)}</strong>
                            <small className="cell-sub">
                              {promotion.redemptionRate
                                ? `${promotion.redemptionRate}%`
                                : "0%"}
                            </small>
                          </td>
                          <td>
                            <strong>{number(promotion.impressions)}</strong>
                          </td>
                          <td onClick={(e) => e.stopPropagation()}>
                            <div className="action-buttons">
                              <button
                                title="View"
                                onClick={() => selectPromotion(promotion)}
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                title="Edit"
                                onClick={() => openEdit(promotion)}
                              >
                                <Pencil size={16} />
                              </button>
                              <div className="menu-wrap">
                                <button
                                  title="More"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setMenuId(
                                      menuId === promotion._id
                                        ? null
                                        : promotion._id,
                                    );
                                  }}
                                >
                                  <MoreVertical size={17} />
                                </button>
                                {menuId === promotion._id && (
                                  <div
                                    className="action-menu"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {pStatus !== "Active" && (
                                      <button
                                        onClick={() =>
                                          handleStatus(promotion, "Active")
                                        }
                                      >
                                        <PlayCircle size={15} /> Activate
                                      </button>
                                    )}
                                    {pStatus === "Active" && (
                                      <button
                                        onClick={() =>
                                          handleStatus(promotion, "Draft")
                                        }
                                      >
                                        <PauseCircle size={15} /> Pause
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleDuplicate(promotion)}
                                    >
                                      <Copy size={15} /> Duplicate
                                    </button>
                                    <button
                                      className="danger"
                                      onClick={() => handleDelete(promotion)}
                                    >
                                      <Trash2 size={15} /> Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="promotion-pagination">
              <span>
                Showing {promotions.length ? (page - 1) * PAGE_SIZE + 1 : 0} to{" "}
                {Math.min(
                  page * PAGE_SIZE,
                  (page - 1) * PAGE_SIZE + promotions.length,
                )}{" "}
                of{" "}
                {number(
                  stats.total ?? stats.totalPromotions ?? promotions.length,
                )}{" "}
                promotions
              </span>
              <div>
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="page-current">{page}</span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          <aside className={`promotion-details ${selected ? "open" : ""}`}>
            {!selected ? (
              <div className="details-placeholder">
                <Tag size={38} />
                <h3>Promotion Details</h3>
                <p>Select a promotion from the table to view its details.</p>
              </div>
            ) : (
              <>
                <div className="details-header">
                  <div>
                    <span
                      className={`status-badge ${statusClass(getStatus(selected))}`}
                    >
                      {getStatus(selected)}
                    </span>
                    <h2>
                      {selected.campaignName || selected.title || "Promotion"}
                    </h2>
                    <p>{getBusinessName(selected)}</p>
                  </div>
                  <button onClick={() => setSelected(null)}>
                    <X size={19} />
                  </button>
                </div>

                <div className="details-section">
                  <h3>Overview</h3>
                  <dl>
                    <div>
                      <dt>Type</dt>
                      <dd>{getType(selected)}</dd>
                    </div>
                    <div>
                      <dt>Objective</dt>
                      <dd>{selected.objective || "—"}</dd>
                    </div>
                    <div>
                      <dt>Target</dt>
                      <dd>{getTarget(selected)}</dd>
                    </div>
                    <div>
                      <dt>Duration</dt>
                      <dd>{selected.duration || 0} days</dd>
                    </div>
                    <div>
                      <dt>Valid Period</dt>
                      <dd>{getDateRange(selected)}</dd>
                    </div>
                    <div>
                      <dt>Created</dt>
                      <dd>{dateText(selected.createdAt)}</dd>
                    </div>
                  </dl>
                </div>

                {selected.targetAudience && (
                  <div className="details-section">
                    <h3>Target Audience</h3>
                    <dl>
                      {Object.entries(selected.targetAudience).map(
                        ([key, value]) => (
                          <div key={key}>
                            <dt>{key.replace(/([A-Z])/g, " $1")}</dt>
                            <dd>
                              {Array.isArray(value)
                                ? value.join(", ")
                                : String(value || "—")}
                            </dd>
                          </div>
                        ),
                      )}
                    </dl>
                  </div>
                )}

                <div className="details-section">
                  <h3>Financials</h3>
                  <dl>
                    <div>
                      <dt>Budget</dt>
                      <dd>{money(selected.budget)}</dd>
                    </div>
                    <div>
                      <dt>GST</dt>
                      <dd>{money(selected.gst)}</dd>
                    </div>
                    <div>
                      <dt>Grand Total</dt>
                      <dd className="total-value">
                        {money(selected.grandTotal)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="details-section performance-grid">
                  <div>
                    <span>Redemptions</span>
                    <strong>{number(selected.redemptions)}</strong>
                  </div>
                  <div>
                    <span>Impressions</span>
                    <strong>{number(selected.impressions)}</strong>
                  </div>
                  <div>
                    <span>Revenue</span>
                    <strong>{money(selected.revenueGenerated)}</strong>
                  </div>
                </div>
              </>
            )}
          </aside>
        </section>

        {showEdit && editing && (
          <div
            className="promotion-modal-backdrop"
            onMouseDown={() => !editingSaving && setShowEdit(false)}
          >
            <form
              className="promotion-modal"
              onSubmit={submitEdit}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div>
                  <h2>Edit Promotion</h2>
                  <p>Update this promotion and save it to the database.</p>
                </div>
                <button
                  type="button"
                  onClick={() => !editingSaving && setShowEdit(false)}
                >
                  <X />
                </button>
              </div>

              <div className="modal-grid">
                <label>
                  Business
                  <select
                    value={editing.business || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, business: e.target.value })
                    }
                    required
                  >
                    <option value="">Select business</option>
                    {businesses.map((b) => {
                      const id = b._id || b.id || b.value;
                      const name =
                        b.name || b.businessName || b.label || "Business";
                      return (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      );
                    })}
                  </select>
                </label>

                <label>
                  Promotion Name
                  <input
                    value={editing.campaignName || editing.title || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, campaignName: e.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  Objective
                  <select
                    value={editing.objective || "Discount"}
                    onChange={(e) =>
                      setEditing({ ...editing, objective: e.target.value })
                    }
                  >
                    <option>Discount</option>
                    <option>More Enquiries</option>
                    <option>Offer</option>
                  </select>
                </label>

                <label>
                  Duration (days)
                  <input
                    type="number"
                    min="1"
                    value={editing.duration ?? 1}
                    onChange={(e) =>
                      setEditing({ ...editing, duration: e.target.value })
                    }
                  />
                </label>

                <label>
                  Start Date
                  <input
                    type="date"
                    value={editing.customStart || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, customStart: e.target.value })
                    }
                  />
                </label>

                <label>
                  End Date
                  <input
                    type="date"
                    value={editing.customEnd || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, customEnd: e.target.value })
                    }
                  />
                </label>

                <label>
                  Budget
                  <input
                    type="number"
                    min="0"
                    value={editing.budget ?? 0}
                    onChange={(e) =>
                      setEditing({ ...editing, budget: e.target.value })
                    }
                  />
                </label>

                <label>
                  GST
                  <input
                    type="number"
                    min="0"
                    value={editing.gst ?? 0}
                    onChange={(e) =>
                      setEditing({ ...editing, gst: e.target.value })
                    }
                  />
                </label>

                <label>
                  Status
                  <select
                    value={editing.status || "Draft"}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value })
                    }
                  >
                    <option>Draft</option>
                    <option>Pending Payment</option>
                    <option>Active</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </label>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => !editingSaving && setShowEdit(false)}
                >
                  Cancel
                </button>
                <button
                  className="create-promotion-btn"
                  disabled={editingSaving}
                >
                  {editingSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {showCreate && (
          <div
            className="promotion-modal-backdrop"
            onMouseDown={() => !creating && setShowCreate(false)}
          >
            <form
              className="promotion-modal"
              onSubmit={submitCreate}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div>
                  <h2>Create New Promotion</h2>
                  <p>Add a promotion directly to the database.</p>
                </div>
                <button type="button" onClick={() => setShowCreate(false)}>
                  <X />
                </button>
              </div>
              <div className="modal-grid">
                <label>
                  Business
                  <select
                    value={form.business}
                    onChange={(e) =>
                      setForm({ ...form, business: e.target.value })
                    }
                    required
                  >
                    <option value="">Select business</option>
                    {businesses.map((b) => {
                      const id = b._id || b.id || b.value;
                      const name =
                        b.name || b.businessName || b.label || "Business";
                      return (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      );
                    })}
                  </select>
                </label>
                <label>
                  Promotion Name
                  <input
                    value={form.campaignName}
                    onChange={(e) =>
                      setForm({ ...form, campaignName: e.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Objective
                  <select
                    value={form.objective}
                    onChange={(e) =>
                      setForm({ ...form, objective: e.target.value })
                    }
                  >
                    <option>Discount</option>
                    <option>More Enquiries</option>
                    <option>Offer</option>
                  </select>
                </label>
                <label>
                  Duration (days)
                  <input
                    type="number"
                    min="1"
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                  />
                </label>
                <label>
                  Budget
                  <input
                    type="number"
                    min="0"
                    value={form.budget}
                    onChange={(e) =>
                      setForm({ ...form, budget: e.target.value })
                    }
                  />
                </label>
                <label>
                  GST
                  <input
                    type="number"
                    min="0"
                    value={form.gst}
                    onChange={(e) => setForm({ ...form, gst: e.target.value })}
                  />
                </label>
                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option>Draft</option>
                    <option>Pending Payment</option>
                    <option>Active</option>
                  </select>
                </label>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button className="create-promotion-btn" disabled={creating}>
                  {creating ? "Creating..." : "Create Promotion"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
