import "./CityCard.css";

export default function CityCard({ city }) {
  const Icon = city.icon;

  return (
    <div className="city-card">
      <div
        className="city-icon"
        style={{
          background: city.color,
          color: city.iconColor,
        }}
      >
        <Icon />
      </div>

      <h3>{city.name}</h3>

      <p>{city.businesses}</p>
    </div>
  );
}
