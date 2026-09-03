"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  MessageSquare,
  Bell,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  BarChart3,
  Users,
  Store,
  SlidersHorizontal,
  Package,
  ClipboardList,
  Star,
  Folder,
  FileText,
  Tag,
  CreditCard,
  Settings,
  Headphones,
  ScrollText,
  ExternalLink,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import {
  redirectNonAdmin,
  logoutAdmin,
  getAdminIdentity,
} from "../lib/adminAuth";
import "./admin-shell.css";

const items = [
  ["Dashboard", "/admin/dashboard", BarChart3],
  ["Users Management", "/admin/users-management", Users],
  ["Businesses", "/admin/businesses", Store],
  ["Services", "/admin/services", SlidersHorizontal],
  ["Products", "/admin/products", Package],
  ["Enquiries", "/admin/enquiries", ClipboardList],
  ["Reviews", "/admin/reviews", Star],
  ["Categories", "/admin/categories", Folder],
  ["Reports & Analytics", "/admin/reports-analytics", BarChart3],
  ["CMS Management", "/admin/cms", FileText],
  ["Promotions & Offers", "/admin/promotions-offers", Tag],
  ["Notifications", "/admin/notifications", Bell],
  ["Payments & Subscriptions", "/admin/payments-subscriptions", CreditCard],
  ["Settings", "/admin/settings", Settings],
  ["Support & Help", "/admin/support-help", Headphones],
  ["Audit Logs", "/admin/audit-logs", ScrollText],
];

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(null);
  useEffect(() => {
    const ok = redirectNonAdmin(router);
    if (ok) {
      setAdmin(getAdminIdentity());
      setReady(true);
    }
  }, [router]);
  if (!ready)
    return (
      <div className="admin-auth-loading">Checking administrator access…</div>
    );
  return (
    <div className={`admin-shell-v2 ${open ? "" : "collapsed"}`}>
      <aside className="admin-sidebar-v2">
        <div className="admin-brand-v2">
          <div className="brand-pin">●</div>
          <div>
            <b>BizConnect</b>
            <span>INDIA</span>
          </div>
        </div>
        <div className="admin-role-v2">
          <ShieldCheck size={25} />
          <div>
            <b>Super Admin</b>
            <small>
              Administrator <i />
            </small>
          </div>
        </div>
        <nav>
          {items.map(([label, path, Icon]) => (
            <button
              key={path}
              className={pathname === path ? "active" : ""}
              onClick={() => router.push(path)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {[
                "Users Management",
                "Businesses",
                "Services",
                "Products",
                "Enquiries",
              ].includes(label) && (
                <ChevronRight size={14} className="nav-arrow" />
              )}
            </button>
          ))}
        </nav>
        <button className="view-site" onClick={() => router.push("/")}>
          View Website <ExternalLink size={15} />
        </button>
        <button className="collapse" onClick={() => setOpen((v) => !v)}>
          <ChevronLeft size={16} />
          <span>Collapse Menu</span>
        </button>
      </aside>
      <section className="admin-body-v2">
        <header className="admin-top-v2">
          <button className="hamb" onClick={() => setOpen((v) => !v)}>
            <Menu size={22} />
          </button>
          <div className="global-search">
            <Search size={17} />
            <input placeholder="Search businesses, users, enquiries..." />
            <Search size={17} />
          </div>
          <div className="top-actions">
            <button>
              <MessageSquare />
              <b>5</b>
            </button>
            <button>
              <Bell />
              <b>12</b>
            </button>
            <button className="admin-profile">
              <span className="avatar">
                {String(admin?.first_name || admin?.firstName || "A")
                  .charAt(0)
                  .toUpperCase()}
              </span>
              <span>
                <strong>
                  {admin?.name ||
                    admin?.first_name ||
                    admin?.firstName ||
                    "Admin"}
                </strong>
                <small>Super Admin</small>
              </span>
              <ChevronDown size={14} />
            </button>
            <button
              className="logout"
              title="Logout"
              onClick={() => logoutAdmin(router)}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main>{children}</main>
      </section>
    </div>
  );
}
