"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon/Icon";
import { detectEmirateFromText } from "@/lib/addressStore";
import styles from "./MyAddresses.module.css";

const GOOGLE_KEY = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "").trim();

const UAE_ANCHORS = [
  { name: "Dubai Marina", emirate: "Dubai", lat: 25.0805, lng: 55.1403 },
  { name: "Jumeirah Beach Residence (JBR)", emirate: "Dubai", lat: 25.0777, lng: 55.1332 },
  { name: "Jumeirah Lakes Towers (JLT)", emirate: "Dubai", lat: 25.0693, lng: 55.1412 },
  { name: "Business Bay", emirate: "Dubai", lat: 25.1859, lng: 55.2804 },
  { name: "Downtown Dubai", emirate: "Dubai", lat: 25.1972, lng: 55.2744 },
  { name: "Al Barsha", emirate: "Dubai", lat: 25.1124, lng: 55.2006 },
  { name: "Jumeirah", emirate: "Dubai", lat: 25.2048, lng: 55.2435 },
  { name: "Deira", emirate: "Dubai", lat: 25.2711, lng: 55.3075 },
  { name: "Al Reem Island", emirate: "Abu Dhabi", lat: 24.4979, lng: 54.4071 },
  { name: "Al Majaz", emirate: "Sharjah", lat: 25.3247, lng: 55.3877 },
];

function nearestUAEAnchor(lat, lng) {
  let best = UAE_ANCHORS[0];
  let bestDist = Infinity;
  for (const spot of UAE_ANCHORS) {
    const d = Math.hypot(spot.lat - lat, spot.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      best = spot;
    }
  }
  return best;
}

function ensureLeafletLoaded() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.L) return Promise.resolve(window.L);

  return new Promise((resolve) => {
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const existing = document.getElementById("leaflet-js");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.L));
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-js";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => resolve(window.L);
    document.body.appendChild(script);
  });
}

function loadGoogleMapsScript(apiKey) {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (!apiKey || apiKey.includes("YourActual")) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    const existing = document.getElementById("google-maps-js");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google?.maps));
      existing.addEventListener("error", reject);
      return;
    }

    const script = document.createElement("script");
    script.id = "google-maps-js";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google?.maps);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

function parseGoogleAddressComponents(components = [], formattedAddress = "") {
  let emirate = "";
  let area = "";
  let streetNumber = "";
  let route = "";
  let building = "";
  let landmark = "";

  for (const comp of components) {
    const types = comp.types || [];
    if (types.includes("administrative_area_level_1")) {
      emirate = detectEmirateFromText(comp.long_name);
    }
    if (
      types.includes("sublocality_level_1") ||
      types.includes("sublocality") ||
      types.includes("neighborhood")
    ) {
      area = area || comp.long_name;
    }
    if (!area && types.includes("locality")) {
      area = comp.long_name;
    }
    if (types.includes("street_number")) {
      streetNumber = comp.long_name;
    }
    if (types.includes("route")) {
      route = comp.long_name;
    }
    if (types.includes("premise") || types.includes("subpremise")) {
      building = building || comp.long_name;
    }
    if (types.includes("point_of_interest") || types.includes("establishment")) {
      landmark = landmark || comp.long_name;
    }
  }

  const street = [streetNumber, route].filter(Boolean).join(" ");
  if (!emirate) emirate = detectEmirateFromText(formattedAddress);

  return { emirate, area, street, building, landmark };
}

