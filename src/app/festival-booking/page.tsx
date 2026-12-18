"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import LoginModal from "@/components/auth/LoginModal";
import { festivalBookingApi } from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  CalendarClock,
  Store,
  Clock,
  Search,
  Minus,
  Plus,
  MapPin,
  Phone,
  Lock,
  CheckCircle2,
  Loader2,
  Package,
} from "lucide-react";

const formatIndianDate = (val?: string) => {
  if (!val) return "";
  const iso = String(val).slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const loadCashfreeSdk = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("Browser required"));
    if ((window as any).Cashfree) return resolve((window as any).Cashfree);
    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.onload = () => {
      if ((window as any).Cashfree) resolve((window as any).Cashfree);
      else reject(new Error("Cashfree SDK failed to initialize"));
    };
    script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
    document.body.appendChild(script);
  });
};

export default function FestivalBookingPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["festival-booking-active"],
    queryFn: () => festivalBookingApi.getActive(),
  });

  const payload = data?.data;
  const campaign = payload?.campaign || null;
  const products = payload?.products || [];
  const outlets = payload?.outlets || [];

  const [selectedOutletId, setSelectedOutletId] = useState("");
  const [outletSearch, setOutletSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [pickupDate, setPickupDate] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<any>(null);

  const minPickupDate = campaign ? String(campaign.pickupFrom).slice(0, 10) : "";
  const maxPickupDate = campaign ? String(campaign.pickupTo).slice(0, 10) : "";

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || "");
      setCustomerPhone((prev) => prev || user.phone || "");
      setCustomerEmail((prev) => prev || user.email || "");
    }
  }, [user]);

  useEffect(() => {
    if (campaign) {
      setPickupDate((prev) => prev || String(campaign.pickupFrom).slice(0, 10));
      setPickupSlot((prev) => prev || campaign.timeSlots?.[0] || "");
    }
  }, [campaign]);

  useEffect(() => {
    if (outlets.length > 0 && !selectedOutletId) {
      setSelectedOutletId(outlets[0]._id);
    }
  }, [outlets, selectedOutletId]);

  const selectedOutlet = outlets.find((o: any) => o._id === selectedOutletId) || null;

  const filteredOutlets = useMemo(() => {
    const q = outletSearch.trim().toLowerCase();
    if (!q) return outlets;
    return outlets.filter((o: any) => {
      const addr = [o.address?.street, o.address?.city, o.address?.pincode]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return (
        String(o.name || "").toLowerCase().includes(q) ||
        addr.includes(q) ||
        String(o.phone || "").includes(q)
      );
    });
  }, [outlets, outletSearch]);

  const selectedItems = useMemo(
    () =>
      products
        .filter((p) => (qtyMap[p._id] || 0) > 0)
        .map((p) => ({ product: p, quantity: qtyMap[p._id] || 0 })),
    [products, qtyMap]
  );

  const totalAmount = useMemo(
    () =>
      selectedItems.reduce(
        (sum, it) => sum + Number(it.product.price || 0) * it.quantity,
        0
      ),
    [selectedItems]
  );

  const handleCheckout = async () => {
    setErrorMsg("");
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    if (!campaign) return;
    if (!selectedOutletId) {
      setErrorMsg("Please select a pickup outlet.");
      return;
    }
    if (selectedItems.length === 0) {
      setErrorMsg("Please add at least one product.");
      return;
    }
    if (!pickupDate || pickupDate < minPickupDate || pickupDate > maxPickupDate) {
      setErrorMsg(
        `Please select a pickup date between ${formatIndianDate(minPickupDate)} and ${formatIndianDate(maxPickupDate)}.`
      );
      return;
    }
    if (!pickupSlot) {
      setErrorMsg("Please select a pickup time slot.");
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (!customerName.trim() || cleanPhone.length < 10) {
      setErrorMsg("Please enter your name and valid 10-digit phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await festivalBookingApi.checkout({
        campaignId: campaign._id,
        franchiseId: selectedOutletId,
        pickupDate,
        pickupSlot,
        items: selectedItems.map((it) => ({
          festivalProductId: it.product._id,
          quantity: it.quantity,
        })),
        customerName: customerName.trim(),
        customerPhone: cleanPhone.slice(-10),
        customerEmail: customerEmail.trim() || undefined,
      });

      if (!res?.success || !res?.data?.order) {
        throw new Error(res?.message || "Failed to initiate booking.");
      }

      const orderId = res.data.order._id;
      const gw = res.data.gatewayDetails;
      const paymentSessionId = gw?.payment_session_id || gw?.paymentSessionId;
      if (!paymentSessionId) {
        throw new Error("Payment session unavailable.");
      }

      const rawMode = String(gw?.mode || process.env.NEXT_PUBLIC_CASHFREE_MODE || "production")
        .toLowerCase()
        .trim();
      const cfMode = rawMode === "sandbox" || rawMode === "test" ? "sandbox" : "production";

      const CashfreeFactory = await loadCashfreeSdk();
      const cashfree = CashfreeFactory({ mode: cfMode });
      const result = await cashfree.checkout({
        paymentSessionId: String(paymentSessionId).trim(),
        redirectTarget: "_modal",
      });

      if (result?.error) {
        throw new Error(result.error?.message || "Payment cancelled or failed.");
      }

      if (result?.paymentDetails) {
        const cfPaymentId =
          result.paymentDetails.cf_payment_id ||
          result.paymentDetails.paymentId ||
          result.paymentDetails.payment_id ||
          result.paymentDetails.referenceId ||
          result.paymentDetails.order_id ||
          "cashfree_verified";

        const verifyRes = await festivalBookingApi.verifyPayment({
          orderId,
          cashfree_payment_id: String(cfPaymentId),
        });
        if (verifyRes?.success && verifyRes?.data) {
          setConfirmedOrder(verifyRes.data);
          return;
        }
        throw new Error(verifyRes?.message || "Payment verification failed.");
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
        <Header />
        <main className="grow max-w-xl mx-auto w-full px-4 py-12">
          <div className="bg-[#FFFCF5] rounded-2xl border border-[#E8DCC8] p-8 text-center space-y-4 shadow-sm">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
            <h1 className="text-2xl font-bold text-[#29231F]">Booking Confirmed!</h1>
            <p className="text-sm text-[#6B5D4D]">
              Booking #{confirmedOrder.bookingNumber} • {confirmedOrder.campaignName}
            </p>
            <div className="bg-[#F6EBD9]/70 rounded-xl p-4 text-sm space-y-1.5 text-left">
              <div><strong>Pickup Outlet:</strong> {confirmedOrder.outletName}</div>
              <div><strong>Pickup Date:</strong> {formatIndianDate(confirmedOrder.pickupDate)}</div>
              <div><strong>Time Slot:</strong> {confirmedOrder.pickupSlot}</div>
              <div><strong>Pickup OTP:</strong> <span className="text-lg font-bold text-[#960303] tracking-widest">{confirmedOrder.pickupOtp}</span></div>
              <div><strong>Paid Amount:</strong> ₹{Number(confirmedOrder.totalAmount || 0).toFixed(2)}</div>
            </div>
            <Button onClick={() => router.push("/orders")} className="bg-[#960303] hover:bg-[#7a0202] text-white w-full">
              View in My Festival Bookings
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
      <Header />
      <main className="grow max-w-5xl mx-auto w-full px-4 py-8 space-y-6">
        {isLoading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-[#6B5D4D]">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading festival booking...
          </div>
        ) : !payload?.available || !campaign ? (
          <div className="bg-[#FFFCF5] rounded-2xl border border-[#E8DCC8] p-12 text-center space-y-3">
            <CalendarClock className="w-10 h-10 mx-auto text-[#960303]" />
            <h1 className="text-xl font-bold text-[#29231F]">No Active Festival Booking</h1>
            <p className="text-sm text-[#6B5D4D]">Check back soon for upcoming festival advance bookings.</p>
          </div>
        ) : (
          <>
            {/* Banner */}
            <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#960303] via-[#7a0202] to-[#29231F] text-white shadow-md">
              {campaign.bannerImage && (
                <img src={campaign.bannerImage} alt={campaign.name} className="w-full h-auto block" />
              )}
              <div className="p-5 space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4B8] text-[#960303] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  <CalendarClock className="w-3 h-3" /> Festival Advance Booking
                </span>
                <h1 className="text-2xl font-bold">{campaign.name}</h1>
                {campaign.description && <p className="text-sm text-[#F6EBD9]/90">{campaign.description}</p>}
                <div className="text-xs text-[#FFF4B8] pt-1">
                  Booking Open: {formatIndianDate(campaign.bookingFrom)} – {formatIndianDate(campaign.bookingTo)} • Pickup: {formatIndianDate(campaign.pickupFrom)} – {formatIndianDate(campaign.pickupTo)}
                </div>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="bg-[#FFF8E1] border border-[#F2DFB3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-[#5C4400]">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Login is required to book a festival advance order.</span>
                </div>
                <Button onClick={() => setShowLoginModal(true)} className="bg-[#960303] hover:bg-[#7a0202] text-white shrink-0">
                  Login to Continue
                </Button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Products */}
              <div className="lg:col-span-2 space-y-4">
                <h2 className="text-lg font-bold text-[#29231F] flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#960303]" /> Select Festival Products
                </h2>
                {products.length === 0 ? (
                  <p className="text-sm text-[#6B5D4D] bg-[#FFFCF5] p-6 rounded-xl border border-[#E8DCC8]">
                    No products available in this campaign yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {products.map((prod) => {
                      const qty = qtyMap[prod._id] || 0;
                      return (
                        <div key={prod._id} className="bg-[#FFFCF5] rounded-2xl border border-[#E8DCC8] overflow-hidden flex flex-col">
                          {prod.image && (
                            <img src={prod.image} alt={prod.name} className="w-full h-40 object-cover" />
                          )}
                          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-[#29231F]">{prod.name}</h3>
                              {prod.unit && <p className="text-xs text-[#6B5D4D]">{prod.unit}</p>}
                              {prod.description && <p className="text-xs text-[#6B5D4D] mt-1 line-clamp-2">{prod.description}</p>}
                              <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-lg font-bold text-[#960303]">₹{Number(prod.price).toFixed(2)}</span>
                                {prod.mrp && Number(prod.mrp) > Number(prod.price) && (
                                  <span className="text-xs line-through text-[#6B5D4D]">₹{Number(prod.mrp).toFixed(2)}</span>
                                )}
                              </div>
                            </div>
                            {qty === 0 ? (
                              <Button
                                size="sm"
                                className="bg-[#960303] hover:bg-[#7a0202] text-white w-full"
                                onClick={() => setQtyMap((p) => ({ ...p, [prod._id]: 1 }))}
                              >
                                <Plus className="w-4 h-4 mr-1" /> Add
                              </Button>
                            ) : (
                              <div className="flex items-center justify-between border border-[#960303]/30 rounded-lg p-1 bg-[#960303]/5">
                                <button
                                  onClick={() => setQtyMap((p) => ({ ...p, [prod._id]: Math.max(0, qty - 1) }))}
                                  className="w-8 h-8 rounded bg-white border flex items-center justify-center text-[#960303]"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="font-bold text-[#960303]">{qty}</span>
                                <button
                                  onClick={() => setQtyMap((p) => ({ ...p, [prod._id]: qty + 1 }))}
                                  className="w-8 h-8 rounded bg-[#960303] flex items-center justify-center text-white"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Pickup & Checkout */}
              <div className="space-y-4">
                <div className="bg-[#FFFCF5] rounded-2xl border border-[#E8DCC8] p-5 space-y-4">
                  <h2 className="font-bold text-[#29231F] flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#960303]" /> Pickup Details
                  </h2>

                  {/* Searchable Outlet Dropdown */}
                  <div className="relative space-y-1.5">
                    <label className="text-xs font-semibold text-[#5C5042]">Select Pickup Outlet *</label>
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((o) => !o)}
                      className="w-full text-left border border-[#E8DCC8] rounded-xl px-3 py-2.5 bg-white flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="truncate font-medium">
                        {selectedOutlet ? selectedOutlet.name : "Choose outlet"}
                      </span>
                      <Search className="w-4 h-4 text-[#6B5D4D] shrink-0" />
                    </button>
                    {dropdownOpen && (
                      <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-[#E8DCC8] rounded-xl shadow-lg p-2 space-y-2 max-h-64 overflow-y-auto">
                        <Input
                          placeholder="Search outlet name, city, pincode..."
                          value={outletSearch}
                          onChange={(e) => setOutletSearch(e.target.value)}
                          className="h-9 text-sm"
                        />
                        {filteredOutlets.map((o: any) => (
                          <button
                            key={o._id}
                            type="button"
                            onClick={() => {
                              setSelectedOutletId(o._id);
                              setDropdownOpen(false);
                              setOutletSearch("");
                            }}
                            className={`w-full text-left p-2 rounded-lg text-xs hover:bg-[#F6EBD9]/60 ${
                              selectedOutletId === o._id ? "bg-[#960303]/10 text-[#960303]" : ""
                            }`}
                          >
                            <div className="font-semibold">{o.name}</div>
                            <div className="text-[#6B5D4D]">
                              {[o.address?.street, o.address?.city, o.address?.pincode].filter(Boolean).join(", ")}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    {selectedOutlet && (
                      <div className="text-xs text-[#6B5D4D] space-y-0.5 pt-1">
                        <div className="flex items-start gap-1">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#960303]" />
                          <span>{[selectedOutlet.address?.street, selectedOutlet.address?.city, selectedOutlet.address?.state, selectedOutlet.address?.pincode].filter(Boolean).join(", ")}</span>
                        </div>
                        {selectedOutlet.phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 shrink-0 text-[#960303]" />
                            <span>{selectedOutlet.phone}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Date */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#5C5042]">Pickup Date *</label>
                    <Input
                      type="date"
                      min={minPickupDate}
                      max={maxPickupDate}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="bg-white"
                    />
                  </div>

                  {/* Time Slot */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#5C5042] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Time Slot *
                    </label>
                    <select
                      value={pickupSlot}
                      onChange={(e) => setPickupSlot(e.target.value)}
                      className="w-full h-10 rounded-md border border-[#E8DCC8] bg-white px-3 text-sm"
                    >
                      {(campaign.timeSlots || []).map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>

                  {/* Customer Info */}
                  <div className="space-y-2 pt-2 border-t border-[#E8DCC8]">
                    <Input placeholder="Full Name *" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="bg-white" />
                    <Input placeholder="10-digit Mobile *" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="bg-white" />
                    <Input placeholder="Email (optional)" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="bg-white" />
                  </div>

                  {/* Summary */}
                  <div className="pt-3 border-t border-[#E8DCC8] space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#6B5D4D]">Selected Items</span>
                      <span className="font-semibold">{selectedItems.reduce((s, i) => s + i.quantity, 0)}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-[#29231F]">
                      <span>Total Payable (Prepaid)</span>
                      <span className="text-[#960303]">₹{totalAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">{errorMsg}</p>
                  )}

                  <Button
                    disabled={submitting}
                    onClick={handleCheckout}
                    className="w-full bg-[#960303] hover:bg-[#7a0202] text-white font-bold py-5"
                  >
                    {submitting ? (
                      <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processing...</>
                    ) : !isAuthenticated ? (
                      "Login to Book"
                    ) : (
                      `Pay ₹${totalAmount.toFixed(2)} & Book Pickup`
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}
