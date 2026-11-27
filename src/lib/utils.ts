import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Outlet } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseDecimal(val: any): number {
  if (val === undefined || val === null) return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  if (typeof val === "string") {
    const parsed = parseFloat(val);
    return isNaN(parsed) ? 0 : parsed;
  }
  if (typeof val === "object") {
    if (val.$numberDecimal !== undefined) {
      const parsed = parseFloat(val.$numberDecimal);
      return isNaN(parsed) ? 0 : parsed;
    }
  }
  return 0;
}

export function formatPrice(amount?: any): string {
  if (amount === undefined || amount === null) return "₹0";
  const num = parseDecimal(amount);
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function findNearestOutlet(
  latitude: number,
  longitude: number,
  outlets: Outlet[]
): { outlet: Outlet; distanceKm: number } | null {
  if (!outlets || outlets.length === 0) return null;

  let nearest: Outlet | null = null;
  let minDistance = Infinity;

  for (const outlet of outlets) {
    if (outlet.status === "inactive") continue;
    const coords = outlet.location?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
      const lon = coords[0];
      const lat = coords[1];
      if (typeof lat === "number" && typeof lon === "number") {
        const dist = calculateDistanceKm(latitude, longitude, lat, lon);
        if (dist < minDistance) {
          minDistance = dist;
          nearest = { ...outlet, distanceKm: dist };
        }
      }
    }
  }

  // Fallback: If no coordinates matched, return the first active outlet
  if (!nearest && outlets.length > 0) {
    const active = outlets.find((o) => o.status !== "inactive") || outlets[0];
    return { outlet: active, distanceKm: 0 };
  }

  return nearest ? { outlet: nearest, distanceKm: minDistance } : null;
}

export function getOutletGoogleMapsUrl(outlet: Outlet | null | undefined): string {
  if (!outlet) return "https://www.google.com/maps";

  const coords = outlet.location?.coordinates;
  if (Array.isArray(coords) && coords.length >= 2) {
    const lon = coords[0];
    const lat = coords[1];
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      !isNaN(lat) &&
      !isNaN(lon) &&
      lat !== 0 &&
      lon !== 0
    ) {
      // Directions navigation link directly to outlet GPS coordinates
      return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
    }
  }

  const queryParts = [
    outlet.name,
    outlet.address?.street,
    outlet.address?.locality,
    outlet.address?.city,
    outlet.address?.state || "Bihar",
    outlet.address?.pincode,
  ].filter(Boolean);

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    queryParts.join(", ")
  )}`;
}