export default function MapPinPicker({
  lat,
  lng,
  pinnedAddress,
  onLocationPicked,
}) {
  const mapDivRef = useRef(null);
  const searchInputRef = useRef(null);
  const leafletMapRef = useRef(null);
  const googleMapRef = useRef(null);
  const googleMarkerRef = useRef(null);
  const geocoderRef = useRef(null);
  const skipNextMoveRef = useRef(false);
  const debounceTimerRef = useRef(null);

  const [googleFailed, setGoogleFailed] = useState(false);
  const usingGoogle =
    Boolean(GOOGLE_KEY) && !GOOGLE_KEY.includes("YourActual") && !googleFailed;

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.gm_authFailure = () => {
      googleMapRef.current = null;
      googleMarkerRef.current = null;
      if (mapDivRef.current) mapDivRef.current.innerHTML = "";
      setGoogleFailed(true);
    };
  }, []);

  // Reliable multi-provider reverse geocoding (never outputs raw coordinates)
  async function reverseGeocodeFree(targetLat, targetLng, overrideBuilding = "") {
    setResolving(true);
    let emirate = "";
    let area = "";
    let street = "";
    let building = overrideBuilding || "";
    let landmark = "";

    try {
      // 1. Query Photon (OpenStreetMap) + BigDataCloud in parallel for fast, rate-limit-safe street & community data
      const [photonRes, bdcRes] = await Promise.allSettled([
        fetch(`https://photon.komoot.io/reverse?lat=${targetLat}&lon=${targetLng}&lang=en`),
        fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${targetLat}&longitude=${targetLng}&localityLanguage=en`
        ),
      ]);

      if (photonRes.status === "fulfilled" && photonRes.value.ok) {
        const pData = await photonRes.value.json();
        const props = pData?.features?.[0]?.properties || {};
        street = props.street || "";
        building = building || props.name || props.housenumber || "";
        area = props.district || props.suburb || props.locality || props.city || "";
        emirate = detectEmirateFromText(`${props.state || ""} ${props.city || ""} ${area}`);
      }

      if (bdcRes.status === "fulfilled" && bdcRes.value.ok) {
        const bData = await bdcRes.value.json();
        const adminList = bData?.localityInfo?.administrative || [];
        const infoList = bData?.localityInfo?.informative || [];

        const stateName =
          bData.principalSubdivision ||
          adminList.find((x) => x.adminLevel === 4)?.name ||
          "";
        if (!emirate) {
          emirate = detectEmirateFromText(`${stateName} ${bData.city || ""}`);
        }

        const neighbourhood =
          infoList.find((x) => x.description?.toLowerCase().includes("neighbourhood"))?.name ||
          adminList.find((x) => x.adminLevel >= 6)?.name ||
          bData.locality ||
          "";

        if (!area || area.toLowerCase() === emirate.toLowerCase()) {
          area = neighbourhood || bData.city || area;
        }
      }
    } catch {
      // Handled cleanly by UAE anchor fallback below
    }

    const fallbackAnchor = nearestUAEAnchor(targetLat, targetLng);
    const finalEmirate = emirate || fallbackAnchor.emirate;
    const finalArea = area || fallbackAnchor.name;
    const finalStreet = street || `${finalArea} Road`;

    const fullLabel = [
      building,
      finalStreet,
      finalArea,
      `${finalEmirate}, UAE`,
    ]
      .filter(Boolean)
      .join(", ");

    onLocationPicked?.({
      lat: targetLat,
      lng: targetLng,
      emirate: finalEmirate,
      area: finalArea,
      street: finalStreet,
      building,
      landmark,
      pinnedAddress: fullLabel,
      clearStale: true,
    });

    setResolving(false);
  }

  function reverseGeocodeGoogle(targetLat, targetLng, overrideName = "") {
    if (!geocoderRef.current) return;
    setResolving(true);

    geocoderRef.current.geocode(
      { location: { lat: targetLat, lng: targetLng } },
      (results, status) => {
        setResolving(false);
        if (status === "OK" && results && results[0]) {
          const top = results[0];
          const formatted = overrideName || top.formatted_address;
          const parsed = parseGoogleAddressComponents(
            top.address_components,
            formatted
          );

          onLocationPicked?.({
            lat: targetLat,
            lng: targetLng,
            emirate: parsed.emirate,
            area: parsed.area,
            street: parsed.street,
            building: parsed.building || overrideName.split(",")[0] || "",
            landmark: parsed.landmark,
            pinnedAddress: formatted,
            clearStale: true,
          });
        }
      }
    );
  }

  useEffect(() => {
    let active = true;
    let resizeObserver = null;

    if (usingGoogle) {
      loadGoogleMapsScript(GOOGLE_KEY)
        .then((maps) => {
          if (!active || !maps || !mapDivRef.current || googleMapRef.current) return;

          const center = { lat, lng };
          const map = new maps.Map(mapDivRef.current, {
            center,
            zoom: 16,
            mapTypeControl: true,
            streetViewControl: false,
            fullscreenControl: true,
          });

          const marker = new maps.Marker({
            position: center,
            map,
            draggable: true,
            animation: maps.Animation.DROP,
          });

          geocoderRef.current = new maps.Geocoder();
          googleMapRef.current = map;
          googleMarkerRef.current = marker;

          map.addListener("click", (e) => {
            const nextLat = e.latLng.lat();
            const nextLng = e.latLng.lng();
            marker.setPosition({ lat: nextLat, lng: nextLng });
            map.panTo({ lat: nextLat, lng: nextLng });
            reverseGeocodeGoogle(nextLat, nextLng);
          });

          marker.addListener("dragend", () => {
            const pos = marker.getPosition();
            if (!pos) return;
            reverseGeocodeGoogle(pos.lat(), pos.lng());
          });

          if (searchInputRef.current && maps.places) {
            const autocomplete = new maps.places.Autocomplete(searchInputRef.current, {
              componentRestrictions: { country: "ae" },
              fields: ["geometry", "formatted_address", "name", "address_components"],
            });

            autocomplete.addListener("place_changed", () => {
              const place = autocomplete.getPlace();
              if (!place?.geometry?.location) return;
              const nextLat = place.geometry.location.lat();
              const nextLng = place.geometry.location.lng();
              const label = place.name
                ? `${place.name}, ${place.formatted_address}`
                : place.formatted_address;

              marker.setPosition({ lat: nextLat, lng: nextLng });
              map.setCenter({ lat: nextLat, lng: nextLng });
              map.setZoom(17);

              const parsed = parseGoogleAddressComponents(
                place.address_components || [],
                label
              );

              onLocationPicked?.({
                lat: nextLat,
                lng: nextLng,
                emirate: parsed.emirate,
                area: parsed.area,
                street: parsed.street,
                building: place.name || parsed.building,
                landmark: parsed.landmark,
                pinnedAddress: label,
                clearStale: true,
              });
            });
          }
        })
        .catch(() => {
          if (active) setGoogleFailed(true);
        });
    } else {
      ensureLeafletLoaded().then((L) => {
        if (!active || !L || !mapDivRef.current || leafletMapRef.current) return;

        const map = L.map(mapDivRef.current, {
          center: [lat, lng],
          zoom: 16,
          zoomControl: true,
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(map);

        setTimeout(() => map.invalidateSize(), 150);

        if (typeof ResizeObserver !== "undefined" && mapDivRef.current) {
          resizeObserver = new ResizeObserver(() => map.invalidateSize());
          resizeObserver.observe(mapDivRef.current);
        }

        map.on("click", (e) => {
          map.panTo(e.latlng);
        });

        map.on("moveend", () => {
          if (skipNextMoveRef.current) {
            skipNextMoveRef.current = false;
            return;
          }
          clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = setTimeout(() => {
            const center = map.getCenter();
            reverseGeocodeFree(center.lat, center.lng);
          }, 400);
        });

        leafletMapRef.current = map;
      });
    }

    return () => {
      active = false;
      clearTimeout(debounceTimerRef.current);
      if (resizeObserver) resizeObserver.disconnect();
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usingGoogle]);

  useEffect(() => {
    if (usingGoogle && googleMapRef.current && googleMarkerRef.current) {
      const pos = { lat, lng };
      googleMarkerRef.current.setPosition(pos);
      googleMapRef.current.panTo(pos);
      return;
    }

    const map = leafletMapRef.current;
    if (!map) return;
    const current = map.getCenter();
    const moved =
      Math.abs(current.lat - lat) > 0.0002 || Math.abs(current.lng - lng) > 0.0002;
    if (moved) {
      skipNextMoveRef.current = true;
      map.setView([lat, lng], 16, { animate: true });
    }
  }, [lat, lng, usingGoogle]);

  // Fast UAE search autocomplete using Photon (no rate-limit errors)
  useEffect(() => {
    if (usingGoogle) return;
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        // Biased toward UAE coordinates (25.15, 55.25)
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
          `${trimmed} UAE`
        )}&lat=25.15&lon=55.25&limit=5&lang=en`;
        const res = await fetch(url);
        const data = await res.json();
        const features = Array.isArray(data?.features) ? data.features : [];

        const formatted = features
          .filter((f) => {
            const c = (f.properties?.country || "").toLowerCase();
            return !c || c.includes("emirates") || c.includes("uae");
          })
          .map((f, idx) => {
            const p = f.properties || {};
            const [lonVal, latVal] = f.geometry?.coordinates || [55.1403, 25.0805];
            const label = [p.name, p.street, p.district || p.suburb, p.city || p.state, "UAE"]
              .filter(Boolean)
              .join(", ");
            return {
              id: `${p.osm_id || idx}-${latVal}`,
              name: p.name || "",
              label,
              lat: latVal,
              lng: lonVal,
            };
          });

        setSuggestions(formatted);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, usingGoogle]);

  function handleSelectSuggestion(item) {
    setSuggestions([]);
    setQuery(item.label.split(",").slice(0, 2).join(", "));

    if (leafletMapRef.current) {
      skipNextMoveRef.current = true;
      leafletMapRef.current.setView([item.lat, item.lng], 17, { animate: true });
    }
    reverseGeocodeFree(item.lat, item.lng, item.name);
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) return;
    setResolving(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        if (usingGoogle && googleMapRef.current && googleMarkerRef.current) {
          googleMarkerRef.current.setPosition({ lat: nextLat, lng: nextLng });
          googleMapRef.current.setCenter({ lat: nextLat, lng: nextLng });
          googleMapRef.current.setZoom(17);
          reverseGeocodeGoogle(nextLat, nextLng);
        } else if (leafletMapRef.current) {
          skipNextMoveRef.current = true;
          leafletMapRef.current.setView([nextLat, nextLng], 17, { animate: true });
          reverseGeocodeFree(nextLat, nextLng);
        }
      },
      () => setResolving(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <aside className={styles.mapCard}>
      <div className={styles.mapHeader}>
        <div className={styles.mapTitleGroup}>
          <span className={styles.mapBadgeIcon}>
            <Icon name="pin" size={18} sw={2.2} />
          </span>
          <div>
            <b>Pin Pickup Location</b>
            <small>Drag map or tap a spot to auto-fill address</small>
          </div>
        </div>

        <button
          type="button"
          className={styles.gpsBtn}
          onClick={handleUseCurrentLocation}
        >
          Locate Me
        </button>
      </div>

      {/* Search Bar */}
      <div className={styles.searchWrap}>
        <div className={styles.mapSearchBar}>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search building, tower, or area in UAE..."
            value={usingGoogle ? undefined : query}
            onChange={usingGoogle ? undefined : (e) => setQuery(e.target.value)}
          />
          {!usingGoogle && query && (
            <button
              type="button"
              className={styles.clearSearchBtn}
              onClick={() => {
                setQuery("");
                setSuggestions([]);
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {!usingGoogle && (suggestions.length > 0 || searching) && (
          <div className={styles.suggestionsList}>
            {searching && (
              <div className={styles.suggestionHint}>Searching UAE locations...</div>
            )}
            {suggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.suggestionItem}
                onClick={() => handleSelectSuggestion(item)}
              >
                <Icon name="pin" size={14} sw={2} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Map Canvas */}
      <div className={styles.mapFrameWrap}>
        <div ref={mapDivRef} className={styles.leafletCanvas} />

        {!usingGoogle && (
          <div className={styles.centerPinOverlay} aria-hidden="true">
            <div className={styles.pinTooltip}>
              {resolving ? "Locating..." : "Pickup here"}
            </div>
            <div className={styles.pinHead}>
              <span className={styles.pinCore} />
            </div>
            <div className={styles.pinStem} />
            <div className={styles.pinShadow} />
          </div>
        )}
      </div>

      {/* Live Pinpointed Address Bar */}
      <div className={styles.pinnedFooter}>
        <div className={styles.pinnedTop}>
          <small>PINPOINTED ADDRESS</small>
          <span>UAE</span>
        </div>
        <b>{resolving ? "Fetching street & building details..." : pinnedAddress}</b>
      </div>
    </aside>
  );
}