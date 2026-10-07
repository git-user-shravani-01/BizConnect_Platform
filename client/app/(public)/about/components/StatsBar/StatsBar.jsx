import "./StatsBar.css";
import {
  FiHome,
  FiTool,
  FiShoppingBag,
  FiMapPin,
  FiUsers,
} from "react-icons/fi";

const stats = [
  {
    icon: <FiHome />,
    value: "500K+",
    label: "Businesses",
  },
  {
    icon: <FiTool />,
    value: "100K+",
    label: "Services",
  },
  {
    icon: <FiShoppingBag />,
    value: "5M+",
    label: "Products",
  },
  {
    icon: <FiMapPin />,
    value: "250+",
    label: "Cities",
  },
  {
    icon: <FiUsers />,
    value: "10M+",
    label: "Happy Users",
  },
];

export default function StatsBar() {
  return (
    <section className="stats-section">
      <div className="about-container">
        <div className="stats-bar">
          {stats.map((item, index) => (
            <div className="stat-item" key={index}>
              <div className="stat-icon">{item.icon}</div>

              <div>
                <h3>{item.value}</h3>
                <p>{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
