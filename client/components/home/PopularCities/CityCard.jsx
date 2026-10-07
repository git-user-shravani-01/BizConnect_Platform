import Link from "next/link";
import "./CityCard.css";

export default function CityCard({ city }) {
  const Icon = city.icon;

  const citySlug =
    city.slug || city.name.toLowerCase().trim().replace(/\s+/g, "-");

  return (
    <Link href={`/cities/${citySlug}`} className="city-card">
      <div
        className="city-icon"
        style={{
          background: city.color,
          color: city.iconColor,
        }}
      >
        {Icon && <Icon />}
      </div>

      <h3>{city.name}</h3>

      <p>{city.businesses}</p>
    </Link>
  );
}
