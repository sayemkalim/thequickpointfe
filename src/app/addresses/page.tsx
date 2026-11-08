"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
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
  ArrowLeft,
  Check,
  Lock,
} from "lucide-react";

function AddressesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "";

  const { user, isAuthenticated } = useAuthStore();
  const userId = (user as any)?._id || user?.id;

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [settingDefaultId, setSettingDefaultId] = useState<string | null>(null);

  // Dialog Modal State (Add & Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);

  const [formName, setFormName] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formPincode, setFormPincode] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formState, setFormState] = useState("");
  const [formIsPrimary, setFormIsPrimary] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load addresses
  const loadAddresses = useCallback(async () => {
    if (!userId || !isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await addressApi.getUserAddresses(userId);
      if (res && res.data) {
        const list = Array.isArray(res.data) ? res.data : [];
        setAddresses(list);
      }
    } catch (err) {
      console.error("Failed to fetch addresses:", err);
    } finally {
      setLoading(false);
    }
  }, [userId, isAuthenticated]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  // Open Dialog to Add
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
    setSuccessMessage(null);
    setIsModalOpen(true);
  };

  // Open Dialog to Edit
  const handleOpenEdit = (addr: SavedAddress) => {
    setEditingAddress(addr);
    setFormName(addr.name || "");
    setFormMobile(addr.mobile || "");
    setFormPincode(addr.pincode || "");
    setFormAddress(addr.address || addr.street || "");
    setFormCity(addr.city || "");
    setFormState(addr.state || "");
    setFormIsPrimary(Boolean(addr.isPrimary));
    setFormError(null);
    setSuccessMessage(null);
    setIsModalOpen(true);
  };

  // Pincode auto lookup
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

  // Submit Add / Edit in Modal
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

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
        const res = await addressApi.updateAddress(editingAddress._id, payload);
        if (res && (res.success || res.statusCode === 200)) {
          const updatedDoc = res.data;
          setAddresses((prev) =>
            prev.map((a) => (a._id === editingAddress._id ? updatedDoc : a))
          );
          setIsModalOpen(false);
          setEditingAddress(null);
          setSuccessMessage("Address updated successfully.");

          if (redirectUrl) {
            router.push(redirectUrl);
          }
        } else {
          setFormError(res?.message || "Failed to update address.");
        }
      } else {
        const res = await addressApi.createAddress(payload);
        if (res && (res.success || res.statusCode === 200)) {
          const newDoc = res.data;
          setAddresses((prev) => [newDoc, ...prev]);
          setIsModalOpen(false);
          setSuccessMessage("Address saved successfully.");

          if (redirectUrl) {
            router.push(redirectUrl);
          }
        } else {
          setFormError(res?.message || "Failed to save address.");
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

  // Delete Address
  const handleDeleteAddress = async (addrId: string) => {
    if (!confirm("Are you sure you want to delete this delivery address?")) {
      return;
    }

    setDeletingId(addrId);
    try {
      const res = await addressApi.deleteAddress(addrId);
      if (res && (res.success || res.statusCode === 200)) {
        setAddresses((prev) => prev.filter((a) => a._id !== addrId));
        setSuccessMessage("Address deleted successfully.");
      }
    } catch (err) {
      console.error("Failed to delete address:", err);
    } finally {
      setDeletingId(null);
    }
  };

  // Set as Default
  const handleSetDefault = async (addr: SavedAddress) => {
    setSettingDefaultId(addr._id);
    try {
      const res = await addressApi.updateAddress(addr._id, {
        name: addr.name,
        mobile: addr.mobile,
        pincode: addr.pincode,
        address: addr.address || addr.street || "",
        street: addr.street || addr.address || "",
        city: addr.city,
        state: addr.state,
        isPrimary: true,
      });

      if (res && (res.success || res.statusCode === 200)) {
        setAddresses((prev) =>
          prev.map((a) => ({
            ...a,
            isPrimary: a._id === addr._id,
          }))
        );
        setSuccessMessage("Default address updated.");
      }
    } catch (err) {
      console.error("Failed to set default address:", err);
    } finally {
      setSettingDefaultId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col font-sans">
        <Header />
        <div className="grow flex items-center justify-center p-4">
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 text-center max-w-sm space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
              <Lock className="w-6 h-6 stroke-[2]" />
            </div>
            <h2 className="font-sans font-bold text-2xl text-black">
              Sign in to View Addresses
            </h2>
            <p className="text-xs text-[#1A1A1A] leading-relaxed">
              Please sign in with your mobile OTP to view, add, and manage your delivery addresses.
            </p>
            <div className="pt-2">
              <Link href="/login?redirect=/addresses">
                <Button className="w-full rounded-full bg-[#990000] hover:bg-[#800000] text-white text-xs font-bold h-10 shadow-xs cursor-pointer">
                  Login with OTP
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8] font-sans">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Top Breadcrumb & Navigation */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#555555]">
              <Link href="/" className="hover:text-black">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#990000] font-semibold">Saved Addresses</span>
            </div>

            {redirectUrl && (
              <Link
                href={redirectUrl}
                className="text-xs font-bold text-[#8b1e1e] hover:underline flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Checkout</span>
              </Link>
            )}
          </div>

          {/* Page Title & Add Button */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-[#E8DCC8] gap-4">
            <div>
              <span className="text-[13px] font-semibold uppercase tracking-widest text-[#990000] block mb-1">
                Account Settings
              </span>
              <h1 className="text-3xl sm:text-4xl font-sans font-bold text-black tracking-tight">
                My Saved Addresses
              </h1>
              <p className="text-xs text-[#1A1A1A] mt-1">
                Manage your doorstep delivery addresses for fast and seamless checkout.
              </p>
            </div>

            <Button
              type="button"
              onClick={handleOpenAdd}
              className="rounded-full bg-[#8b1e1e] hover:bg-[#721818] text-white text-xs font-bold h-10 px-5 shadow-xs cursor-pointer inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Address</span>
            </Button>
          </div>

          {/* Success Message Banner */}
          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* ==================================================== */}
          {/* ADDRESS LIST (FULL-WIDTH / LAMBA HORIZONTAL CARDS)    */}
          {/* ==================================================== */}
          <div>
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-xs text-[#666666]">
                <Loader2 className="w-6 h-6 animate-spin text-[#990000]" />
                <span>Loading your saved addresses...</span>
              </div>
            ) : addresses.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D8CAB3] bg-[#FFFCF5] p-8 sm:p-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] mx-auto">
                  <MapPin className="w-6 h-6 stroke-[2]" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-sans font-bold text-lg text-black">
                    No saved addresses yet
                  </h3>
                  <p className="text-xs text-[#666666] max-w-sm mx-auto">
                    You haven&apos;t added any delivery address yet. Add an address now for instant checkout.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={handleOpenAdd}
                  className="rounded-full bg-[#8b1e1e] hover:bg-[#721818] text-white text-xs font-bold h-10 px-6 shadow-xs cursor-pointer inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Address</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {addresses.map((addr) => {
                  return (
                    <div
                      key={addr._id}
                      className={cn(
                        "w-full rounded-2xl sm:rounded-3xl border p-5 sm:p-6 transition-all relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FFFCF5] shadow-2xs",
                        addr.isPrimary
                          ? "border-[#8b1e1e] ring-1 ring-[#8b1e1e]"
                          : "border-[#E8DCC8] hover:border-black/40"
                      )}
                    >
                      <div className="space-y-2 grow">
                        {/* Header: Name, Mobile, Default Badge */}
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-sans font-bold text-base sm:text-lg text-black">
                            {addr.name}
                          </span>
                          <span className="text-xs text-[#888888]">•</span>
                          <span className="font-mono text-xs sm:text-sm text-[#444444] font-medium">
                            +91 {addr.mobile}
                          </span>

                          {addr.isPrimary && (
                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF4B8] text-[#8b1e1e] border border-[#E3CD9E] uppercase tracking-wider">
                              Default Address
                            </span>
                          )}
                        </div>

                        {/* Formatted Address (Long horizontal line) */}
                        <p className="text-xs sm:text-sm text-[#333333] leading-relaxed">
                          {addr.address || addr.street}
                          {addr.landmark ? `, Near ${addr.landmark}` : ""}, {" "}
                          <span className="font-semibold text-black">
                            {addr.city}, {addr.state} - {addr.pincode}
                          </span>
                        </p>
                      </div>

                      {/* Actions: Set Default, Edit, Delete */}
                      <div className="flex items-center gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E8DCC8]/70 shrink-0">
                        {!addr.isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(addr)}
                            disabled={settingDefaultId === addr._id}
                            className="px-3 py-1.5 rounded-lg border border-[#D8CAB3] bg-white text-xs font-semibold text-[#8b1e1e] hover:border-[#8b1e1e] hover:bg-[#FFF4B8]/30 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {settingDefaultId === addr._id ? "Setting..." : "Set as Default"}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenEdit(addr)}
                          className="px-3 py-1.5 rounded-lg border border-[#D8CAB3] bg-white text-[#444444] hover:text-black hover:border-black transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
                          title="Edit this address"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr._id)}
                          disabled={deletingId === addr._id}
                          className="px-3 py-1.5 rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium disabled:opacity-50"
                          title="Delete this address"
                        >
                          {deletingId === addr._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-red-700" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ==================================================== */}
      {/* ADD / EDIT ADDRESS DIALOG MODAL                     */}
      {/* ==================================================== */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg p-5 sm:p-6 bg-[#FFFCF5] border border-[#E8DCC8] rounded-3xl">
          <DialogHeader className="pb-3 border-b border-[#E8DCC8]">
            <DialogTitle className="font-sans font-bold text-lg text-black flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#990000]" />
              <span>{editingAddress ? "Edit Delivery Address" : "Add New Delivery Address"}</span>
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

            {/* Primary Default Checkbox */}
            <div className="flex items-center gap-2 pt-1">
              <input
                id="isPrimaryModalCheck"
                type="checkbox"
                checked={formIsPrimary}
                onChange={(e) => setFormIsPrimary(e.target.checked)}
                className="w-4 h-4 rounded text-[#990000] focus:ring-[#990000] border-[#E8DCC8] cursor-pointer"
              />
              <label htmlFor="isPrimaryModalCheck" className="text-xs text-[#1A1A1A] cursor-pointer select-none">
                Set this as my default delivery address
              </label>
            </div>

            {/* Modal Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E8DCC8]">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsModalOpen(false)}
                className="text-xs text-[#555555] hover:text-black rounded-lg cursor-pointer"
              >
                Cancel
              </Button>

              <Button
                type="submit"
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

      <Footer />
    </div>
  );
}

export default function AddressesPage() {
  return (
    <React.Suspense fallback={null}>
      <AddressesContent />
    </React.Suspense>
  );
}
