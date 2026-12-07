import Image from "next/image";
import { MapPin } from "lucide-react";
import { business } from "@/lib/business";
import { albanyShop, places, projectPosition } from "@/lib/service-area";

function mapPosition(position: Parameters<typeof projectPosition>[0]) {
  const { x, y } = projectPosition(position);
  return { left: x * 100 + "%", top: y * 100 + "%" };
}

export function ServiceAreaMap() {
  return (
    <figure className="service-map" id="service-area">
      <div
        className="service-map-stage"
        role="img"
        aria-label={
          "Map showing Centurion at " +
          business.street +
          " in Albany, New York."
        }
      >
        <Image
          src="/images/capital-district-map.webp"
          alt=""
          fill
          sizes="(max-width: 760px) 100vw, (max-width: 1250px) 62vw, 840px"
        />
        {places.map(({ name, position }) => (
          <span
            className="service-map-place"
            key={name}
            style={mapPosition(position)}
          >
            {name}
          </span>
        ))}
        <span className="service-map-shop" style={mapPosition(albanyShop)}>
          <span>Centurion</span>
          <MapPin size={29} strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
      <figcaption className="service-map-caption">
        <div>
          <span>
            <MapPin size={17} aria-hidden="true" /> Centurion’s Albany shop
          </span>
        </div>
        <p>Call us to confirm service availability at your address.</p>
        <a href="https://tigerweb.geo.census.gov/tigerweb/">
          Map data from the U.S. Census Bureau
        </a>
      </figcaption>
    </figure>
  );
}
