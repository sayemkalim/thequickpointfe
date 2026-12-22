"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import LoginModal from "@/components/auth/LoginModal";
import { festivalBookingApi } from "@/lib/api/endpoints";
import { fetchLocationByPincode } from "@/lib/pincode";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  CalendarClock,
  Store,
  Truck,
  Clock,
  Search,
  ChevronDown,
  LocateFixed,
  Minus,
  Plus,
  MapPin,
  Phone,
  Lock,
  CheckCircle2,
  Loader2,
  Package,
  ShieldCheck,
  Copy,
  Check,
  Navigation,
  Camera,
  Trash2,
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

const formatIndianDateRange = (from?: string, to?: string) => {
  const f = formatIndianDate(from);
  const t = formatIndianDate(to);
  if (!f) return t;
  if (!t || f === t) return f;
  return `${f} – ${t}`;
};

const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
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
  const [fulfillmentType, setFulfillmentType] = useState<"pickup" | "delivery">("pickup");
  const [flatBuilding, setFlatBuilding] = useState("");
  const [locationName, setLocationName] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryPincode, setDeliveryPincode] = useState("");
  const [pincodeLoading, setPincodeLoading] = useState(false);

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
  const [locating, setLocating] = useState(false);
  const [pickupDate, setPickupDate] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<any>(null);
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [copiedBooking, setCopiedBooking] = useState(false);

  // Auto-verify & show confirmation if user closed/reloaded browser after Cashfree payment
  useEffect(() => {
    if (!isAuthenticated || typeof window === "undefined") return;
    const pendingId = window.localStorage.getItem("pending_festival_order_id");
    if (!pendingId) return;

    let active = true;
    festivalBookingApi
      .verifyPayment({ orderId: pendingId, cashfree_payment_id: "" })
      .then((res) => {
        if (!active) return;
        if (res?.success && res?.data?.paymentStatus === "paid") {
          window.localStorage.removeItem("pending_festival_order_id");
          setConfirmedOrder(res.data);
        }
      })
      .catch((err: any) => {
        const status = err?.response?.status;
        if (status === 404) {
          window.localStorage.removeItem("pending_festival_order_id");
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleCopyText = (text: string, type: "otp" | "booking") => {
    if (!text) return;
    navigator.clipboard?.writeText(String(text));
    if (type === "otp") {
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 2000);
    } else {
      setCopiedBooking(true);
      setTimeout(() => setCopiedBooking(false), 2000);
    }
  };

  const getDirectionsUrl = (order: any, outlet: any) => {
    const coords = outlet?.location?.coordinates;
    if (Array.isArray(coords) && coords.length === 2) {
      return `https://www.google.com/maps/dir/?api=1&destination=${coords[1]},${coords[0]}`;
    }
    const query = [order?.outletName, order?.outletAddress].filter(Boolean).join(", ");
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  };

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

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation || outlets.length === 0) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let nearest: any = null;
        let bestDist = Infinity;
        for (const o of outlets) {
          const coords = o.location?.coordinates;
          if (Array.isArray(coords) && coords.length === 2) {
            const dist = haversineKm(latitude, longitude, coords[1], coords[0]);
            if (dist < bestDist) {
              bestDist = dist;
              nearest = o;
            }
          }
        }
        if (nearest) {
          setSelectedOutletId(nearest._id);
          setDropdownOpen(false);
        }
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const selectedItems = useMemo(
    () =>
      products
        .filter((p) => (qtyMap[p._id] || 0) > 0)
        .map((p) => ({ product: p, quantity: qtyMap[p._id] || 0 })),
    [products, qtyMap]
  );

  const totalItems = useMemo(
    () => selectedItems.reduce((sum, it) => sum + it.quantity, 0),
    [selectedItems]
  );

  const allowHomeDelivery = (campaign as any)?.allowHomeDelivery !== false;
  const configuredDeliveryCharge = Math.max(
    0,
    Number((campaign as any)?.homeDeliveryCharge || 0)
  );
  const homeDeliveryNote = String(
    (campaign as any)?.homeDeliveryNote || ""
  ).trim();

  useEffect(() => {
    if (!allowHomeDelivery && fulfillmentType === "delivery") {
      setFulfillmentType("pickup");
    }
  }, [allowHomeDelivery, fulfillmentType]);

  const totalAmount = useMemo(
    () =>
      selectedItems.reduce(
        (sum, it) => sum + Number(it.product.price || 0) * it.quantity,
        0
      ),
    [selectedItems]
  );

  const deliveryCharge =
    fulfillmentType === "delivery" ? configuredDeliveryCharge : 0;
  const payableAmount = totalAmount + deliveryCharge;

  const handlePincodeChange = async (raw: string) => {
    const cleaned = raw.replace(/\D/g, "").slice(0, 6);
    setDeliveryPincode(cleaned);
    if (cleaned.length === 6) {
      setPincodeLoading(true);
      try {
        const loc = await fetchLocationByPincode(cleaned);
        if (loc?.city) {
          setDeliveryCity(loc.city);
        }
      } finally {
        setPincodeLoading(false);
      }
    }
  };

  const handleCheckout = async () => {
    setErrorMsg("");
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    if (!campaign) return;
    if (!selectedOutletId) {
      setErrorMsg("Please select an outlet.");
      return;
    }
    const cleanPincode = deliveryPincode.replace(/\D/g, "");
    if (fulfillmentType === "delivery") {
      if (!flatBuilding.trim() || !locationName.trim() || !deliveryCity.trim()) {
        setErrorMsg(
          "Please enter Flat/Building Name, Location Name, and City for Home Delivery."
        );
        return;
      }
      if (cleanPincode.length !== 6) {
        setErrorMsg("Please enter a valid 6-digit Pincode for Home Delivery.");
        return;
      }
    }
    if (selectedItems.length === 0) {
      setErrorMsg("Please add at least one product.");
      return;
    }
    if (!pickupDate || pickupDate < minPickupDate || pickupDate > maxPickupDate) {
      setErrorMsg(
        `Please select a ${
          fulfillmentType === "delivery" ? "delivery" : "pickup"
        } date between ${formatIndianDateRange(minPickupDate, maxPickupDate)}.`
      );
      return;
    }
    if (!pickupSlot) {
      setErrorMsg(
        `Please select a ${
          fulfillmentType === "delivery" ? "delivery" : "pickup"
        } time slot.`
      );
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (!customerName.trim() || cleanPhone.length < 10) {
      setErrorMsg("Please enter your name and valid 10-digit phone number.");
      return;
    }

    const composedAddress =
      fulfillmentType === "delivery"
        ? `${flatBuilding.trim()}, ${locationName.trim()}, ${deliveryCity.trim()} - ${cleanPincode}`
        : undefined;

    setSubmitting(true);
    try {
      const res = await festivalBookingApi.checkout({
        campaignId: campaign._id,
        franchiseId: selectedOutletId,
        pickupDate,
        pickupSlot,
        fulfillmentType,
        deliveryAddress: composedAddress,
        deliveryDetails:
          fulfillmentType === "delivery"
            ? {
                flatBuilding: flatBuilding.trim(),
                locationName: locationName.trim(),
                city: deliveryCity.trim(),
                pincode: cleanPincode,
              }
            : undefined,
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

      if (typeof window !== "undefined") {
        window.localStorage.setItem("pending_festival_order_id", String(orderId));
      }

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
          if (typeof window !== "undefined") {
            window.localStorage.removeItem("pending_festival_order_id");
          }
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
    const directionsUrl = getDirectionsUrl(confirmedOrder, selectedOutlet);
    return (
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
        <Header />
        <main className="grow max-w-2xl mx-auto w-full px-4 py-10">
          <div className="bg-[#FFFCF5] rounded-3xl border border-[#E8DCC8] p-6 sm:p-8 shadow-md space-y-6">
            {/* Success Header */}
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#29231F]">
                Booking Confirmed!
              </h1>
              <p className="text-sm text-[#6B5D4D]">{confirmedOrder.campaignName}</p>
              <button
                type="button"
                onClick={() => handleCopyText(confirmedOrder.bookingNumber, "booking")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#960303]/10 text-[#960303] px-3.5 py-1 text-xs font-bold hover:bg-[#960303]/15 transition cursor-pointer"
              >
                <span>Booking ID: {confirmedOrder.bookingNumber}</span>
                {copiedBooking ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Pickup / Delivery OTP Highlight Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#960303] to-[#6d0202] text-white p-5 text-center space-y-3 shadow-sm">
              <p className="text-xs uppercase tracking-widest text-[#FFF4B8] font-semibold">
                {confirmedOrder.fulfillmentType === "delivery"
                  ? "Your Delivery OTP"
                  : "Your Pickup OTP"}
              </p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-3xl sm:text-4xl font-extrabold tracking-[0.25em] font-mono">
                  {confirmedOrder.pickupOtp}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyText(confirmedOrder.pickupOtp, "otp")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
                >
                  {copiedOtp ? (
                    <>
                      <Check className="w-4 h-4 text-[#FFF4B8]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy OTP
                    </>
                  )}
                </button>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-black/20 px-3.5 py-2 text-xs text-[#FFF4B8]">
                <Camera className="w-4 h-4 shrink-0" />
                <span>
                  {confirmedOrder.fulfillmentType === "delivery"
                    ? "Please take a screenshot of this OTP and share it at the time of delivery."
                    : "Please take a screenshot of this OTP and show it at the pickup outlet."}
                </span>
              </div>
            </div>

            {/* Schedule & Outlet Details */}
            <div className="rounded-2xl bg-[#F6EBD9]/60 border border-[#E8DCC8] p-4 sm:p-5 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E8DCC8]">
                <div className="flex items-center gap-2 text-[#6B5D4D]">
                  {confirmedOrder.fulfillmentType === "delivery" ? (
                    <Truck className="w-4 h-4 text-[#960303] shrink-0" />
                  ) : (
                    <Store className="w-4 h-4 text-[#960303] shrink-0" />
                  )}
                  <span>Booking Type</span>
                </div>
                <div className="text-right font-bold text-[#960303]">
                  {confirmedOrder.fulfillmentType === "delivery"
                    ? "Home Delivery"
                    : "Store Takeaway"}
                </div>
              </div>

              {confirmedOrder.fulfillmentType === "delivery" &&
                confirmedOrder.deliveryAddress && (
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E8DCC8]">
                    <div className="flex items-center gap-2 text-[#6B5D4D] shrink-0">
                      <MapPin className="w-4 h-4 text-[#960303] shrink-0" />
                      <span>Delivery Address</span>
                    </div>
                    <div className="text-right font-medium text-[#29231F] text-xs sm:text-sm">
                      {confirmedOrder.deliveryAddress}
                    </div>
                  </div>
                )}

              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E8DCC8]">
                <div className="flex items-center gap-2 text-[#6B5D4D]">
                  <CalendarClock className="w-4 h-4 text-[#960303] shrink-0" />
                  <span>
                    {confirmedOrder.fulfillmentType === "delivery"
                      ? "Delivery Schedule"
                      : "Pickup Schedule"}
                  </span>
                </div>
                <div className="text-right font-bold text-[#29231F]">
                  {formatIndianDate(confirmedOrder.pickupDate)} • {confirmedOrder.pickupSlot}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#29231F]">
                  <Store className="w-4 h-4 text-[#960303] shrink-0" />
                  <span>{confirmedOrder.outletName}</span>
                </div>
                {confirmedOrder.outletAddress && (
                  <div className="flex items-start gap-2 text-xs text-[#5C5042] pl-6">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#960303]" />
                    <span>{confirmedOrder.outletAddress}</span>
                  </div>
                )}
                {confirmedOrder.outletPhone && (
                  <div className="flex items-center gap-2 text-xs text-[#5C5042] pl-6 font-medium">
                    <Phone className="w-3.5 h-3.5 shrink-0 text-[#960303]" />
                    <span>{confirmedOrder.outletPhone}</span>
                  </div>
                )}
              </div>

              {confirmedOrder.fulfillmentType !== "delivery" && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#960303] bg-white text-[#960303] hover:bg-[#FFF5F5] py-2.5 text-sm font-bold transition"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions to Pickup Outlet
                </a>
              )}
            </div>

            {/* Ordered Items */}
            {Array.isArray(confirmedOrder.items) && confirmedOrder.items.length > 0 && (
              <div className="rounded-2xl border border-[#E8DCC8] bg-white p-4 space-y-2 text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B5D4D]">
                  Items Booked
                </p>
                {confirmedOrder.items.map((it: any, idx: number) => (
                  <div key={idx} className="flex justify-between">
                    <span className="text-[#29231F]">
                      {it.name} {it.unit ? `(${it.unit})` : ""} × {it.quantity}
                    </span>
                    <span className="font-semibold">₹{Number(it.lineTotal || 0).toFixed(2)}</span>
                  </div>
                ))}
                {Number(confirmedOrder.deliveryCharge || 0) > 0 && (
                  <div className="flex justify-between text-[#5C5042] pt-1">
                    <span>Home Delivery Charge</span>
                    <span className="font-semibold">
                      ₹{Number(confirmedOrder.deliveryCharge).toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-[#E8DCC8] font-bold text-[#960303] text-base">
                  <span>Paid Amount</span>
                  <span>₹{Number(confirmedOrder.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>
            )}

            <Button
              onClick={() => router.push("/orders")}
              className="bg-[#960303] hover:bg-[#7a0202] text-white w-full h-12 rounded-xl font-bold"
            >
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
      <main className="grow max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {isLoading ? (
          <div className="py-20 flex items-center justify-center gap-2 text-[#6B5D4D]">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading festival booking...
          </div>
        ) : !payload?.available || !campaign ? (
          <div className="bg-[#FFFCF5] rounded-2xl border border-[#E8DCC8] p-12 text-center space-y-3 shadow-xs">
            <CalendarClock className="w-10 h-10 mx-auto text-[#960303]" />
            <h1 className="text-xl font-bold text-[#29231F]">No Active Festival Booking</h1>
            <p className="text-sm text-[#6B5D4D]">
              Check back soon for upcoming festival advance bookings.
            </p>
          </div>
        ) : (
          <>
            {/* Hero Banner */}
            <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#960303] via-[#7a0202] to-[#29231F] text-white shadow-lg border border-[#FFF4B8]/25">
              {campaign.bannerImage && (
                <img
                  src={campaign.bannerImage}
                  alt={campaign.name}
                  className="w-full h-auto block"
                />
              )}
              <div className="px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4B8] text-[#960303] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                      <CalendarClock className="w-3 h-3" /> Festival Advance Booking
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#F6EBD9]/90">
                      <Store className="w-3.5 h-3.5" /> Outlet Takeaway with Time Slot
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {campaign.name}
                  </h1>
                  {campaign.description && (
                    <p className="text-sm text-[#F6EBD9]/85 max-w-3xl">
                      {campaign.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-2 text-xs shrink-0">
                  <div className="rounded-lg bg-white/10 px-3 py-1.5 text-[#FFF4B8] font-medium">
                    Booking: {formatIndianDateRange(campaign.bookingFrom, campaign.bookingTo)}
                  </div>
                  <div className="rounded-lg bg-[#FFF4B8] text-[#960303] px-3 py-1.5 font-bold">
                    Pickup: {formatIndianDateRange(campaign.pickupFrom, campaign.pickupTo)}
                  </div>
                </div>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="bg-[#FFF8E1] border border-[#F2DFB3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2.5 text-sm text-[#5C4400] font-medium">
                  <Lock className="w-4 h-4 shrink-0 text-[#960303]" />
                  <span>Please login to place a festival advance booking order.</span>
                </div>
                <Button
                  onClick={() => setShowLoginModal(true)}
                  className="bg-[#960303] hover:bg-[#7a0202] text-white shrink-0 font-semibold"
                >
                  Login to Continue
                </Button>
              </div>
            )}

            {/* Main 2-Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Products */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-bold text-[#29231F] flex items-center gap-2">
                    <Package className="w-5 h-5 text-[#960303]" />
                    Select Festival Products
                  </h2>
                  <span className="text-xs font-medium text-[#6B5D4D] bg-[#FFFCF5] px-2.5 py-1 rounded-full border border-[#E8DCC8]">
                    {products.length} {products.length === 1 ? "item" : "items"}
                  </span>
                </div>

                {products.length === 0 ? (
                  <p className="text-sm text-[#6B5D4D] bg-[#FFFCF5] p-8 rounded-2xl border border-[#E8DCC8] text-center">
                    No products available in this campaign yet.
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {products.map((prod) => {
                      const qty = qtyMap[prod._id] || 0;
                      const unitPrice = Number(prod.price || 0);
                      const mrp = Number(prod.mrp || 0);
                      const displayTotal = qty > 0 ? unitPrice * qty : unitPrice;

                      return (
                        <div
                          key={prod._id}
                          className={`rounded-2xl border bg-[#FFFCF5] p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4 transition-all shadow-2xs ${
                            qty > 0
                              ? "border-[#960303]/60 ring-1 ring-[#960303]/15"
                              : "border-[#E8DCC8] hover:border-[#960303]/30"
                          }`}
                        >
                          {/* Left Square Product Image */}
                          <div className="w-22 h-22 sm:w-28 sm:h-28 rounded-xl border border-[#E8DCC8]/80 bg-white overflow-hidden shrink-0 flex items-center justify-center p-1.5">
                            {prod.image ? (
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full object-contain rounded-lg"
                              />
                            ) : (
                              <Store className="w-7 h-7 text-[#C5A88B]" />
                            )}
                          </div>

                          {/* Right Product Details */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                            {/* Top Row: Name + Trash/Remove Icon */}
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-sans font-bold text-sm sm:text-base text-black uppercase tracking-wide truncate">
                                {prod.name}
                              </h3>
                              {qty > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQtyMap((p) => ({ ...p, [prod._id]: 0 }))
                                  }
                                  className="text-[#666666] hover:text-[#960303] transition-colors cursor-pointer shrink-0 p-0.5"
                                  title="Remove item"
                                  aria-label="Remove item"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>

                            {/* Middle Row: Add button (when qty=0) OR Stepper + Weight + Store Takeaway (when qty>0) */}
                            <div className="flex flex-wrap items-center gap-2">
                              {qty === 0 ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQtyMap((p) => ({ ...p, [prod._id]: 1 }))
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#960303] hover:bg-[#7a0202] text-white px-4 py-1.5 text-xs font-bold shadow-2xs cursor-pointer transition-colors"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add</span>
                                  </button>
                                  {prod.unit && (
                                    <span className="rounded-lg border border-[#E8DCC8] bg-[#FAF5ED]/70 px-2.5 py-1 text-[11px] font-medium text-[#333333]">
                                      Weight: {prod.unit}
                                    </span>
                                  )}
                                </>
                              ) : (
                                <>
                                  <div className="inline-flex items-center gap-2 rounded-full border border-[#E8DCC8] bg-white p-0.5 shadow-2xs">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setQtyMap((p) => ({
                                          ...p,
                                          [prod._id]: Math.max(0, qty - 1),
                                        }))
                                      }
                                      className="w-7 h-7 rounded-full border border-[#E8DCC8] bg-white flex items-center justify-center text-black hover:border-[#960303] cursor-pointer transition-colors"
                                      aria-label="Decrease quantity"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="w-5 text-center font-bold text-xs sm:text-sm text-black">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setQtyMap((p) => ({
                                          ...p,
                                          [prod._id]: qty + 1,
                                        }))
                                      }
                                      className="w-7 h-7 rounded-full bg-[#960303] text-white flex items-center justify-center hover:bg-[#7a0202] cursor-pointer transition-colors"
                                      aria-label="Increase quantity"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>

                                  {prod.unit && (
                                    <span className="rounded-lg border border-[#E8DCC8] bg-[#FAF5ED]/70 px-2.5 py-1 text-[11px] font-medium text-[#333333]">
                                      Weight: {prod.unit}
                                    </span>
                                  )}
                                </>
                              )}
                            </div>

                            {/* Bottom Row: Price */}
                            <div className="flex items-baseline gap-2 pt-0.5">
                              <span className="font-sans font-extrabold text-base sm:text-lg text-black">
                                ₹{Number.isInteger(displayTotal) ? displayTotal : displayTotal.toFixed(2)}
                              </span>
                              {mrp > unitPrice && (
                                <span className="text-xs line-through text-[#8A7B6A]">
                                  ₹{Number.isInteger(mrp) ? mrp : mrp.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Pickup Details & Summary */}
              <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
                <div className="bg-[#FFFCF5] rounded-2xl border border-[#E8DCC8] p-5 shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-[#E8DCC8] pb-3">
                    <h2 className="font-bold text-base text-[#29231F] flex items-center gap-2">
                      {fulfillmentType === "delivery" ? (
                        <Truck className="w-4 h-4 text-[#960303]" />
                      ) : (
                        <Store className="w-4 h-4 text-[#960303]" />
                      )}
                      {fulfillmentType === "delivery" ? "Delivery Details" : "Pickup Details"}
                    </h2>
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      disabled={locating}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#960303] hover:underline cursor-pointer disabled:opacity-60"
                    >
                      {locating ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <LocateFixed className="w-3 h-3" />
                      )}
                      Use My Location
                    </button>
                  </div>

                  {/* Fulfillment Type Toggle: Store Takeaway vs Home Delivery */}
                  {allowHomeDelivery && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#5C5042]">
                        Choose Option *
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setFulfillmentType("pickup")}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                            fulfillmentType === "pickup"
                              ? "bg-[#960303] text-white border-[#960303] shadow-xs"
                              : "bg-white text-[#29231F] border-[#E8DCC8] hover:border-[#960303]/40"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              fulfillmentType === "pickup"
                                ? "bg-white/15 text-white"
                                : "bg-[#F6EBD9] text-[#960303]"
                            }`}
                          >
                            <Store className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold leading-tight">
                              Store Takeaway
                            </div>
                            <div
                              className={`text-[10px] mt-0.5 ${
                                fulfillmentType === "pickup"
                                  ? "text-[#FFF4B8]"
                                  : "text-emerald-700 font-semibold"
                              }`}
                            >
                              Free (₹0)
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setFulfillmentType("delivery")}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                            fulfillmentType === "delivery"
                              ? "bg-[#960303] text-white border-[#960303] shadow-xs"
                              : "bg-white text-[#29231F] border-[#E8DCC8] hover:border-[#960303]/40"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              fulfillmentType === "delivery"
                                ? "bg-white/15 text-white"
                                : "bg-[#F6EBD9] text-[#960303]"
                            }`}
                          >
                            <Truck className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold leading-tight">
                              Home Delivery
                            </div>
                            <div
                              className={`text-[10px] mt-0.5 ${
                                fulfillmentType === "delivery"
                                  ? "text-[#FFF4B8]"
                                  : "text-[#960303] font-semibold"
                              }`}
                            >
                              {configuredDeliveryCharge > 0
                                ? `+₹${configuredDeliveryCharge} Charge`
                                : "Free (₹0)"}
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}

                  {allowHomeDelivery &&
                    fulfillmentType === "delivery" &&
                    Boolean(homeDeliveryNote) && (
                      <div className="rounded-xl bg-[#FFF6E5] border border-[#E6D0A7] border-l-4 border-l-[#960303] px-3.5 py-2.5 flex items-start gap-2.5 shadow-2xs">
                        <div className="w-6 h-6 rounded-full bg-[#960303]/10 text-[#960303] flex items-center justify-center shrink-0 mt-0.5">
                          <Truck className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#960303]">
                            Home Delivery Applicable Area
                          </div>
                          <p className="text-xs font-medium text-[#3B3026] mt-0.5 leading-relaxed">
                            {homeDeliveryNote}
                          </p>
                        </div>
                      </div>
                    )}

                  {fulfillmentType === "delivery" && (
                    <div className="space-y-2.5 pt-1">
                      <label className="text-xs font-semibold text-[#5C5042] block">
                        Delivery Address *
                      </label>
                      <Input
                        placeholder="Flat / House / Building Name *"
                        value={flatBuilding}
                        onChange={(e) => setFlatBuilding(e.target.value)}
                        className="bg-white border-[#E8DCC8] rounded-xl"
                      />
                      <textarea
                        rows={2}
                        placeholder="Location / Street / Area Name *"
                        value={locationName}
                        onChange={(e) => setLocationName(e.target.value)}
                        className="w-full rounded-xl border border-[#E8DCC8] bg-white px-3 py-2 text-sm text-[#29231F] placeholder:text-[#9E8F7E] focus:outline-none focus:ring-1 focus:ring-[#960303]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div className="relative">
                          <Input
                            placeholder="Pincode (6 digits) *"
                            maxLength={6}
                            inputMode="numeric"
                            value={deliveryPincode}
                            onChange={(e) => handlePincodeChange(e.target.value)}
                            className="bg-white border-[#E8DCC8] rounded-xl pr-8"
                          />
                          {pincodeLoading && (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#960303] absolute right-2.5 top-1/2 -translate-y-1/2" />
                          )}
                        </div>
                        <Input
                          placeholder="City *"
                          value={deliveryCity}
                          onChange={(e) => setDeliveryCity(e.target.value)}
                          className="bg-white border-[#E8DCC8] rounded-xl"
                        />
                      </div>
                    </div>
                  )}

                  {/* Searchable Outlet Dropdown */}
                  <div className="relative space-y-2">
                    <label className="text-xs font-semibold text-[#5C5042]">
                      {fulfillmentType === "delivery"
                        ? "Select Delivery Outlet *"
                        : "Select Pickup Outlet *"}
                    </label>
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((o) => !o)}
                      className="w-full text-left border border-[#E8DCC8] hover:border-[#960303]/40 rounded-xl px-3.5 py-2.5 bg-white flex items-center justify-between gap-2 text-sm transition cursor-pointer"
                    >
                      <span className="truncate font-semibold text-[#29231F]">
                        {selectedOutlet ? selectedOutlet.name : "Choose outlet"}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6B5D4D] shrink-0 transition-transform ${
                          dropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {dropdownOpen && (
                      <div className="absolute z-30 left-0 right-0 mt-1 bg-white border border-[#E8DCC8] rounded-xl shadow-xl p-2 space-y-2 max-h-64 overflow-y-auto">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-[#6B5D4D] absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <Input
                            placeholder="Search outlet, city, pincode..."
                            value={outletSearch}
                            onChange={(e) => setOutletSearch(e.target.value)}
                            className="h-9 pl-8 text-sm bg-[#FFFCF5]"
                          />
                        </div>
                        {filteredOutlets.length === 0 ? (
                          <p className="text-xs text-[#6B5D4D] text-center py-3">
                            No matching outlets found.
                          </p>
                        ) : (
                          filteredOutlets.map((o: any) => (
                            <button
                              key={o._id}
                              type="button"
                              onClick={() => {
                                setSelectedOutletId(o._id);
                                setDropdownOpen(false);
                                setOutletSearch("");
                              }}
                              className={`w-full text-left p-2.5 rounded-lg text-xs hover:bg-[#F6EBD9]/60 transition cursor-pointer ${
                                selectedOutletId === o._id
                                  ? "bg-[#960303]/10 text-[#960303] border border-[#960303]/20"
                                  : ""
                              }`}
                            >
                              <div className="font-semibold">{o.name}</div>
                              <div className="text-[#6B5D4D] mt-0.5">
                                {[o.address?.street, o.address?.city, o.address?.pincode]
                                  .filter(Boolean)
                                  .join(", ")}
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}

                    {selectedOutlet && (
                      <div className="rounded-xl bg-[#F6EBD9]/60 border border-[#E8DCC8] p-3 text-xs text-[#4A3F33] space-y-1">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#960303]" />
                          <span className="leading-relaxed">
                            {[
                              selectedOutlet.address?.street,
                              selectedOutlet.address?.city,
                              selectedOutlet.address?.state,
                              selectedOutlet.address?.pincode,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </div>
                        {selectedOutlet.phone && (
                          <div className="flex items-center gap-1.5 font-medium">
                            <Phone className="w-3.5 h-3.5 shrink-0 text-[#960303]" />
                            <span>{selectedOutlet.phone}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Date */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#5C5042]">
                        {fulfillmentType === "delivery"
                          ? "Delivery Date *"
                          : "Pickup Date *"}
                      </label>
                      {pickupDate && (
                        <span className="text-[11px] font-semibold text-[#960303]">
                          {formatIndianDate(pickupDate)}
                        </span>
                      )}
                    </div>
                    <Input
                      type="date"
                      min={minPickupDate}
                      max={maxPickupDate}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="bg-white border-[#E8DCC8] rounded-xl"
                    />
                  </div>

                  {/* Time Slots as pills */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#5C5042] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#960303]" />{" "}
                      {fulfillmentType === "delivery"
                        ? "Delivery Time Slot *"
                        : "Pickup Time Slot *"}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(campaign.timeSlots || []).map((slot) => {
                        const active = pickupSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setPickupSlot(slot)}
                            className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition cursor-pointer ${
                              active
                                ? "bg-[#960303] text-white border-[#960303] shadow-xs"
                                : "bg-white text-[#29231F] border-[#E8DCC8] hover:border-[#960303]/40"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="space-y-2.5 pt-3 border-t border-[#E8DCC8]">
                    <label className="text-xs font-semibold text-[#5C5042] block">
                      Contact Details
                    </label>
                    <Input
                      placeholder="Full Name *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="bg-white border-[#E8DCC8] rounded-xl"
                    />
                    <Input
                      placeholder="10-digit Mobile *"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="bg-white border-[#E8DCC8] rounded-xl"
                    />
                    <Input
                      placeholder="Email (optional)"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="bg-white border-[#E8DCC8] rounded-xl"
                    />
                  </div>

                  {/* Summary */}
                  <div className="pt-3 border-t border-[#E8DCC8] space-y-2 text-sm">
                    <div className="flex justify-between text-[#6B5D4D]">
                      <span>Selected Items ({totalItems})</span>
                      <span className="font-semibold text-[#29231F]">₹{totalAmount.toFixed(2)}</span>
                    </div>
                    {fulfillmentType === "delivery" && (
                      <div className="flex justify-between text-[#6B5D4D]">
                        <span>Home Delivery Charge</span>
                        <span className="font-semibold text-[#960303]">
                          {deliveryCharge > 0 ? `+₹${deliveryCharge.toFixed(2)}` : "Free (₹0.00)"}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-bold text-[#29231F] pt-1 border-t border-[#E8DCC8]/60">
                      <span>Total Payable</span>
                      <span className="text-[#960303] text-lg">₹{payableAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#6B5D4D]">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        {fulfillmentType === "delivery"
                          ? "100% Prepaid • Delivery OTP generated after payment"
                          : "100% Prepaid • Pickup OTP generated after payment"}
                      </span>
                    </div>
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5">
                      {errorMsg}
                    </p>
                  )}

                  <Button
                    disabled={submitting}
                    onClick={handleCheckout}
                    className="w-full bg-[#960303] hover:bg-[#7a0202] text-white font-bold h-12 rounded-xl shadow-sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" /> Processing...
                      </>
                    ) : !isAuthenticated ? (
                      "Login to Book Advance Order"
                    ) : (
                      `Pay ₹${payableAmount.toFixed(2)} & Book ${
                        fulfillmentType === "delivery" ? "Delivery" : "Pickup"
                      }`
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
