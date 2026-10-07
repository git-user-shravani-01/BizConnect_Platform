"use client";

import "./PopularServices.css";
import { useRouter } from "next/navigation";
import {
  FiTruck,
  FiHome,
  FiHeart,
  FiActivity,
  FiZap,
  FiDroplet,
  FiMonitor,
  FiTool,
} from "react-icons/fi";

const serviceIcons = [
  FiTruck,
  FiHome,
  FiHeart,
  FiActivity,
  FiZap,
  FiDroplet,
  FiMonitor,
  FiTool,
];

export default function PopularServices({ data = [] }) {
  const router = useRouter();

  const services = Array.isArray(data) ? data.slice(0, 8) : [];

  const defaultServices = [
    "Car Service",
    "Home Cleaning",
    "Hair Spa",
    "Dentist",
    "Electrician",
    "Plumbing",
    "Interior Design",
    "AC Repair",
  ];

  const displayServices =
    services.length > 0
      ? services
      : defaultServices.map((name, index) => ({
          id: `service-${index}`,
          name,
          businessCount: 0,
        }));

  return (
    <section id="popular-services" className="popular-services">
      <div className="popular-services-container">
        <div className="popular-services-header">
          <div className="popular-services-heading">
            <p className="popular-services-subtitle">Explore Services</p>

            <h2 className="popular-services-title">Popular Services</h2>
          </div>

          <button
            type="button"
            className="popular-services-view-all"
            onClick={() => router.push("/services")}
          >
            View All
            <span>→</span>
          </button>
        </div>

        <div className="popular-services-grid">
          {displayServices.map((service, index) => {
            const Icon = serviceIcons[index] || FiTool;

            const serviceId = service?.id || service?._id || `service-${index}`;

            const serviceName =
              service?.name ||
              service?.title ||
              service?.serviceName ||
              defaultServices[index] ||
              "Service";

            const businessCount = Number(
              service?.businessCount ??
                service?.count ??
                service?.businesses ??
                service?.providerCount ??
                0,
            );

            return (
              <div
                key={String(serviceId)}
                className="popular-service-card"
                onClick={() =>
                  router.push(
                    `/services/${encodeURIComponent(String(serviceId))}`,
                  )
                }
              >
                <div className="popular-service-icon">
                  <Icon />
                </div>

                <h3 className="popular-service-name">{serviceName}</h3>

                <p className="popular-service-count">
                  {businessCount} Businesses
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
