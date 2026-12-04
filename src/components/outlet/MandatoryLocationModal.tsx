"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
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
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import {
  MapPin,
  Navigation,
  Loader2,
  Search,
  Building2,
  Clock,
  Phone,
  AlertCircle,
  X,
} from "lucide-react";

export default function MandatoryLocationModal() {
  const { selectedOutlet, setOutlet } = useOutletStore();
  const { data: allOutlets, isLoading: isLoadingOutlets } = useOutlets();

  const [isMounted, setIsMounted] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [hasDenied, setHasDenied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showStoreSelector, setShowStoreSelector] = useState(false);
  const [detectedNearbyOutlets, setDetectedNearbyOutlets] = useState<Outlet[] | null>(null);

  const handleSelectOutlet = useCallback(
    (outlet: Outlet, openSelectorAfter = false) => {
      setOutlet(outlet);
      setLocationError(null);
      if (openSelectorAfter) {
        setShowStoreSelector(true);
      }
    },
    [setOutlet]
  );

  const requestLocation = useCallback(
    (openSelectorOnSuccess = true) => {
      if (typeof window === "undefined" || !navigator.geolocation) {
        setLocationError("GPS location is not supported on your device. Please select your store below.");
        setHasDenied(true);
        return;
      }

      setIsLocating(true);
      setLocationError(null);

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords;

            // 1. Attempt nearby outlets API with wide radius
            let nearest: Outlet | null = null;
            let nearbyList: Outlet[] | null = null;
            try {
              const res = await outletApi.getNearbyOutlets({
                latitude,
                longitude,
                radiusKm: 300,
              });
              if (res.success && res.data && res.data.length > 0) {
                nearbyList = res.data;
                nearest = res.data[0];
              }
            } catch {
              // API fallback
            }

            // 2. Client-side distance calculation fallback against all active outlets
            if (!nearest) {
              const outletsList =
                allOutlets && allOutlets.length > 0
                  ? allOutlets
                  : (await outletApi.getAllOutlets()).data || [];
              const result = findNearestOutlet(latitude, longitude, outletsList);
              if (result?.outlet) {
                nearest = result.outlet;
              }
            }

            if (nearbyList && nearbyList.length > 0) {
              setDetectedNearbyOutlets(nearbyList);
            }

            if (nearest) {
              handleSelectOutlet(nearest, openSelectorOnSuccess);
            } else if (allOutlets && allOutlets.length > 0) {
              handleSelectOutlet(allOutlets[0], openSelectorOnSuccess);
            }
          } catch (err: unknown) {
            const error = err as Error;
            setLocationError(
              error.message ||
                "Unable to find a store using your location. Please select your nearest store below."
            );
            setHasDenied(true);
          } finally {
            setIsLocating(false);
          }
        },
        (err) => {
          setIsLocating(false);
          setHasDenied(true);
          if (err.code === 1) {
            setLocationError(
              "Location permission was denied. Please enable location in your browser or select your nearest store below."
            );
          } else {
            setLocationError(
              "Could not retrieve your location. Please select your nearest store below."
            );
          }
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    },
    [allOutlets, handleSelectOutlet]
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Attempt automatic detection on initial load if no store is selected
  useEffect(() => {
    if (!isMounted) return;
    if (selectedOutlet) return;

    // Check if permission was already granted previously
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((permissionStatus) => {
          if (permissionStatus.state === "granted") {
            requestLocation(true);
          }
        })
        .catch(() => {
          // Permissions API query not supported for geolocation in some browsers
        });
    }
  }, [isMounted, selectedOutlet, requestLocation]);

  const filteredOutlets = useMemo(() => {
    const list = allOutlets || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter((o) => {
      const nameMatch = o.name?.toLowerCase().includes(q);
      const localityMatch = o.address?.locality?.toLowerCase().includes(q);
      const cityMatch = o.address?.city?.toLowerCase().includes(q);
      const streetMatch = o.address?.street?.toLowerCase().includes(q);
      const codeMatch = o.code?.toLowerCase().includes(q);
      return nameMatch || localityMatch || cityMatch || streetMatch || codeMatch;
    });
  }, [allOutlets, searchQuery]);

  // If already hydrated and an outlet is selected (and store selector isn't open), do not render
  if (!isMounted || (selectedOutlet && !showStoreSelector)) {
    return null;
  }

  return (
    <>
      {!selectedOutlet && (
        <Dialog open={true} onOpenChange={() => {}}>
          <DialogContent
            className="sm:max-w-md w-full bg-[#FFFCF5] border border-[#E8DCC8] p-6 rounded-3xl shadow-xl space-y-4 max-h-[90vh] overflow-y-auto [&>button]:hidden"
          >
            <DialogHeader className="space-y-2 text-center items-center">
              <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000] mx-auto shadow-2xs">
                <Navigation className="w-7 h-7" />
              </div>

              <DialogTitle className="font-sans font-bold text-xl sm:text-2xl text-black">
                Enable Location
              </DialogTitle>

              <DialogDescription className="text-xs sm:text-sm text-[#333333] max-w-sm mx-auto leading-relaxed">
                Please enable location access to order fresh dairy products from The Quick Point and pick up from your nearest store.
              </DialogDescription>
            </DialogHeader>

            {/* Primary Action Button: Enable Location */}
            <div className="space-y-2 pt-1">
              <Button
                type="button"
                variant="primary"
                className="w-full justify-center gap-2 py-3.5 h-auto text-sm font-bold bg-[#990000] hover:bg-[#800000] text-white rounded-xl shadow-xs cursor-pointer"
                onClick={() => requestLocation(true)}
                disabled={isLocating}
              >
                {isLocating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Finding nearest store...</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-4 h-4 shrink-0" />
                    <span>Enable Your Device Location</span>
                  </>
                )}
              </Button>

              <p className="text-[11px] text-[#666666] text-center font-medium">
                Once location is enabled, the nearest store will be selected automatically.
              </p>
            </div>

            {/* Error or Denied State: Manual Bihar Store Selection */}
            {(locationError || hasDenied) && (
              <div className="space-y-3 pt-2 border-t border-[#E8DCC8]/80 animate-in fade-in">
                {locationError && (
                  <div className="p-3 text-xs bg-amber-50 text-amber-900 border border-amber-200 rounded-xl flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>{locationError}</span>
                  </div>
                )}

                <div className="text-left">
                  <span className="text-xs font-bold text-black block mb-1.5">
                    Or select your nearest store in Bihar:
                  </span>

                  {/* Search Outlets */}
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-3 w-3.5 h-3.5 text-[#666666]" />
                    <Input
                      placeholder="Search store or city (e.g. Patna, Bihar Sharif)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-8 h-9 text-xs"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2.5 top-2.5 text-[#666666] hover:text-black cursor-pointer"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Store List */}
                  <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                    {isLoadingOutlets ? (
                      <div className="py-4 text-center text-xs text-[#666666]">
                        Loading stores...
                      </div>
                    ) : filteredOutlets.length === 0 ? (
                      <div className="py-4 text-center text-xs text-[#666666]">
                        No stores found
                      </div>
                    ) : (
                      filteredOutlets.map((outlet) => (
                        <div
                          key={outlet._id}
                          onClick={() => handleSelectOutlet(outlet, false)}
                          className="p-3 rounded-xl border border-[#E8DCC8] hover:border-[#990000] bg-white hover:bg-[#FFF4B8]/30 transition-all cursor-pointer flex flex-col gap-1 text-left"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs text-black">
                              {outlet.name}
                            </span>
                            <Badge
                              variant="accent"
                              className="bg-[#FFF4B8] text-[#990000] text-[10px] px-1.5 py-0 border-none shrink-0"
                            >
                              Select
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E8DCC8]/50">
                            <div className="flex items-center gap-1.5 text-[11px] text-[#555555] min-w-0">
                              <MapPin className="w-3 h-3 text-[#990000] shrink-0" />
                              <span className="truncate">
                                {[
                                  outlet.address?.street,
                                  outlet.address?.locality,
                                  outlet.address?.city,
                                ]
                                  .filter(Boolean)
                                  .join(", ")}
                              </span>
                            </div>
                            <a
                              href={getOutletGoogleMapsUrl(outlet)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-[10px] font-bold text-[#990000] hover:underline shrink-0"
                              title="Store Direction"
                            >
                              Direction
                            </a>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      <OutletSelectorModal
        isOpen={showStoreSelector}
        onClose={() => setShowStoreSelector(false)}
        initialNearbyOutlets={detectedNearbyOutlets}
      />
    </>
  );
}
