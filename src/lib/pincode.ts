export interface PincodeLocation {
  city: string;
  state: string;
  district?: string;
  officeName?: string;
}

function toTitleCase(str?: string | null): string {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .trim();
}

// In-memory cache for ultra-fast repeat lookups (0ms)
const PINCODE_CACHE: Record<string, PincodeLocation> = {
  "811105": { city: "Sheikhpura", state: "Bihar", district: "Sheikhpura" },
  "800001": { city: "Patna", state: "Bihar", district: "Patna" },
  "800020": { city: "Patna", state: "Bihar", district: "Patna" },
  "842001": { city: "Muzaffarpur", state: "Bihar", district: "Muzaffarpur" },
  "823001": { city: "Gaya", state: "Bihar", district: "Gaya" },
  "812001": { city: "Bhagalpur", state: "Bihar", district: "Bhagalpur" },
  "110001": { city: "New Delhi", state: "Delhi", district: "New Delhi" },
  "400001": { city: "Mumbai", state: "Maharashtra", district: "Mumbai" },
  "560001": { city: "Bengaluru", state: "Karnataka", district: "Bengaluru" },
  "700001": { city: "Kolkata", state: "West Bengal", district: "Kolkata" },
  "500001": { city: "Hyderabad", state: "Telangana", district: "Hyderabad" },
};

/**
 * Synchronous cache lookup (instant 0ms)
 */
export function lookupPincode(pincode: string | number): PincodeLocation | null {
  const cleanPin = String(pincode).replace(/\D/g, "").slice(0, 6);
  if (cleanPin.length !== 6) return null;
  return PINCODE_CACHE[cleanPin] || null;
}

/**
 * Universal pincode location resolver:
 * 1. Instant in-memory cache
 * 2. Next.js internal API route (/api/pincode/[code]) powered by `india-pincode-lookup`
 * 3. Fallback to public India Post Postal API
 */
export async function fetchLocationByPincode(
  pincode: string | number
): Promise<PincodeLocation | null> {
  const cleanPin = String(pincode).replace(/\D/g, "").slice(0, 6);
  if (cleanPin.length !== 6) return null;

  // 1. Instant Cache
  if (PINCODE_CACHE[cleanPin]) {
    return PINCODE_CACHE[cleanPin];
  }

  // 2. Query Next.js internal API (powered by india-pincode-lookup library)
  try {
    const res = await fetch(`/api/pincode/${cleanPin}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.data) {
        PINCODE_CACHE[cleanPin] = data.data;
        return data.data;
      }
    }
  } catch {
    // network or SSR fallback
  }

  // 3. Fallback to India Post API
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (
        Array.isArray(data) &&
        data[0]?.Status === "Success" &&
        Array.isArray(data[0]?.PostOffice) &&
        data[0].PostOffice.length > 0
      ) {
        const po = data[0].PostOffice[0];
        const city = toTitleCase(po.District || po.Block || po.Circle || "");
        const state = toTitleCase(po.State || "");
        if (city && state) {
          const loc: PincodeLocation = {
            city,
            state,
            district: toTitleCase(po.District),
            officeName: toTitleCase(po.Name),
          };
          PINCODE_CACHE[cleanPin] = loc;
          return loc;
        }
      }
    }
  } catch {
    // ignore
  }

  return null;
}
