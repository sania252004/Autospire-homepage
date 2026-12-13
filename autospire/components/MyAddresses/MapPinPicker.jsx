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

  const isDraggingRef = useRef(false);
  const skipNextMoveRef = useRef(false);
  const debounceTimerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const emittedHistoryRef = useRef(new Set([`${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`]));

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

  function rememberCoord(cLat, cLng) {
    const key = `${Number(cLat).toFixed(4)},${Number(cLng).toFixed(4)}`;
    emittedHistoryRef.current.add(key);
    if (emittedHistoryRef.current.size > 30) {
      const first = emittedHistoryRef.current.values().next().value;
      emittedHistoryRef.current.delete(first);
    }
  }

  async function reverseGeocodeFree(targetLat, targetLng, overrideBuilding = "") {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    rememberCoord(targetLat, targetLng);
    setResolving(true);

    let emirate = "";
    let area = "";
    let street = "";
    let building = overrideBuilding || "";
    let landmark = "";

    try {
      const res = await fetch(
        `/api/reverse-geocode?lat=${encodeURIComponent(targetLat)}&lng=${encodeURIComponent(targetLng)}`,
        { signal: controller.signal }
      );
      if (res.ok) {
        const data = await res.json();
        emirate = detectEmirateFromText(data.emirate || "");
        area = data.area || "";
        street = data.street || "";
        building = building || data.building || "";
        landmark = data.landmark || "";
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
    }

    if (controller.signal.aborted) return;

    const fallbackAnchor = nearestUAEAnchor(targetLat, targetLng);
    const finalEmirate = emirate || fallbackAnchor.emirate;
    const finalArea =
      area && area.toLowerCase() !== finalEmirate.toLowerCase()
        ? area
        : fallbackAnchor.name;

    const fullLabel = [
      building,
      street,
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
      street,
      building,
      landmark,
      pinnedAddress: fullLabel,
      clearStale: true,
    });

    setResolving(false);
  }

  function reverseGeocodeGoogle(targetLat, targetLng, overrideName = "") {
    if (!geocoderRef.current) return;
    rememberCoord(targetLat, targetLng);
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
          });

          geocoderRef.current = new maps.Geocoder();
          googleMapRef.current = map;
          googleMarkerRef.current = marker;

          map.addListener("click", (e) => {
            const nextLat = e.latLng.lat();
            const nextLng = e.latLng.lng();
            marker.setPosition({ lat: nextLat, lng: nextLng });
            map.setCenter({ lat: nextLat, lng: nextLng });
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

              rememberCoord(nextLat, nextLng);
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
          fadeAnimation: false,
          inertia: false, // Prevents post-drag sliding and double moveend events
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(map);

        setTimeout(() => map.invalidateSize({ animate: false }), 150);

        let lastW = 0;
        let lastH = 0;
        if (typeof ResizeObserver !== "undefined" && mapDivRef.current) {
          resizeObserver = new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            if (!rect) return;
            const w = Math.round(rect.width);
            const h = Math.round(rect.height);
            if (w !== lastW || h !== lastH) {
              lastW = w;
              lastH = h;
              map.invalidateSize({ animate: false });
            }
          });
          resizeObserver.observe(mapDivRef.current);
        }

        map.on("dragstart", () => {
          isDraggingRef.current = true;
          clearTimeout(debounceTimerRef.current);
        });

        map.on("dragend", () => {
          isDraggingRef.current = false;
        });

        map.on("click", (e) => {
          if (isDraggingRef.current) return;
          clearTimeout(debounceTimerRef.current);
          skipNextMoveRef.current = true;
          map.setView(e.latlng, map.getZoom(), { animate: false });
          reverseGeocodeFree(e.latlng.lat, e.latlng.lng);
        });

        map.on("moveend", () => {
          if (skipNextMoveRef.current) {
            skipNextMoveRef.current = false;
            return;
          }
          if (isDraggingRef.current) return;
          clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = setTimeout(() => {
            const center = map.getCenter();
            reverseGeocodeFree(center.lat, center.lng);
          }, 350);
        });

        leafletMapRef.current = map;
      });
    }

    return () => {
      active = false;
      clearTimeout(debounceTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
      if (resizeObserver) resizeObserver.disconnect();
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usingGoogle]);

  // Only move map when lat/lng comes from an EXTERNAL source (Emirate dropdown or saved card click)
  useEffect(() => {
    const key = `${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`;
    if (emittedHistoryRef.current.has(key)) return;
    rememberCoord(lat, lng);

    if (usingGoogle && googleMapRef.current && googleMarkerRef.current) {
      const pos = { lat, lng };
      googleMarkerRef.current.setPosition(pos);
      googleMapRef.current.setCenter(pos);
      return;
    }

    const map = leafletMapRef.current;
    if (!map) return;
    skipNextMoveRef.current = true;
    map.setView([lat, lng], 16, { animate: false });
  }, [lat, lng, usingGoogle]);

  // Fast UAE search autocomplete using Photon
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
    rememberCoord(item.lat, item.lng);

    if (leafletMapRef.current) {
      skipNextMoveRef.current = true;
      leafletMapRef.current.setView([item.lat, item.lng], 17, { animate: false });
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
        rememberCoord(nextLat, nextLng);

        if (usingGoogle && googleMapRef.current && googleMarkerRef.current) {
          googleMarkerRef.current.setPosition({ lat: nextLat, lng: nextLng });
          googleMapRef.current.setCenter({ lat: nextLat, lng: nextLng });
          googleMapRef.current.setZoom(17);
          reverseGeocodeGoogle(nextLat, nextLng);
        } else if (leafletMapRef.current) {
          skipNextMoveRef.current = true;
          leafletMapRef.current.setView([nextLat, nextLng], 17, { animate: false });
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