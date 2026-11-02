"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiUrl } from "@/services/apiConfig";

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadServices = async () => {
      try {
        setLoading(true);

        const response = await fetch(apiUrl("/services"));

        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Failed to load services");
        }

        setServices(result.data || []);
      } catch (err) {
        console.error("Services loading error:", err);
        setError(err.message || "Failed to load services");
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  if (loading) {
    return (
      <main style={{ padding: "40px" }}>
        <h1>Services</h1>
        <p>Loading services...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={{ padding: "40px" }}>
        <h1>Services</h1>
        <p>{error}</p>
      </main>
    );
  }

  return (
    <main style={{ padding: "40px" }}>
      <h1>Services</h1>

      {services.length === 0 ? (
        <p>No services available.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "20px",
            marginTop: "30px",
          }}
        >
          {services.map((service) => {
            const slug = service.slug || service.id || service._id;

            return (
              <Link
                key={service._id || service.id}
                href={`/services/${slug}`}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                }}
              >
                <article
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    padding: "20px",
                    background: "#fff",
                  }}
                >
                  <h2>{service.serviceName || service.name || "Service"}</h2>

                  <p>{service.description || "Professional service"}</p>

                  {service.price !== undefined && (
                    <strong>₹{service.price}</strong>
                  )}
                </article>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
