"use client";

import React, { useState } from "react";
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
import { useCartStore } from "@/store/useCartStore";
import { useOutlets } from "@/hooks/useDairyData";
import { outletApi } from "@/lib/api/endpoints";
import { Outlet } from "@/types";
import {
  MapPin,
  Navigation,
  Search,
  CheckCircle2,
  Clock,
  Phone,
  Lock,
  AlertCircle,
  Building2,
} from "lucide-react";

interface OutletSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OutletSelectorModal({
  isOpen,
  onClose,
}: OutletSelectorModalProps) {
  const { selectedOutlet, isQrLocked, setOutlet, unlockOutlet } = useOutletStore();
  const { items, clearCart } = useCartStore();
  const { data: allOutlets, isLoading: isLoadingAll } = useOutlets();

  const [searchQuery, setSearchQuery] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [nearbyOutlets, setNearbyOutlets] = useState<Outlet[] | null>(null);
  const [showCartWarningFor, setShowCartWarningFor] = useState<Outlet | null>(null);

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
          const res = await outletApi.getNearbyOutlets({
            latitude,
            longitude,
            radiusKm: 25,
          });

          if (res.success && res.data) {
            setNearbyOutlets(res.data);
          } else {
            setLocationError("No active outlets found within 25km of your location.");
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
            "Location access was denied. Please select your Bihar outlet manually below."
          );
        } else {
          setLocationError("Unable to retrieve your location. Please select manually.");
        }
      },
      { timeout: 10000 }
    );
  };

  const confirmSelectOutlet = (outlet: Outlet) => {
    if (items.length > 0 && selectedOutlet && selectedOutlet._id !== outlet._id) {
      setShowCartWarningFor(outlet);
      return;
    }

    applyOutletSelection(outlet);
  };

  const applyOutletSelection = (outlet: Outlet) => {
    if (showCartWarningFor) {
      clearCart();
      setShowCartWarningFor(null);
    }
    const success = setOutlet(outlet);
    if (success) {
      onClose();
    }
  };

  const displayList = (nearbyOutlets || allOutlets || []).filter((o) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = o.name?.toLowerCase().includes(q);
    const localityMatch = o.address?.locality?.toLowerCase().includes(q);
    const cityMatch = o.address?.city?.toLowerCase().includes(q);
    const streetMatch = o.address?.street?.toLowerCase().includes(q);
    const codeMatch = o.code?.toLowerCase().includes(q);
    return nameMatch || localityMatch || cityMatch || streetMatch || codeMatch;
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
              <DialogTitle>Select Pickup Outlet</DialogTitle>
              <DialogDescription>
                Choose your nearest QuickPoint dairy counter in Bihar for chilled pickup.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* QR Locked State Banner */}
        {isQrLocked && selectedOutlet && (
          <div className="p-4 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] flex items-start gap-3">
            <Lock className="w-4 h-4 text-[#990000] shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-serif font-bold text-[#29231F]">
                Connected via Store QR: {selectedOutlet.name}
              </p>
              <p className="text-[#6F665C] mt-0.5">
                Your order is currently locked to this outlet.
              </p>
              <button
                onClick={() => {
                  unlockOutlet();
                }}
                className="mt-1.5 text-xs font-semibold text-[#990000] hover:underline cursor-pointer"
              >
                Unlock to select another outlet
              </button>
            </div>
          </div>
        )}

        {/* Warning Dialog when switching outlet with cart items */}
        {showCartWarningFor && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-serif font-bold text-amber-900">Switching Outlet?</p>
                <p className="text-amber-800 mt-0.5">
                  You currently have {items.length} item(s) in your cart for{" "}
                  <strong>{selectedOutlet?.name}</strong>. Switching will reset your cart to match {showCartWarningFor.name}&apos;s live stock.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCartWarningFor(null)}
              >
                Keep Current
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => applyOutletSelection(showCartWarningFor)}
              >
                Switch & Reset
              </Button>
            </div>
          </div>
        )}

        {/* Location Detection Button */}
        {!isQrLocked && (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="default"
              className="w-full justify-center gap-2 font-semibold"
              onClick={handleUseLocation}
              disabled={isLocating}
            >
              <Navigation className={`w-3.5 h-3.5 text-[#990000] ${isLocating ? "animate-spin" : ""}`} />
              {isLocating ? "Detecting location..." : "Use My Current Location"}
            </Button>
          </div>
        )}

        {locationError && (
          <div className="p-3 text-xs bg-red-50 text-red-700 border border-red-200 rounded-xl">
            {locationError}
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[#6F665C]" />
          <Input
            placeholder="Search by area, locality, or city (e.g. Patna, Gaya)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11"
            disabled={isQrLocked}
          />
        </div>

        {/* Outlets Listing */}
        <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
          {isLoadingAll ? (
            <div className="py-8 text-center text-xs text-[#6F665C]">
              Loading QuickPoint outlets...
            </div>
          ) : displayList.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#6F665C] bg-[#FFF4B8]/30 rounded-2xl p-4">
              <Building2 className="w-6 h-6 text-[#6F665C]/50 mx-auto mb-1.5" />
              <p className="font-serif font-bold text-[#29231F]">No outlets found matching &quot;{searchQuery}&quot;</p>
              <p className="text-[#6F665C] mt-0.5">
                Try searching for Patna, Gaya, Muzaffarpur, or check spelling.
              </p>
            </div>
          ) : (
            displayList.map((outlet) => {
              const isSelected = selectedOutlet?._id === outlet._id;
              return (
                <div
                  key={outlet._id}
                  onClick={() => !isQrLocked && confirmSelectOutlet(outlet)}
                  className={`p-4 rounded-2xl border transition-all text-left flex flex-col justify-between gap-3 ${
                    isSelected
                      ? "border-[#990000] bg-[#FFF4B8]/40 ring-1 ring-[#990000]"
                      : "border-[#E8DCC8] bg-[#FFFCF5] hover:border-[#990000]/60 hover:bg-white"
                  } ${isQrLocked ? "opacity-75 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-sm sm:text-base text-[#29231F]">
                          {outlet.name}
                        </h4>
                        <Badge variant="outline" className="text-[11px] font-mono">
                          {outlet.code}
                        </Badge>
                        {isSelected && (
                          <Badge variant="primary" className="text-[11px] gap-1">
                            <CheckCircle2 className="w-3 h-3 text-[#FFF4B8]" /> Selected
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#6F665C] mt-1 line-clamp-1">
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

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#6F665C] pt-1.5 border-t border-[#E8DCC8]/60">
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
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
