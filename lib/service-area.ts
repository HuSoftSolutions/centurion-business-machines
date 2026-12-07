type Position = readonly [longitude: number, latitude: number];

// These bounds and dimensions match the Census basemap in public/images.
const bounds = { west: -74.2, east: -73.35, south: 42.5, north: 42.93 };
export const mapSize = { width: 800, height: 550 };

export const albanyShop: Position = [-73.81063, 42.69705];
export const places = [
  { name: "Albany", position: [-73.79835, 42.66575] },
  { name: "Schenectady", position: [-73.92696, 42.80269] },
  { name: "Troy", position: [-73.67532, 42.73581] },
] as const;

// This boundary illustrates the design while Centurion confirms service coverage.
export const sampleServiceArea: readonly Position[] = [
  [-74.015, 42.856],
  [-73.877, 42.891],
  [-73.724, 42.873],
  [-73.611, 42.805],
  [-73.58, 42.711],
  [-73.615, 42.605],
  [-73.725, 42.55],
  [-73.857, 42.561],
  [-73.99, 42.602],
  [-74.075, 42.69],
  [-74.08, 42.78],
];

export function projectPosition([longitude, latitude]: Position) {
  return {
    x: (longitude - bounds.west) / (bounds.east - bounds.west),
    y: (bounds.north - latitude) / (bounds.north - bounds.south),
  };
}
