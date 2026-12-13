const STORAGE_PREFIX = "karevo_saved_addresses_";

export const EMIRATE_COORDS = {
  Dubai: { lat: 25.0805, lng: 55.1403 },
  "Abu Dhabi": { lat: 24.4959, lng: 54.4071 },
  Sharjah: { lat: 25.3223, lng: 55.3765 },
  Ajman: { lat: 25.4052, lng: 55.5136 },
  "Ras Al Khaimah": { lat: 25.7895, lng: 55.9432 },
  Fujairah: { lat: 25.1288, lng: 56.3265 },
  "Umm Al Quwain": { lat: 25.5647, lng: 55.5552 },
};

export const UAE_PRESET_LOCATIONS = [
  {
    label: "Home · Dubai Marina",
    emirate: "Dubai",
    area: "Dubai Marina",
    street: "Al Marsa Street, Street 4",
    building: "Marina Crown Tower",
    flat: "Apt 1402",
    landmark: "Opposite Mina Seyahi Tram Station",
    pinnedAddress: "Marina Crown Tower, Al Marsa Street, Dubai Marina, Dubai, UAE",
    lat: 25.0894,
    lng: 55.1476,
  },
  {
    label: "Work · Business Bay",
    emirate: "Dubai",
    area: "Business Bay",
    street: "Marasi Drive",
    building: "Bay Square Building 7",
    flat: "Office 504",
    landmark: "Near Dubai Water Canal",
    pinnedAddress: "Bay Square Building 7, Marasi Drive, Business Bay, Dubai, UAE",
    lat: 25.1859,
    lng: 55.2804,
  },
  {
    label: "Abu Dhabi · Al Reem Island",
    emirate: "Abu Dhabi",
    area: "Al Reem Island",
    street: "Al Reem Street",
    building: "Gate Tower 2",
    flat: "Apt 2208",
    landmark: "Boutik Mall",
    pinnedAddress: "Gate Tower 2, Al Reem Island, Abu Dhabi, UAE",
    lat: 24.4966,
    lng: 54.4079,
  },
  {
    label: "Sharjah · Al Majaz",
    emirate: "Sharjah",
    area: "Al Majaz 3",
    street: "Corniche Street",
    building: "Al Majaz Waterfront Tower",
    flat: "Apt 903",
    landmark: "Al Majaz Waterfront Park",
    pinnedAddress: "Al Majaz Waterfront Tower, Corniche Street, Al Majaz 3, Sharjah, UAE",
    lat: 25.3237,
    lng: 55.3769,
  },
];

function keyFor(user) {
  const id = user?.id || user?.email || user?.phone || "guest";
  return `${STORAGE_PREFIX}${id}`;
}

export function getSavedAddresses(user) {
  if (typeof window === "undefined" || !user) return [];
  try {
    const raw = window.localStorage.getItem(keyFor(user));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveAddresses(user, list) {
  if (typeof window === "undefined" || !user) return;
  try {
    window.localStorage.setItem(keyFor(user), JSON.stringify(list));
  } catch {}
}

export function detectEmirateFromText(text = "") {
  const lower = text.toLowerCase();
  if (lower.includes("abu dhabi")) return "Abu Dhabi";
  if (lower.includes("sharjah")) return "Sharjah";
  if (lower.includes("ajman")) return "Ajman";
  if (lower.includes("ras al khaimah") || lower.includes("ras al-khaimah")) return "Ras Al Khaimah";
  if (lower.includes("fujairah")) return "Fujairah";
  if (lower.includes("umm al quwain") || lower.includes("umm al-quwain")) return "Umm Al Quwain";
  return "Dubai";
}