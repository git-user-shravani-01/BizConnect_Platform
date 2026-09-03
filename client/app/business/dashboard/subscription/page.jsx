"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";
import {
  getSubscription,
  getInvoices,
  getPaymentMethods,
  updateAutoRenew,
  renewSubscription,
  changePlan,
  addPaymentMethod,
  deletePaymentMethod,
} from "@/services/subscriptionService";
import "./subscription.css";

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (u, l) =>
  Math.min(
    100,
    Math.round((Number(u || 0) / Math.max(Number(l || 1), 1)) * 100),
  );

export default function SubscriptionPage() {
  const [sub, setSub] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [s, i, p] = await Promise.all([
        getSubscription(),
        getInvoices(),
        getPaymentMethods(),
      ]);
      setSub(s.data);
      setInvoices(i.data || []);
      setMethods(p.data || []);
    } catch (e) {
      setMessage(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const billing = sub?.billing || {
    planAmount: 2499,
    gst: 449.82,
    totalAmount: 2948.82,
  };
  const usage = sub?.usage || {};

  const renew = async () => {
    setBusy(true);
    try {
      await renewSubscription();
      setMessage("Subscription renewed successfully.");
      await load();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleRenew = async () => {
    const next = !sub.subscription.autoRenew;
    try {
      await updateAutoRenew(next);
      setSub((v) => ({
        ...v,
        subscription: { ...v.subscription, autoRenew: next },
      }));
    } catch (e) {
      setMessage(e.message);
    }
  };

  const planChange = async () => {
    try {
      await changePlan("Premium Plan", 2499);
      setMessage("Plan updated successfully.");
      await load();
    } catch (e) {
      setMessage(e.message);
    }
  };

  const addDemoMethod = async () => {
    try {
      await addPaymentMethod({
        type: "Visa",
        label: "Visa ending in 4242",
        last4: "4242",
        expiry: "12/27",
        primary: methods.length === 0,
      });
      await load();
    } catch (e) {
      setMessage(e.message);
    }
  };

  const removeMethod = async (id) => {
    try {
      await deletePaymentMethod(id);
      await load();
    } catch (e) {
      setMessage(e.message);
    }
  };

  return (
    <DashboardLayout>
      <main className="subscription-page">
        <header className="sub-header">
          <div>
            <h1>Subscription & Billing</h1>
            <p>Manage your plans, payments and invoices.</p>
          </div>
          <button className="profile-btn">◉ &nbsp; View Public Profile</button>
        </header>

        {message && <div className="sub-message">{message}</div>}
        {loading ? (
          <div className="sub-loading">Loading subscription...</div>
        ) : (
          <>
            <section className="top-grid">
              <div className="card current-card">
                <div className="card-title">
                  <span className="round-icon">♔</span>
                  <div>
                    <small>Current Plan</small>
                    <h2>{sub?.subscription?.planName || "Premium Plan"}</h2>
                  </div>
                  <b className="active-pill">
                    {sub?.subscription?.status || "Active"}
                  </b>
                </div>
                <p>
                  Grow your business with premium visibility and advanced
                  features.
                </p>
                <div className="line" />
                <div className="detail-row">
                  ◷ <span>Valid Till</span>
                  <strong>
                    {new Date(
                      sub?.subscription?.validTill || Date.now(),
                    ).toLocaleDateString("en-GB")}{" "}
                  </strong>
                </div>
                <div className="detail-row">
                  ↻ <span>Auto Renew</span>
                  <strong className="green">
                    {sub?.subscription?.autoRenew ? "✓ ON" : "OFF"}
                  </strong>
                </div>
                <button className="outline-btn" onClick={planChange}>
                  Change Plan
                </button>
              </div>

              <div className="card">
                <div className="card-heading">
                  <h2>Plan Usage</h2>
                  <small>Resets monthly</small>
                </div>
                {Object.entries(usage).map(([key, value]) => (
                  <div className="usage-row" key={key}>
                    <div>
                      <span className="usage-name">
                        {key.replace(/([A-Z])/g, " $1")}
                      </span>
                      <b>
                        {value.used} / {value.limit}
                      </b>
                    </div>
                    <div className="bar">
                      <i
                        style={{ width: `${pct(value.used, value.limit)}%` }}
                      />
                    </div>
                    <small>{pct(value.used, value.limit)}%</small>
                  </div>
                ))}
              </div>

              <div className="card">
                <h2>Plan Benefits</h2>
                <ul className="benefits">
                  {(sub?.benefits || []).map((x, i) => (
                    <li key={i}>
                      ✓ <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card billing-card">
                <h2>Billing Summary</h2>
                <div className="bill-row">
                  <span>Plan Amount</span>
                  <b>{money(billing.planAmount)}</b>
                </div>
                <div className="bill-row">
                  <span>Tax (18% GST)</span>
                  <b>{money(billing.gst)}</b>
                </div>
                <hr />
                <div className="bill-row total">
                  <span>Total Amount</span>
                  <b>{money(billing.totalAmount)}</b>
                </div>
                <button className="renew-btn" disabled={busy} onClick={renew}>
                  {busy ? "Processing..." : "Renew Now"}
                </button>
                <div className="auto-row">
                  <span>♢ Auto Renewal</span>
                  <button onClick={toggleRenew}>
                    {sub?.subscription?.autoRenew ? "✓ Enabled" : "Enable"}
                  </button>
                </div>
              </div>
            </section>

            <section className="lower-grid">
              <div className="card invoices-card">
                <div className="tabs">
                  <b>Invoices</b>
                  <span>Payment History</span>
                  <span>Subscriptions</span>
                  <span>Billing Details</span>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>INVOICE ID</th>
                        <th>DATE</th>
                        <th>PLAN</th>
                        <th>PERIOD</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                        <th>INVOICE</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.length ? (
                        invoices.map((inv) => (
                          <tr key={inv._id}>
                            <td>{inv.invoiceId}</td>
                            <td>
                              {new Date(inv.date).toLocaleDateString("en-GB")}
                            </td>
                            <td>{inv.plan}</td>
                            <td>{inv.period}</td>
                            <td>{money(inv.amount)}</td>
                            <td>
                              <span className="paid">{inv.status}</span>
                            </td>
                            <td>▣ Download</td>
                            <td>⋮</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="8" className="empty">
                            No invoices yet. Renew the plan to create one.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card payment-card">
                <div className="card-heading">
                  <h2>Payment Methods</h2>
                  <button onClick={addDemoMethod}>＋ Add New</button>
                </div>
                {methods.map((m) => (
                  <div className="payment-method" key={m._id}>
                    <div>
                      <b>{m.type}</b>
                      <strong>{m.label}</strong>
                      <small>Expires {m.expiry}</small>
                    </div>
                    <button onClick={() => removeMethod(m._id)}>⋮</button>
                  </div>
                ))}
                {!methods.length && (
                  <p className="empty">No payment methods added.</p>
                )}
              </div>
            </section>

            <section className="help-banner">
              <div>
                <h2>Need a custom solution for your business?</h2>
                <p>
                  Upgrade to higher plans or contact our team for personalized
                  subscription packages.
                </p>
              </div>
              <button onClick={planChange}>View All Plans</button>
              <button className="renew-btn small" onClick={renew}>
                Contact Sales Team
              </button>
            </section>
          </>
        )}
      </main>
    </DashboardLayout>
  );
}
