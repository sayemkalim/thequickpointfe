"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { addressApi } from "@/lib/api/endpoints";
import { SavedAddress, CreateAddressDto } from "@/types";
import { lookupPincode, fetchLocationByPincode } from "@/lib/pincode";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Phone,
  User,
  Loader2,
  AlertCircle,
  Check,
} from "lucide-react";

interface SavedAddressesSectionProps {
  selectedAddressId?: string | null;
  onSelectAddress?: (address: SavedAddress) => void;
  onAddressesLoaded?: (addresses: SavedAddress[]) => void;
  title?: string;
  variant?: "checkout" | "manage";
}

export default function SavedAddressesSection({
  selectedAddressId,
  onSelectAddress,
  onAddressesLoaded,
  title = "Saved Delivery Addresses",
  variant = "checkout",
}: SavedAddressesSectionProps) {
  const { user, isAuthenticated } = useAuthStore();

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeSelectedId, setActiveSelectedId] = useState<string | null>(
    selectedAddressId || null
  );

  // Dialog State (Add & Edit)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formPincode, setFormPincode] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formState, setFormState] = useState("");
  const [formIsPrimary, setFormIsPrimary] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const userId = (user as any)?._id || user?.id;

  const onAddressesLoadedRef = React.useRef(onAddressesLoaded);
  onAddressesLoadedRef.current = onAddressesLoaded;

  const onSelectAddressRef = React.useRef(onSelectAddress);
  onSelectAddressRef.current = onSelectAddress;

  const hasFetchedRef = React.useRef(false);

  // Fetch addresses stably without infinite re-render loops
  const loadAddresses = useCallback(async () => {
    if (!userId || !isAuthenticated) return;
    setLoading(true);
    try {
      const res = await addressApi.getUserAddresses(userId);
      if (res && res.data) {
        const list = Array.isArray(res.data) ? res.data : [];
        setAddresses(list);
        if (onAddressesLoadedRef.current) {
          onAddressesLoadedRef.current(list);
        }

        // Auto-select primary or first address if none selected yet
        if (list.length > 0) {
          const primary = list.find((a) => a.isPrimary) || list[0];
          setActiveSelectedId((prev) => {
            const nextId = prev || primary._id;
            if (!prev && onSelectAddressRef.current) {
              onSelectAddressRef.current(primary);
            }
            return nextId;
          });
        }
      }
    } catch (err) {
      console.error("Failed to fetch saved addresses:", err);
    } finally {
      setLoading(false);
    }
  }, [userId, isAuthenticated]);

  useEffect(() => {
    if (!hasFetchedRef.current && userId && isAuthenticated) {
      hasFetchedRef.current = true;
      loadAddresses();
    }
  }, [userId, isAuthenticated, loadAddresses]);

  useEffect(() => {
    if (selectedAddressId && selectedAddressId !== activeSelectedId) {
      setActiveSelectedId(selectedAddressId);
    }
  }, [selectedAddressId, activeSelectedId]);

  // Open Form to Add New
  const handleOpenAdd = () => {
    setEditingAddress(null);
    setFormName(user?.name || "");
    const cleanDigits = (user?.phone || "").replace(/\D/g, "");
    setFormMobile(cleanDigits.length > 10 ? cleanDigits.slice(-10) : cleanDigits);
    setFormPincode("");
    setFormAddress("");
    setFormCity("");
    setFormState("");
    setFormIsPrimary(addresses.length === 0);
    setFormError(null);
    setIsFormOpen(true);
  };

  // Open Form to Edit Existing
  const handleOpenEdit = (addr: SavedAddress, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingAddress(addr);
    setFormName(addr.name || "");
    setFormMobile(addr.mobile || "");
    setFormPincode(addr.pincode || "");
    setFormAddress(addr.address || addr.street || "");
    setFormCity(addr.city || "");
    setFormState(addr.state || "");
    setFormIsPrimary(Boolean(addr.isPrimary));
    setFormError(null);
    setIsFormOpen(true);
  };

  // Handle Pincode Auto Lookup
  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanPin = e.target.value.replace(/\D/g, "").slice(0, 6);
    setFormPincode(cleanPin);

    if (cleanPin.length === 6) {
      const loc = lookupPincode(cleanPin);
      if (loc) {
        if (loc.city) setFormCity(loc.city);
        if (loc.state) setFormState(loc.state);
      } else {
        fetchLocationByPincode(cleanPin).then((res) => {
          if (res) {
            if (res.city) setFormCity(res.city);
            if (res.state) setFormState(res.state);
          }
        });
      }
    }
  };

  // Handle Save (Create or Update)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanMobile = formMobile.replace(/\D/g, "");
    if (!formName.trim()) {
      setFormError("Please enter recipient name.");
      return;
    }
    if (cleanMobile.length < 10) {
      setFormError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (formPincode.replace(/\D/g, "").length !== 6) {
      setFormError("Please enter a valid 6-digit delivery pincode.");
      return;
    }
    if (!formAddress.trim()) {
      setFormError("Please enter complete street address / building info.");
      return;
    }
    if (!formCity.trim() || !formState.trim()) {
      setFormError("Please enter city and state.");
      return;
    }

    setIsSubmitting(true);

    const payload: CreateAddressDto = {
      name: formName.trim(),
      mobile: cleanMobile.slice(-10),
      pincode: formPincode.trim(),
      address: formAddress.trim(),
      street: formAddress.trim(),
      city: formCity.trim(),
      state: formState.trim(),
      isPrimary: formIsPrimary,
    };

    try {
      if (editingAddress) {
        // UPDATE
        if (editingAddress._id.startsWith("guest_") || !isAuthenticated) {
          const updatedDoc: SavedAddress = {
            ...editingAddress,
            ...payload,
          };
          setAddresses((prev) =>
            prev.map((a) => (a._id === editingAddress._id ? updatedDoc : a))
          );
          if (activeSelectedId === editingAddress._id && onSelectAddress) {
            onSelectAddress(updatedDoc);
          }
          setIsFormOpen(false);
        } else {
          const res = await addressApi.updateAddress(editingAddress._id, payload);
          if (res && (res.success || res.statusCode === 200)) {
            const updatedDoc = res.data;
            setAddresses((prev) =>
              prev.map((a) => (a._id === editingAddress._id ? updatedDoc : a))
            );
            if (activeSelectedId === editingAddress._id && onSelectAddress) {
              onSelectAddress(updatedDoc);
            }
            setIsFormOpen(false);
          } else {
            setFormError(res?.message || "Failed to update address.");
          }
        }
      } else {
        // CREATE
        if (!isAuthenticated) {
          const newDoc: SavedAddress = {
            _id: "guest_" + Date.now(),
            user: "guest",
            name: payload.name,
            mobile: payload.mobile,
            pincode: payload.pincode,
            address: payload.address,
            street: payload.street,
            city: payload.city,
            state: payload.state,
            isPrimary: true,
          };
          setAddresses((prev) => [newDoc, ...prev]);
          setActiveSelectedId(newDoc._id);
          if (onSelectAddress) {
            onSelectAddress(newDoc);
          }
          setIsFormOpen(false);
        } else {
          const res = await addressApi.createAddress(payload);
          if (res && (res.success || res.statusCode === 200)) {
            const newDoc = res.data;
            setAddresses((prev) => [newDoc, ...prev]);
            setActiveSelectedId(newDoc._id);
            if (onSelectAddress) {
              onSelectAddress(newDoc);
            }
            setIsFormOpen(false);
          } else {
            setFormError(res?.message || "Failed to save address.");
          }
        }
      }
    } catch (err: any) {
      setFormError(
        err?.response?.data?.message || err?.message || "Could not save address. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (addrId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm("Are you sure you want to remove this delivery address?")) {
      return;
    }

    if (addrId.startsWith("guest_") || !isAuthenticated) {
      const remaining = addresses.filter((a) => a._id !== addrId);
      setAddresses(remaining);
      if (activeSelectedId === addrId) {
        const next = remaining[0] || null;
        setActiveSelectedId(next ? next._id : null);
        if (next && onSelectAddress) {
          onSelectAddress(next);
        }
      }
      return;
    }

    setDeletingId(addrId);
    try {
      const res = await addressApi.deleteAddress(addrId);
      if (res && (res.success || res.statusCode === 200)) {
        const remaining = addresses.filter((a) => a._id !== addrId);
        setAddresses(remaining);
        if (activeSelectedId === addrId) {
          const next = remaining[0] || null;
          setActiveSelectedId(next ? next._id : null);
          if (next && onSelectAddress) {
            onSelectAddress(next);
          }
        }
      }
    } catch (err) {
      console.error("Failed to delete address:", err);
    } finally {
      setDeletingId(null);
    }
  };

  // Selection handler
  const handleSelect = (addr: SavedAddress) => {
    setActiveSelectedId(addr._id);
    if (onSelectAddress) {
      onSelectAddress(addr);
    }
  };

  // Active address object
  const currentAddress =
    addresses.find((a) => a._id === activeSelectedId) || addresses[0] || null;

  return (
    <div className="space-y-3">
      {/* ==================================================== */}
      {/* VARIANT 1: CHECKOUT MODE (CLEAN DISPLAY & ACTIONS)    */}
      {/* ==================================================== */}
      {variant === "checkout" ? (
        <>
          {loading && addresses.length === 0 ? (
            <div className="py-2.5 flex items-center gap-2 text-xs text-[#666666]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#990000]" />
              <span>Loading saved address...</span>
            </div>
          ) : addresses.length === 0 ? (
            /* Clean Empty State with Add Address button */
            <div className="rounded-2xl border border-dashed border-[#D8CAB3] bg-[#FFFDF5] p-5 sm:p-6 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] mx-auto">
                <MapPin className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="space-y-0.5">
                <p className="font-sans font-bold text-sm text-[#111111]">
                  No delivery address added yet
                </p>
                <p className="text-xs text-[#666666]">
                  Add your delivery address to get your order dispatched to your doorstep.
                </p>
              </div>
              <Button
                type="button"
                onClick={handleOpenAdd}
                className="rounded-full bg-[#8b1e1e] hover:bg-[#721818] text-white text-xs font-bold h-9 px-5 shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Delivery Address</span>
              </Button>
            </div>
          ) : currentAddress ? (
            <div className="space-y-3">
              {/* If multiple saved addresses, show sleek switcher chips */}
              {addresses.length > 1 && (
                <div className="flex items-center gap-2 flex-wrap pb-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666] shrink-0">
                    Saved Addresses:
                  </span>
                  {addresses.map((addr) => {
                    const isSelected = activeSelectedId === addr._id;
                    return (
                      <button
                        key={addr._id}
                        type="button"
                        onClick={() => handleSelect(addr)}
                        className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer",
                          isSelected
                            ? "bg-[#8b1e1e] text-white border-[#8b1e1e] shadow-2xs"
                            : "bg-white text-[#444444] border-[#D8CAB3] hover:border-black hover:bg-[#FAF5ED]"
                        )}
                      >
                        <span>{addr.name}</span>
                        <span className={isSelected ? "text-white/80" : "text-[#777777]"}>
                          • {addr.city} ({addr.pincode})
                        </span>
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Active Delivery Address Card (Long / Full-Width) */}
              <div className="w-full rounded-2xl sm:rounded-3xl border border-[#D8CAB3] bg-[#FFFDF5] p-5 sm:p-6 space-y-3.5 shadow-2xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-sans font-bold text-sm sm:text-base text-[#111111]">
                        {currentAddress.name}
                      </span>
                      <span className="text-xs text-[#888888]">•</span>
                      <span className="font-mono text-xs sm:text-sm text-[#444444] font-medium">
                        +91 {currentAddress.mobile}
                      </span>

                      {currentAddress.isPrimary && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4B8] text-[#8b1e1e] border border-[#E3CD9E] uppercase tracking-wider">
                          Default
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-[#333333] leading-relaxed pt-1">
                      {currentAddress.address || currentAddress.street}
                      {currentAddress.landmark ? `, Near ${currentAddress.landmark}` : ""}
                      <br />
                      <span className="font-semibold text-black">
                        {currentAddress.city}, {currentAddress.state} - {currentAddress.pincode}
                      </span>
                    </p>
                  </div>

                  {/* Add New Address Button (Opens dialog modal directly) */}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleOpenAdd}
                    className="h-8 px-3 rounded-full text-xs font-semibold border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add New</span>
                  </Button>
                </div>

                {/* Bottom Bar: Confirmed indicator & Edit / Delete */}
                <div className="pt-2.5 border-t border-[#E8DCC8] flex items-center justify-between text-xs flex-wrap gap-2">
                  <span className="text-emerald-800 font-semibold flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Delivering to this address</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleOpenEdit(currentAddress, e)}
                      className="text-xs font-semibold text-[#444444] hover:text-black hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    <span className="text-[#D8CAB3]">|</span>

                    <button
                      type="button"
                      onClick={(e) => handleDelete(currentAddress._id, e)}
                      disabled={deletingId === currentAddress._id}
                      className="text-xs font-semibold text-red-700 hover:text-red-900 hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {deletingId === currentAddress._id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </>
      ) : (
        /* ==================================================== */
        /* VARIANT 2: MANAGE MODE                               */
        /* ==================================================== */
        <>
          <div className="flex items-center justify-between pb-2 border-b border-[#E8DCC8]">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e]">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <h3 className="font-sans font-bold text-sm sm:text-base text-black">
                {title}
              </h3>
              {addresses.length > 0 && (
                <span className="text-xs text-[#666666] font-medium">
                  ({addresses.length})
                </span>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenAdd}
              className="text-xs font-semibold rounded-full h-7.5 px-3 bg-white border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Address</span>
            </Button>
          </div>

          {loading && addresses.length === 0 ? (
            <div className="py-2.5 flex items-center gap-2 text-xs text-[#666666]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#990000]" />
              <span>Loading saved addresses...</span>
            </div>
          ) : addresses.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-[#E8DCC8] bg-[#FAF5ED]/50 text-center">
              <p className="text-xs text-[#555555]">
                No saved addresses yet. Click &quot;+ Add Address&quot; to save one.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {addresses.map((addr) => {
                const isSelected = activeSelectedId === addr._id;

                return (
                  <div
                    key={addr._id}
                    onClick={() => handleSelect(addr)}
                    className={cn(
                      "w-full p-4 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all cursor-pointer relative flex flex-col sm:flex-row sm:items-center justify-between gap-4",
                      isSelected
                        ? "bg-[#FFFDF5] border-[#990000] ring-1 ring-[#990000] shadow-xs"
                        : "bg-[#fefbf3] border-[#E8DCC8] hover:border-black/40 hover:bg-[#FAF5ED]"
                    )}
                  >
                    <div className="grow space-y-1.5">
                      {/* Top: Name, Phone & Radio Check */}
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <div
                          className={cn(
                            "w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors",
                            isSelected
                              ? "border-[#990000] bg-[#990000] text-white"
                              : "border-[#999999] bg-white"
                          )}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </div>
                        <p className="font-sans font-bold text-sm sm:text-base text-black">
                          {addr.name}
                        </p>
                        <span className="text-xs text-[#888888]">•</span>
                        <p className="text-xs font-mono text-[#555555]">
                          +91 {addr.mobile}
                        </p>

                        {addr.isPrimary && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4B8] text-[#8b1e1e] border border-[#E3CD9E] uppercase tracking-wider shrink-0">
                            Default
                          </span>
                        )}
                      </div>

                      {/* Address Text */}
                      <p className="text-xs sm:text-sm text-[#333333] leading-relaxed pl-6 sm:pl-6.5">
                        {addr.address || addr.street}
                        {addr.landmark ? `, Near ${addr.landmark}` : ""}, {" "}
                        <span className="font-semibold text-black">
                          {addr.city}, {addr.state} - {addr.pincode}
                        </span>
                      </p>
                    </div>

                    {/* Bottom Actions: Edit & Delete */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-[#E8DCC8]/60 shrink-0">
                      <span className="text-[11px] font-semibold text-[#8b1e1e] sm:hidden">
                        {isSelected ? "Selected" : "Click to select"}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => handleOpenEdit(addr, e)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#D8CAB3] bg-white text-[#555555] hover:text-black hover:border-black transition-colors cursor-pointer flex items-center gap-1 text-xs"
                          title="Edit address"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDelete(addr._id, e)}
                          disabled={deletingId === addr._id}
                          className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50 transition-colors cursor-pointer flex items-center gap-1 text-xs disabled:opacity-50"
                          title="Delete address"
                        >
                          {deletingId === addr._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#990000]" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ==================================================== */}
      {/* EDIT ADDRESS DIALOG MODAL (NO ADDRESS TYPE)          */}
      {/* ==================================================== */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-lg p-5 sm:p-6 bg-[#FFFCF5] border border-[#E8DCC8] rounded-3xl">
          <DialogHeader className="pb-3 border-b border-[#E8DCC8]">
            <DialogTitle className="font-sans font-bold text-lg text-black flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#990000]" />
              <span>{editingAddress ? "Edit Saved Address" : "Add New Delivery Address"}</span>
            </DialogTitle>
          </DialogHeader>

          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitForm} className="space-y-3.5 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Recipient Name */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-black uppercase tracking-wider block">
                  Full Name *
                </label>
                <Input
                  required
                  type="text"
                  placeholder="Full Name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="h-10 text-xs bg-[#FAF5ED] border-[#E8DCC8] text-black"
                />
              </div>

              {/* Mobile Phone */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-black uppercase tracking-wider block">
                  Mobile Number *
                </label>
                <div className="flex items-center">
                  <span className="h-10 px-2.5 rounded-l-md border border-r-0 border-[#E8DCC8] bg-[#E8DCC8]/40 text-xs font-mono font-medium text-black flex items-center">
                    +91
                  </span>
                  <Input
                    required
                    type="tel"
                    maxLength={10}
                    placeholder="10-digit number"
                    value={formMobile}
                    onChange={(e) => setFormMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="h-10 text-xs bg-[#FAF5ED] border-[#E8DCC8] text-black rounded-l-none font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Pincode with Auto Lookup */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-black uppercase tracking-wider block">
                  Pincode *
                </label>
                <Input
                  required
                  type="text"
                  maxLength={6}
                  placeholder="6-digit PIN"
                  value={formPincode}
                  onChange={handlePincodeChange}
                  className="h-10 text-xs bg-[#FAF5ED] border-[#E8DCC8] text-black font-mono font-bold tracking-wider"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-black uppercase tracking-wider block">
                  City *
                </label>
                <Input
                  required
                  type="text"
                  placeholder="City / District"
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                  className="h-10 text-xs bg-[#FAF5ED] border-[#E8DCC8] text-black"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-black uppercase tracking-wider block">
                  State *
                </label>
                <Input
                  required
                  type="text"
                  placeholder="State"
                  value={formState}
                  onChange={(e) => setFormState(e.target.value)}
                  className="h-10 text-xs bg-[#FAF5ED] border-[#E8DCC8] text-black"
                />
              </div>
            </div>

            {/* Complete Address / Street */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-black uppercase tracking-wider block">
                House No, Street, Road, Locality *
              </label>
              <textarea
                required
                rows={2}
                placeholder="Flat / House No., Apartment name, Street, Landmark"
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-[#E8DCC8] bg-[#FAF5ED] text-xs text-black placeholder:text-[#555555] focus:outline-none focus:border-[#990000]"
              />
            </div>

            {/* Primary Checkbox */}
            {isAuthenticated && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  id="isPrimaryCheckboxModal"
                  type="checkbox"
                  checked={formIsPrimary}
                  onChange={(e) => setFormIsPrimary(e.target.checked)}
                  className="w-4 h-4 rounded text-[#990000] focus:ring-[#990000] border-[#E8DCC8] cursor-pointer"
                />
                <label htmlFor="isPrimaryCheckboxModal" className="text-xs text-[#1A1A1A] cursor-pointer select-none">
                  Make this my default delivery address
                </label>
              </div>
            )}

            {/* Modal Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E8DCC8]">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsFormOpen(false)}
                className="text-xs text-[#555555] hover:text-black rounded-lg cursor-pointer"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting}
                className="text-xs font-bold rounded-lg px-5 h-9 bg-[#990000] hover:bg-[#800000] text-white shadow-xs cursor-pointer flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>{editingAddress ? "Save Changes" : "Save Address"}</span>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
