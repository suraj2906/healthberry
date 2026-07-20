import { NextResponse } from "next/server";

// GET /api/geocode?q=<building or address> — address autocomplete for the
// intake form. Proxies to Photon (an OpenStreetMap-based geocoder that is free
// and needs no API key), so the tablet never talks to the third party directly
// and we can reshape/bias the results. Biased toward Mumbai, where the clinic is.

// Photon coordinate bias — results near this point rank higher.
const MUMBAI = { lat: 19.076, lon: 72.8777 };

interface PhotonProps {
  name?: string;
  housenumber?: string;
  street?: string;
  district?: string;
  locality?: string;
  city?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

/** Build a single readable address line from Photon's structured fields. */
function formatAddress(p: PhotonProps): string {
  const streetLine = [p.housenumber, p.street].filter(Boolean).join(" ");
  const cityLine = [p.city ?? p.locality, p.state, p.postcode]
    .filter(Boolean)
    .join(", ");
  const parts = [
    p.name,
    streetLine,
    p.district,
    cityLine,
    p.country,
  ].filter((s): s is string => Boolean(s && s.trim()));
  // Drop consecutive duplicates (e.g. name === street).
  return parts.filter((s, i) => s !== parts[i - 1]).join(", ");
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 3) return NextResponse.json({ results: [] });

  const url =
    `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}` +
    `&limit=8&lang=en&lat=${MUMBAI.lat}&lon=${MUMBAI.lon}`;

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "HealthBerry-Intake/1.0" },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return NextResponse.json({ results: [] });

    const data = (await res.json()) as {
      features?: { properties: PhotonProps }[];
    };

    const seen = new Set<string>();
    const results = (data.features ?? [])
      .map((f) => {
        const address = formatAddress(f.properties);
        return {
          label: f.properties.name || address,
          address,
          local: f.properties.country === "India",
        };
      })
      .filter((r) => {
        if (!r.address || seen.has(r.address)) return false;
        seen.add(r.address);
        return true;
      })
      // Photon matches very loosely — an unknown Mumbai building happily
      // returns results in Uganda or the US, which reads as "it's broken" to a
      // patient. Keep Indian results only: the clinic's patients are local, and
      // anyone else can still type their address by hand (there is a separate
      // Country field). Dropping the noise also lets the UI honestly say
      // "no match, just type it" instead of offering another continent.
      .filter((r) => r.local)
      .map(({ label, address }) => ({ label, address }));

    return NextResponse.json({ results });
  } catch {
    // Network/timeout — return empty so the field falls back to plain typing.
    return NextResponse.json({ results: [] });
  }
}
