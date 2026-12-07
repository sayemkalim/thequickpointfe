"use client";

import React, { useState, useEffect } from "react";
import {
  Tag,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  TicketPercent,
  Info,
  Loader2,
} from "lucide-react";
import { Button } from "@/ui/button";
import { formatPrice } from "@/lib/utils";
import {
  Coupon,
  calculateCouponDiscount,
  normalizeApiCoupon,
} from "@/types/coupon";
import { couponApi } from "@/lib/api/endpoints";

interface CouponSectionProps {
  subtotal: number;
  appliedCoupon: Coupon | null;
  onApply: (coupon: Coupon) => void;
  onRemove: () => void;
  className?: string;
  variant?: "cart" | "checkout";
}

let cachedCouponsList: Coupon[] | null = null;

function getInitialCoupons(): Coupon[] {
  if (cachedCouponsList) {
    return cachedCouponsList;
  }
  if (typeof window !== "undefined") {
    try {
      const stored = sessionStorage.getItem("qp_active_coupons");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          cachedCouponsList = parsed;
          return parsed;
        }
      }
    } catch {}
  }
  return [];
}

export default function CouponSection({
  subtotal,
  appliedCoupon,
  onApply,
  onRemove,
  className = "",
  variant = "cart",
}: CouponSectionProps) {
  const [coupons, setCoupons] = useState<Coupon[]>(getInitialCoupons);
  const [isLoadingApi, setIsLoadingApi] = useState(false);
  const [inputCode, setInputCode] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isOffersOpen, setIsOffersOpen] = useState(true);
  const [activeTermsCode, setActiveTermsCode] = useState<string | null>(null);

  // Background refresh active coupons without flashing or re-rendering unnecessarily
  useEffect(() => {
    let isCancelled = false;

    async function loadCouponsFromApi() {
      try {
        const res = await couponApi.getAllCoupons();
        const rawList = Array.isArray(res?.data)
          ? res.data
          : Array.isArray((res as any)?.coupons)
          ? (res as any).coupons
          : [];

        if (!isCancelled) {
          const mapped: Coupon[] = rawList.map(normalizeApiCoupon);
          cachedCouponsList = mapped;
          if (typeof window !== "undefined") {
            try {
              sessionStorage.setItem("qp_active_coupons", JSON.stringify(mapped));
            } catch {}
          }
          // Only update state if codes/length changed to prevent unnecessary re-renders
          setCoupons((prev: Coupon[]) => {
            const prevKeys = prev.map((c: Coupon) => c.code).join(",");
            const nextKeys = mapped.map((c: Coupon) => c.code).join(",");
            return prevKeys === nextKeys ? prev : mapped;
          });
        }
      } catch (err) {
        console.warn("Failed to load coupons from API:", err);
      }
    }

    loadCouponsFromApi();
    return () => {
      isCancelled = true;
    };
  }, []);

  // Automatically remove coupon if subtotal falls below minimum required order amount
  useEffect(() => {
    if (
      appliedCoupon &&
      appliedCoupon.minOrderValue &&
      subtotal > 0 &&
      subtotal < appliedCoupon.minOrderValue
    ) {
      onRemove();
    }
  }, [appliedCoupon, subtotal, onRemove]);

  const discountAmount = calculateCouponDiscount(appliedCoupon, subtotal);

  const handleApplyCode = async (codeToApply?: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const code = (codeToApply || inputCode).trim().toUpperCase();
    if (!code) {
      setErrorMsg("Please enter a coupon code.");
      return;
    }

    // Check in API fetched list first (case-insensitive match)
    let matchedCoupon = coupons.find(
      (c) => c.code.trim().toUpperCase() === code
    );

    // If not found in memory, validate directly with backend API
    if (!matchedCoupon) {
      try {
        const res = await couponApi.validateCoupon(code, subtotal);
        if (res && res.data) {
          matchedCoupon = normalizeApiCoupon(res.data);
        }
      } catch {
        // Validation failed
      }
    }

    if (!matchedCoupon) {
      setErrorMsg(`"${code}" is not a valid coupon code.`);
      return;
    }

    if (matchedCoupon.minOrderValue && subtotal < matchedCoupon.minOrderValue) {
      const remaining = matchedCoupon.minOrderValue - subtotal;
      setErrorMsg(
        `Add ${formatPrice(remaining)} more to your bag to apply "${matchedCoupon.code}" (Min order ${formatPrice(matchedCoupon.minOrderValue)})`
      );
      return;
    }

    onApply(matchedCoupon);
    setInputCode("");
    const saved = calculateCouponDiscount(matchedCoupon, subtotal);
    setSuccessMsg(`"${matchedCoupon.code}" applied! You saved ${formatPrice(saved)}`);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {/* 1. ACTIVE APPLIED COUPON BANNER (#fffbbe Minimal) */}
      {appliedCoupon && (
        <div className="relative overflow-hidden rounded-xl border border-[#E5D8A0] bg-[#fffbbe] p-2 sm:p-2.5 shadow-2xs animate-in fade-in duration-200">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-md bg-black/10 border border-black/15 text-black flex items-center justify-center shrink-0">
                <Tag className="w-3 h-3 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono font-bold text-xs tracking-wide text-black uppercase">
                    {appliedCoupon.code}
                  </span>
                  <span className="text-[9.5px] font-bold uppercase tracking-wider text-black bg-white/70 px-1.5 py-0.2 rounded border border-black/15">
                    {appliedCoupon.title}
                  </span>
                </div>
                <p className="text-[10.5px] text-black/90 font-medium leading-none mt-0.5">
                  You saved <strong className="font-bold text-black font-sans">{formatPrice(discountAmount)}</strong> on this order!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onRemove();
                setSuccessMsg(null);
                setErrorMsg(null);
              }}
              className="text-[10.5px] font-bold text-black hover:underline cursor-pointer shrink-0 select-none px-1 flex items-center gap-1"
              aria-label="Remove coupon"
            >
              <span>Remove</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. PROMO CODE INPUT BOX (COMPACT HEIGHT) */}
      {!appliedCoupon && (
        <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-2 sm:p-2.5 shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="w-4.5 h-4.5 rounded-md bg-[#fffbbe] border border-[#E5D8A0] flex items-center justify-center text-[#8b1e1e] shadow-2xs">
                <TicketPercent className="w-2.5 h-2.5" />
              </div>
              <span className="font-sans font-bold text-[11px] uppercase tracking-wider text-[#111111]">
                Apply Promo Code
              </span>
            </div>
            {isLoadingApi && (
              <span className="flex items-center gap-1 text-[9.5px] text-[#888888]">
                <Loader2 className="w-2.5 h-2.5 animate-spin text-[#8b1e1e]" />
                <span>Checking...</span>
              </span>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleApplyCode();
            }}
            className="flex items-center gap-1.5"
          >
            <div className="relative flex-1">
              <Tag className="w-3 h-3 text-[#8b1e1e] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Enter coupon code"
                value={inputCode}
                onChange={(e) => {
                  setInputCode(e.target.value.toUpperCase());
                  setErrorMsg(null);
                }}
                className="w-full h-7.5 pl-7 pr-2 rounded-lg border border-[#D8CAB3] bg-white text-xs font-mono font-bold tracking-wider uppercase text-black placeholder:text-[#999999] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:border-[#8b1e1e] focus:ring-1 focus:ring-[#8b1e1e]/20 shadow-2xs transition-all"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={!inputCode.trim()}
              className="h-7.5 px-3 rounded-lg bg-[#8b1e1e] hover:bg-[#731818] active:bg-[#5e1313] text-white font-sans font-bold text-[11px] uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs cursor-pointer shrink-0 transition-all"
            >
              Apply
            </Button>
          </form>

          {/* Validation Feedback */}
          {errorMsg && (
            <p className="text-[10px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-2 py-0.5 animate-in fade-in">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="text-[10px] font-medium text-black bg-[#fffbbe] border border-[#E5D8A0] rounded-md px-2 py-0.5 animate-in fade-in flex items-center gap-1">
              <Check className="w-3 h-3 text-black shrink-0" />
              <span>{successMsg}</span>
            </p>
          )}
        </div>
      )}

      {coupons.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1.5">
              <span className="font-sans font-bold text-[10.5px] text-[#111111] uppercase tracking-wider">
                Available Offers
              </span>
              <span className="text-[9.5px] font-bold text-[#8b1e1e] bg-[#fffbbe] border border-[#E5D8A0] px-1.5 py-0.1 rounded-full">
                {coupons.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOffersOpen(!isOffersOpen)}
              className="flex items-center gap-0.5 text-[10.5px] font-semibold text-[#8b1e1e] hover:underline cursor-pointer"
            >
              <span>{isOffersOpen ? "Hide" : "View"}</span>
              {isOffersOpen ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          </div>

          {isOffersOpen && (
            <div className="space-y-2.5">
              {coupons.map((coupon) => {
                const isCurrent = appliedCoupon?.code === coupon.code;
                const isEligible = !coupon.minOrderValue || subtotal >= coupon.minOrderValue;
                const diff = coupon.minOrderValue ? coupon.minOrderValue - subtotal : 0;
                const isTermsVisible = activeTermsCode === coupon.code;
                const discountHero =
                  coupon.discountType === "percentage"
                    ? `${coupon.discountValue}%`
                    : `₹${coupon.discountValue}`;

                return (
                  <div
                    key={coupon.code}
                    className={`group relative rounded-2xl transition-all duration-200 flex items-stretch shadow-sm bg-gradient-to-r from-[#d433d1] via-[#eb4e86] to-[#f88c43] text-white ${
                      isCurrent ? "ring-2 ring-[#990000] ring-offset-1" : ""
                    }`}
                  >
                    {/* Clipped Background Layer for Blobs, Diamond Stars & Notches */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                      {/* Top-left purple curve right after notch */}
                      <div className="absolute -top-8 left-[24%] w-24 h-24 rounded-full bg-[#a822b5]/40" />
                      {/* Right decorative soft glows */}
                      <div className="absolute -top-6 right-8 w-20 h-20 rounded-full bg-white/15 blur-[1px]" />
                      <div className="absolute -bottom-6 right-2 w-16 h-16 rounded-full bg-[#6d1fa8]/35 blur-[1px]" />

                      {/* Tiny 4-point diamond stars matching reference */}
                      <svg
                        viewBox="0 0 16 16"
                        className="absolute bottom-3 left-[31%] w-2.5 h-2.5 text-white/90 fill-current"
                      >
                        <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
                      </svg>
                      <svg
                        viewBox="0 0 16 16"
                        className="absolute top-2.5 right-4 w-2 h-2 text-white/85 fill-current"
                      >
                        <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
                      </svg>

                      {/* TOP & BOTTOM SEMICIRCLE NOTCHES AT THE DASHED DIVIDER */}
                      <div className="absolute -top-2.5 left-[25%] -translate-x-1/2 w-5 h-5 rounded-full bg-[#fefbf3] z-10 shadow-inner" />
                      <div className="absolute -bottom-2.5 left-[25%] -translate-x-1/2 w-5 h-5 rounded-full bg-[#fefbf3] z-10 shadow-inner" />
                    </div>

                    {/* LEFT STUB: AUTHENTIC BARCODE + VERTICAL "COUPON" TEXT */}
                    <div className="relative w-[25%] shrink-0 px-2.5 py-3 flex items-center justify-between gap-1.5 border-r-2 border-dashed border-white/75 select-none">
                      {/* Full-Height Authentic Barcode Graphic */}
                      <div className="flex-1 h-full flex flex-col justify-between gap-[1.5px] py-0.5">
                        {[
                          "h-[3.5px] bg-white/95",
                          "h-[1.5px] bg-white/55",
                          "h-[1px] bg-white/40",
                          "h-[3px] bg-white/90",
                          "h-[1px] bg-white/45",
                          "h-[2px] bg-white/75",
                          "h-[4px] bg-white",
                          "h-[1px] bg-white/40",
                          "h-[1.5px] bg-white/60",
                          "h-[3px] bg-white/90",
                          "h-[1px] bg-white/35",
                          "h-[2.5px] bg-white/80",
                          "h-[1px] bg-white/45",
                          "h-[3.5px] bg-white/95",
                          "h-[1.5px] bg-white/55",
                          "h-[1px] bg-white/40",
                          "h-[3px] bg-white/90",
                          "h-[2px] bg-white/70",
                          "h-[1px] bg-white/40",
                          "h-[4px] bg-white",
                          "h-[1.5px] bg-white/55",
                          "h-[2.5px] bg-white/85",
                          "h-[1px] bg-white/40",
                          "h-[3px] bg-white/90",
                        ].map((barClass, bIdx) => (
                          <span
                            key={bIdx}
                            className={`w-full rounded-[0.5px] ${barClass}`}
                          />
                        ))}
                      </div>

                      <span className="text-white/95 font-medium text-[11px] sm:text-[12px] tracking-[0.2em] uppercase [writing-mode:vertical-rl] select-none shrink-0">
                        COUPON
                      </span>
                    </div>

                    {/* RIGHT TICKET BODY */}
                    <div className="relative flex-1 p-2.5 pl-3 flex flex-col justify-between gap-1 min-w-0 z-10">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-sans font-black text-xs sm:text-sm text-white tracking-wide leading-tight uppercase truncate">
                            {coupon.code}
                          </h4>
                          <p className="text-[9.5px] font-semibold text-white/90 uppercase tracking-wider leading-tight truncate">
                            {coupon.title}
                          </p>
                        </div>

                        <div className="shrink-0 text-right leading-none">
                          <span className="font-sans font-black text-xl sm:text-2xl text-[#fff8e7] drop-shadow-[2px_2px_0px_rgba(122,22,168,0.45)] tracking-tight">
                            {discountHero}
                          </span>
                          <span className="block text-[7.5px] font-bold uppercase tracking-widest text-white/90 mt-0.5">
                            OFF
                          </span>
                        </div>
                      </div>

                      <p className="text-[9.5px] text-white/90 leading-snug line-clamp-2">
                        {coupon.description}
                      </p>

                      {/* Terms & Conditions Tooltip */}
                      <div
                        className="relative inline-block"
                        onMouseEnter={() => setActiveTermsCode(coupon.code)}
                        onMouseLeave={() =>
                          setActiveTermsCode((prev) =>
                            prev === coupon.code ? null : prev
                          )
                        }
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setActiveTermsCode(isTermsVisible ? null : coupon.code)
                          }
                          className="text-[9px] font-semibold text-white/95 hover:underline cursor-pointer flex items-center gap-0.5 select-none"
                        >
                          <span>*Terms &amp; conditions</span>
                          <Info className="w-2.5 h-2.5 text-white/90" />
                        </button>

                        {isTermsVisible && (
                          <div className="absolute left-0 bottom-full mb-2 z-50 w-60 sm:w-64 p-2.5 rounded-xl bg-[#1A1A1A] text-white text-[10px] leading-relaxed shadow-xl border border-white/15 animate-in fade-in zoom-in-95 duration-150">
                            <div className="flex items-start justify-between gap-2 mb-0.5">
                              <span className="font-bold text-[#FFF4B8] uppercase tracking-wider text-[9px]">
                                Terms &amp; Conditions
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveTermsCode(null);
                                }}
                                className="text-white/70 hover:text-white cursor-pointer shrink-0"
                                aria-label="Close terms"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-white/90">{coupon.terms}</p>
                            <div className="absolute left-4 -bottom-1.5 w-3 h-3 bg-[#1A1A1A] rotate-45 border-r border-b border-white/15" />
                          </div>
                        )}
                      </div>

                      {/* Action Button */}
                      <div className="pt-0.5">
                        {isCurrent ? (
                          <button
                            type="button"
                            onClick={onRemove}
                            className="w-full h-6 rounded-full bg-[#fffbbe] hover:bg-[#fff69e] text-black font-sans font-bold text-[9.5px] uppercase tracking-wider flex items-center justify-center gap-1 shadow-xs transition-all cursor-pointer"
                          >
                            <span>Remove</span>
                          </button>
                        ) : !isEligible ? (
                          <button
                            type="button"
                            disabled
                            className="w-full h-6 rounded-full bg-white/20 text-white/90 font-sans font-semibold text-[9px] cursor-not-allowed select-none flex items-center justify-center backdrop-blur-xs"
                          >
                            Add {formatPrice(diff)} more to apply
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApplyCode(coupon.code)}
                            className="w-full h-6 rounded-full bg-white hover:bg-[#fffbbe] text-[#990000] font-sans font-extrabold text-[9.5px] uppercase tracking-wider transition-all duration-200 shadow-xs cursor-pointer flex items-center justify-center active:scale-[0.99]"
                          >
                            Apply Code
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
