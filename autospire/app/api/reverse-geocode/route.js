import { NextResponse } from "next/server";

// In-memory cache keyed by rounded ~11m coordinates to avoid duplicate requests
const geoCache = new Map();

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const cacheKey = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  if (geoCache.has(cacheKey)) {
    return NextResponse.json(geoCache.get(cacheKey));
  }

  let result = {
    emirate: "",
    area: "",
    street: "",
    building: "",
    landmark: "",
  };

  // 1. Primary: Nominatim zoom=18 with proper server User-Agent header (free, no API key)
  try {
    const nomRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`,
      {
        headers: {
          "User-Agent": "KarevoMarketplace/1.0 (support@karevo.ae)",
          Accept: "application/json",
        },
        next: { revalidate: 86400 },
      }
    );

    if (nomRes.ok) {
      const data = await nomRes.json();
      const a = data?.address || {};

      const street = a.road || a.pedestrian || a.street || a.footway || "";
      const area =
        a.suburb ||
        a.neighbourhood ||
        a.quarter ||
        a.city_district ||
        a.residential ||
        "";
      const building =
        a.building ||
        a.apartments ||
        a.hotel ||
        a.commercial ||
        a.mall ||
        a.shop ||
        a.amenity ||
        (data.name && data.name !== street && data.name !== area ? data.name : "");

      result = {
        emirate: a.state || a.city || a.county || "",
        area,
        street,
        building,
        landmark: a.tourism || a.leisure || "",
      };
    }
  } catch {
    // Fall through to Photon backup
  }

  // 2. Fallback: Photon (OpenStreetMap) if Nominatim missed street or building
  if (!result.street || !result.area) {
    try {
      const pRes = await fetch(
        `https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&lang=en`,
        {
          headers: { "User-Agent": "KarevoMarketplace/1.0 (support@karevo.ae)" },
        }
      );
      if (pRes.ok) {
        const pData = await pRes.json();
        const props = pData?.features?.[0]?.properties || {};
        result.street = result.street || props.street || "";
        result.building = result.building || props.name || "";
        result.area = result.area || props.district || props.suburb || props.locality || "";
        result.emirate = result.emirate || props.state || props.city || "";
      }
    } catch {
      // Handled by client UAE anchor fallback
    }
  }

  if (result.street || result.building || result.area) {
    geoCache.set(cacheKey, result);
  }

  return NextResponse.json(result);
}