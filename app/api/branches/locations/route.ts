import { bbox } from "@turf/bbox";
import { booleanPointInPolygon } from "@turf/boolean-point-in-polygon";
import {
  directory,
  metroBoundary,
  normalizeLocation,
  suggestLocalPlaces,
} from "../directory";
import type { LocationSuggestion } from "../directory";

type GeocoderResult = {
  formatted?: string;
  street?: string;
  housenumber?: string;
  lat?: number;
  lon?: number;
  distance?: number;
};

const metroExtent = bbox(metroBoundary);

async function lookup(
  endpoint: "autocomplete" | "reverse",
  args: Record<string, string>,
  apiKey: string,
  signal: AbortSignal,
): Promise<GeocoderResult[]> {
  const url = new URL(`https://api.geoapify.com/v1/geocode/${endpoint}`);
  url.search = new URLSearchParams({ ...args, format: "json", apiKey }).toString();

  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Address lookup failed");

  const data: { results?: GeocoderResult[] } = await response.json();
  return data.results ?? [];
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const branchId = params.get("branchId");
  const apiKey = process.env.GEOAPIFY_API_KEY?.trim();

  if (branchId !== null) {
    const branch = directory.branches.find(({ id }) => id === branchId);
    if (!branch) return Response.json({ error: "Branch not found." }, { status: 404 });
    if (!apiKey) return Response.json({ address: null });

    const [latitude, longitude] = branch.point;
    try {
      const results = await lookup("reverse", {
        lat: String(latitude),
        lon: String(longitude),
        limit: "5",
      }, apiKey, request.signal);

      // Mock pins may be between addresses. Only label nearby mapped streets or buildings.
      const nearby = results.filter(({ formatted, street, distance }) =>
        formatted && street && typeof distance === "number" && distance <= 150,
      );
      const best = nearby.find(({ housenumber }) => housenumber) ?? nearby[0];
      return Response.json({ address: best?.formatted ?? null });
    } catch {
      return Response.json({ error: "Address lookup is unavailable." }, { status: 502 });
    }
  }

  const query = params.get("q")?.trim() ?? "";
  if (query.length < 3 || query.length > 160) {
    return Response.json({ error: "Enter 3 to 160 characters." }, { status: 400 });
  }

  const local = suggestLocalPlaces(query);
  if (!apiKey) return Response.json({ suggestions: local });

  try {
    const results = await lookup("autocomplete", {
      text: query,
      filter: `rect:${metroExtent.join(",")}|countrycode:ph`,
      limit: "8",
    }, apiKey, request.signal);

    const addresses: LocationSuggestion[] = [];
    for (const { formatted, lat, lon } of results) {
      if (!formatted || typeof lat !== "number" || typeof lon !== "number") continue;
      if (!metroBoundary.features.some((feature) => booleanPointInPolygon([lon, lat], feature))) continue;
      addresses.push({ label: formatted, point: [lat, lon] });
    }

    const byLabel = new Map<string, LocationSuggestion>();
    for (const place of [...addresses, ...local]) {
      const name = normalizeLocation(place.label);
      if (!byLabel.has(name)) byLabel.set(name, place);
    }
    return Response.json({ suggestions: [...byLabel.values()].slice(0, 8) });
  } catch {
    return Response.json({ suggestions: local, addressUnavailable: true });
  }
}
