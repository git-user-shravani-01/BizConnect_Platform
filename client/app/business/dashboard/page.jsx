"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Unable to read logged-in user:", error);
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("user");

    router.replace("/login");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f7f6",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <header
        style={{
          height: "76px",
          background: "#ffffff",
          borderBottom: "1px solid #e5e7eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 40px",
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: "25px",
              color: "#111827",
            }}
          >
            BizConnect Admin
          </h1>

          <span
            style={{
              fontSize: "13px",
              color: "#6b7280",
            }}
          >
            Administration Dashboard
          </span>
        </div>

        <button
          onClick={logout}
          style={{
            border: "1px solid #0b6b3a",
            background: "#ffffff",
            color: "#0b6b3a",
            padding: "10px 20px",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Logout
        </button>
      </header>

      <main
        style={{
          padding: "40px",
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        <div style={{ marginBottom: "30px" }}>
          <h2
            style={{
              margin: 0,
              fontSize: "32px",
              color: "#111827",
            }}
          >
            Welcome to Admin Dashboard
          </h2>

          <p
            style={{
              color: "#6b7280",
              marginTop: "8px",
            }}
          >
            Manage BizConnect from one place.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
          }}
        >
          <DashboardCard
            title="Users"
            value="Manage Users"
            onClick={() => router.push("/admin/users-management")}
          />

          <DashboardCard
            title="Businesses"
            value="Manage Businesses"
            onClick={() => router.push("/admin/businesses")}
          />

          <DashboardCard
            title="Categories"
            value="Manage Categories"
            onClick={() => router.push("/admin/categories")}
          />

          <DashboardCard
            title="Products"
            value="Manage Products"
            onClick={() => router.push("/admin/products")}
          />

          <DashboardCard
            title="Services"
            value="Manage Services"
            onClick={() => router.push("/admin/services")}
          />

          <DashboardCard
            title="Reviews"
            value="Manage Reviews"
            onClick={() => router.push("/admin/reviews")}
          />

          <DashboardCard
            title="Enquiries"
            value="Manage Enquiries"
            onClick={() => router.push("/admin/enquiries")}
          />

          <DashboardCard
            title="Reports"
            value="Reports & Analytics"
            onClick={() =>
              router.push("/admin/reports-analytics")
            }
          />
        </div>

        <section
          style={{
            marginTop: "30px",
            background: "#ffffff",
            borderRadius: "14px",
            padding: "25px",
            border: "1px solid #e5e7eb",
          }}
        >
          <h3
            style={{
              marginTop: 0,
              color: "#111827",
            }}
          >
            Logged-in Account
          </h3>

          <p>
            <strong>Email:</strong>{" "}
            {user?.email || user?.login || "Admin"}
          </p>

          <p>
            <strong>Role:</strong>{" "}
            {user?.role || "admin"}
          </p>
        </section>
      </main>
    </div>
  );
}

function DashboardCard({ title, value, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: "left",
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "14px",
        padding: "25px",
        cursor: "pointer",
        minHeight: "130px",
      }}
    >
      <div
        style={{
          fontSize: "14px",
          color: "#6b7280",
          marginBottom: "12px",
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontSize: "19px",
          fontWeight: 700,
          color: "#0b6b3a",
        }}
      >
        {value}
      </div>
    </button>
  );
}
