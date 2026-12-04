"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/ui/dialog";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Badge } from "@/ui/badge";
import { useOutletStore } from "@/store/useOutletStore";
import { useOutlets } from "@/hooks/useDairyData";
import { outletApi } from "@/lib/api/endpoints";
import { findNearestOutlet, getOutletGoogleMapsUrl } from "@/lib/utils";
import { Outlet } from "@/types";
import {
  MapPin,
  Navigation,
  Loader2,
  Search,
  CheckCircle2,
  Clock,
  Phone,
  Lock,
  Building2,
  RotateCcw,
  X,
} from "lucide-react";

interface OutletSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialNearbyOutlets?: Outlet[] | null;
}

export default function OutletSelectorModal({
  isOpen,
  onClose,
  initialNearbyOutlets = null,
}: OutletSelectorModalProps) {
  const { selectedOutlet, setOutlet } = useOutletStore();
  const { data: allOutlets, isLoading: isLoadingAll } = useOutlets();

  const [searchQuery, setSearchQuery] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [nearbyOutlets, setNearbyOutlets] = useState<Outlet[] | null>(initialNearbyOutlets);

  useEffect(() => {
    if (isOpen && initialNearbyOutlets && initialNearbyOutlets.length > 0) {
      setNearbyOutlets(initialNearbyOutlets);
    }
  }, [isOpen, initialNearbyOutlets]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          let nearest: Outlet | null = null;

          const res = await outletApi.getNearbyOutlets({
            latitude,
            longitude,
            radiusKm: 300,
          });

          if (res.success && res.data && res.data.length > 0) {
            setNearbyOutlets(res.data);
            nearest = res.data[0];
          } else {
            const list = allOutlets || [];
            const result = findNearestOutlet(latitude, longitude, list);
            if (result?.outlet) {
              nearest = result.outlet;
              setNearbyOutlets([result.outlet]);
            } else {
              setNearbyOutlets([]);
            }
          }

          // Auto-select nearest store
          if (nearest) {
            confirmSelectOutlet(nearest);
          }
        } catch (err: unknown) {
          const error = err as Error;
          setLocationError(error.message || "Failed to find nearby outlets");
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === 1) {
          setLocationError(
            "Location access was denied. Please select your Bihar store manually below."
          );
        } else {
          setLocationError("Unable to retrieve your location. Please select manually.");
        }
      },
      { timeout: 10000 }
    );
  };

  const confirmSelectOutlet = (outlet: Outlet) => {
    const success = setOutlet(outlet);
    if (success) {
      onClose();
    }
  };

  const handleReset = () => {
    setSearchQuery("");
    setNearbyOutlets(null);
    setLocationError(null);
  };

  const rawList = nearbyOutlets || allOutlets || [];
  const filteredList = rawList.filter((o) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = o.name?.toLowerCase().includes(q);
    const localityMatch = o.address?.locality?.toLowerCase().includes(q);
    const cityMatch = o.address?.city?.toLowerCase().includes(q);
    const streetMatch = o.address?.street?.toLowerCase().includes(q);
    const codeMatch = o.code?.toLowerCase().includes(q);
    return nameMatch || localityMatch || cityMatch || streetMatch || codeMatch;
  });

  // Selected outlet always shows at the very top of the list
  const displayList = [...filteredList].sort((a, b) => {
    if (selectedOutlet?._id) {
      if (a._id === selectedOutlet._id) return -1;
      if (b._id === selectedOutlet._id) return 1;
    }
    return 0;
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#FFF4B8] text-[#990000]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle>Select Pickup Store</DialogTitle>
              <DialogDescription>
                Choose your nearest QuickPoint store in Bihar for chilled pickup.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Location Detection Button */}
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="default"
            className="w-full justify-center gap-2 font-semibold"
            onClick={handleUseLocation}
            disabled={isLocating}
          >
            {isLocating ? (
              <Loader2 className="w-4 h-4 text-[#990000] animate-spin shrink-0" />
            ) : (
              <Navigation className="w-3.5 h-3.5 text-[#990000] shrink-0" />
            )}
            <span>Use My Current Location</span>
          </Button>
        </div>

        {locationError && (
          <div className="p-3 text-xs bg-red-50 text-red-700 border border-red-200 rounded-xl">
            {locationError}
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[#1A1A1A]" />
          <Input
            placeholder="Search by area, locality, or city (e.g. Patna, Gaya)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-10 h-11"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-3.5 text-[#666666] hover:text-black transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Active Location Filter Banner */}
        {nearbyOutlets !== null && (
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#FFF4B8]/60 border border-[#E8DCC8] text-xs">
            <span className="text-[#990000] font-semibold flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-[#990000]" />
              <span>Stores near your location ({filteredList.length})</span>
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-black hover:text-[#990000] underline cursor-pointer"
            >
              Show All Stores
            </button>
          </div>
        )}

        {/* Outlets Listing */}
        <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
          {isLoadingAll ? (
            <div className="py-8 text-center text-xs text-[#1A1A1A]">
              Loading QuickPoint stores...
            </div>
          ) : displayList.length === 0 ? (
            <div className="py-7 px-4 text-center text-xs text-[#1A1A1A] bg-[#FFF4B8]/30 border border-[#E8DCC8] rounded-2xl flex flex-col items-center justify-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                <Building2 className="w-5 h-5" />
              </div>
              <p className="font-sans font-bold text-sm text-black">
                {searchQuery
                  ? `No stores found matching "${searchQuery}"`
                  : nearbyOutlets !== null
                  ? "No stores found near your current location"
                  : "No stores found"}
              </p>
              <p className="text-xs text-[#555555] max-w-sm">
                {nearbyOutlets !== null
                  ? "We currently service outlets across Bihar. Reset to see all available stores."
                  : "Try searching for Patna, Gaya, Barbigha, or check spelling."}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="mt-2 rounded-full border-[#990000] bg-white text-[#990000] hover:bg-[#990000] hover:text-white font-semibold text-xs px-4 py-2 gap-1.5 transition-all shadow-2xs hover:shadow-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset & Show All Stores</span>
              </Button>
            </div>
          ) : (
            displayList.map((outlet) => {
              const isSelected = selectedOutlet?._id === outlet._id;
              return (
                <div
                  key={outlet._id}
                  onClick={() => confirmSelectOutlet(outlet)}
                  className={`p-4 rounded-2xl border-2 transition-all text-left flex flex-col justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? "!border-[#990000] bg-[#FFF4B8]/40 shadow-xs"
                      : "border-transparent bg-[#FAF5ED] hover:bg-[#FAF5ED]/80 hover:border-[#E8DCC8]"
                  }`}
                  style={isSelected ? { borderColor: "#990000" } : undefined}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-sans font-bold text-sm sm:text-base text-black">
                          {outlet.name}
                        </h4>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-tight bg-[#990000] text-white px-2 py-0.5 rounded-full shadow-2xs">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Selected</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#1A1A1A] mt-1 line-clamp-1">
                        {outlet.address?.street ? `${outlet.address.street}, ` : ""}
                        {outlet.address?.locality ? `${outlet.address.locality}, ` : ""}
                        {outlet.address?.city || "Patna"}, {outlet.address?.state || "Bihar"}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <Badge
                        variant={outlet.status === "active" ? "success" : "warning"}
                        className="text-[11px]"
                      >
                        {outlet.status === "active" ? "Open for Pickup" : "Closed"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#1A1A1A] pt-2 border-t border-[#E8DCC8]/60">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#990000]" />
                        <span>
                          {outlet.operatingHours?.openingTime || "06:00"} – {outlet.operatingHours?.closingTime || "21:00"}
                        </span>
                      </div>
                      {outlet.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#990000]" />
                          <span>{outlet.phone}</span>
                        </div>
                      )}
                    </div>
                    <a
                      href={getOutletGoogleMapsUrl(outlet)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#990000] hover:text-[#800000] hover:underline shrink-0"
                      title="Store Direction"
                    >
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>Direction</span>
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
