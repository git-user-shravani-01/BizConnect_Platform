import "./WhyChoose.css";

import {
  FiShield,
  FiSearch,
  FiMessageCircle,
  FiStar,
  FiTag,
  FiBarChart2,
} from "react-icons/fi";

const features = [
  {
    icon: <FiShield />,
    title: "Verified Businesses",
    desc: "Every business is verified for your safety and trust.",
  },
  {
    icon: <FiSearch />,
    title: "Smart Search & Filters",
    desc: "Find exactly what you need with smart filters.",
  },
  {
    icon: <FiMessageCircle />,
    title: "Direct Communication",
    desc: "Enquire, chat or call businesses instantly.",
  },
  {
    icon: <FiStar />,
    title: "Reviews & Ratings",
    desc: "Real customer reviews help you decide.",
  },
  {
    icon: <FiTag />,
    title: "Best Offers & Deals",
    desc: "Exclusive offers & discounts from businesses.",
  },
  {
    icon: <FiBarChart2 />,
    title: "Grow Your Business",
    desc: "Powerful tools for businesses to grow faster.",
  },
];

export default function WhyChoose() {
  return (
    <section className="why-section">
      <span className="section-tag">WHY CHOOSE BIZCONNECT INDIA?</span>

      <h2>Everything you need, all in one place</h2>

      <div className="why-grid">
        {features.map((item, index) => (
          <div className="why-card" key={index}>
            <div className="why-icon">{item.icon}</div>

            <h4>{item.title}</h4>

            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
