import { bbox } from "@turf/bbox";
import { booleanPointInPolygon } from "@turf/boolean-point-in-polygon";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";
import boundaryData from "./ncr.json";
import barangayData from "./barangays.json";

type Coordinates = [latitude: number, longitude: number];

type SearchArea = {
  name: string;
  point: Coordinates;
};

type BoundaryArea = SearchArea & {
  boundaries: FeatureCollection<Polygon | MultiPolygon>;
};

export type Branch = {
  id: string;
  name: string;
  area: string;
  locationLabel: string;
  point: Coordinates;
  isMock: true;
};

export type BranchDirectory = {
  branches: Branch[];
  searchAreas: SearchArea[];
  addressLookup: boolean;
};

const barangays = barangayData as FeatureCollection<
  Polygon | MultiPolygon,
  { name: string; municity_psgc: string }
>;

const areaByPsgc: Record<string, string> = {
  "1380100000": "Caloocan",
  "1380200000": "Las Piñas",
  "1380300000": "Makati",
  "1380400000": "Malabon",
  "1380500000": "Mandaluyong",
  "1380600000": "Manila",
  "1380700000": "Marikina",
  "1380800000": "Muntinlupa",
  "1380900000": "Navotas",
  "1381000000": "Parañaque",
  "1381100000": "Pasay",
  "1381200000": "Pasig",
  "1381300000": "Quezon City",
  "1381400000": "San Juan",
  "1381500000": "Taguig",
  "1381600000": "Valenzuela",
  "1381701000": "Pateros",
};

const areas = boundaryData.areas as BoundaryArea[];
const branchesPerArea = 10;
let seed = 42;

function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

const branches = areas.flatMap(({ name: area, boundaries }, areaIndex) => {
  const [west, south, east, north] = bbox(boundaries);
  const pins: Branch[] = [];

  for (let attempt = 0; pins.length < branchesPerArea && attempt < 5000; attempt++) {
    const longitude = west + random() * (east - west);
    const latitude = south + random() * (north - south);
    const isInside = boundaries.features.some((boundary) =>
      booleanPointInPolygon([longitude, latitude], boundary, { ignoreBoundary: true }),
    );
    if (!isInside) continue;

    const number = pins.length + 1;
    const barangay = barangays.features.find((boundary) =>
      booleanPointInPolygon([longitude, latitude], boundary),
    );

    const barangayName = barangay?.properties.name.replace(/\uFFFD/g, "ñ");
    const barangayArea = barangay && areaByPsgc[barangay.properties.municity_psgc];
    const locationLabel = barangayName ? `${barangayName}, ${barangayArea ?? area}` : area;
    pins.push({
      id: `mock-${areaIndex + 1}-${number}`,
      name: `Argon LPG ${area} ${number}`,
      area,
      locationLabel,
      point: [latitude, longitude],
      isMock: true,
    });
  }

  if (pins.length !== branchesPerArea) {
    throw new Error(`Could not generate enough demo pins for ${area}.`);
  }

  return pins;
});

export const directory: Omit<BranchDirectory, "addressLookup"> = {
  branches,
  searchAreas: areas.map(({ name, point }) => ({ name, point })),
};

export const metroBoundary = {
  type: "FeatureCollection",
  features: areas.flatMap(({ boundaries }) => boundaries.features),
} satisfies FeatureCollection<Polygon | MultiPolygon>;

export type LocationSuggestion = {
  label: string;
  point: Coordinates;
};

export function normalizeLocation(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const localPlaces = [
  ...areas.map(({ name, point }) => ({ label: name, point })),
  ...barangays.features.map((feature) => {
    const { name, municity_psgc } = feature.properties;
    const city = areaByPsgc[municity_psgc];
    const [west, south, east, north] = bbox(feature);
    const longitude = (west + east) / 2;
    const latitude = (south + north) / 2;
    const exterior = feature.geometry.type === "Polygon"
      ? feature.geometry.coordinates[0]
      : feature.geometry.coordinates[0][0];
    const [lon, lat] = booleanPointInPolygon([longitude, latitude], feature)
      ? [longitude, latitude]
      : exterior[0];

    return {
      label: city ? `${name.replace(/\uFFFD/g, "ñ")}, ${city}` : name.replace(/\uFFFD/g, "ñ"),
      point: [lat, lon] as Coordinates,
    };
  }),
].map((place) => ({ place, name: normalizeLocation(place.label) }));

export function suggestLocalPlaces(query: string): LocationSuggestion[] {
  const normalized = normalizeLocation(query);
  if (!normalized) return [];
  const tokens = normalized.split(" ");

  return localPlaces.filter(({ name }) => tokens.every((token) => name.includes(token)))
    .sort((a, b) => Number(b.name === normalized) - Number(a.name === normalized)
      || Number(b.name.startsWith(normalized)) - Number(a.name.startsWith(normalized)))
    .slice(0, 8)
    .map(({ place }) => place);
}
