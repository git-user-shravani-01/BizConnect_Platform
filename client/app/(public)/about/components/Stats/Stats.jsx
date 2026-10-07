import "./Stats.css";

import {
  FiBriefcase,
  FiTool,
  FiShoppingBag,
  FiMapPin,
  FiUsers,
} from "react-icons/fi";

const stats = [
  {
    icon: <FiBriefcase />,
    number: "500K+",
    title: "Businesses",
  },
  {
    icon: <FiTool />,
    number: "100K+",
    title: "Services",
  },
  {
    icon: <FiShoppingBag />,
    number: "5M+",
    title: "Products",
  },
  {
    icon: <FiMapPin />,
    number: "250+",
    title: "Cities",
  },
  {
    icon: <FiUsers />,
    number: "10M+",
    title: "Happy Users",
  },
];

export default function Stats() {
  return (
    <section className="about-stats">
      <div className="container stats-wrapper">
        {stats.map((item, index) => (
          <div className="stat-card" key={index}>
            <div className="stat-icon">{item.icon}</div>

            <div>
              <h3>{item.number}</h3>

              <p>{item.title}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
