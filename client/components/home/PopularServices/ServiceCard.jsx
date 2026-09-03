import "./ServiceCard.css";

export default function ServiceCard({ service }) {
  const Icon = service.icon;

  return (
    <div className="service-card">
      <div className="service-icon">
        <Icon />
      </div>

      <h3>{service.title}</h3>

      <p>{service.businesses}</p>
    </div>
  );
}
