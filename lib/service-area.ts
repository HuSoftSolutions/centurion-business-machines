type Position = readonly [longitude: number, latitude: number];

// These bounds match the Census basemap in public/images.
const bounds = { west: -74.2, east: -73.35, south: 42.5, north: 42.93 };

export const albanyShop: Position = [-73.81063, 42.69705];
export const places = [
  { name: "Albany", position: [-73.79835, 42.66575] },
  { name: "Schenectady", position: [-73.92696, 42.80269] },
  { name: "Troy", position: [-73.67532, 42.73581] },
] as const;

export function projectPosition([longitude, latitude]: Position) {
  return {
    x: (longitude - bounds.west) / (bounds.east - bounds.west),
    y: (bounds.north - latitude) / (bounds.north - bounds.south),
  };
}
