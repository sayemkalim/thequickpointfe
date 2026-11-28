"use client";

import React from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/ui/dialog";
import { Button } from "@/ui/button";
import {
  Gift,
  CheckCircle2,
  Coins,
  ShieldCheck,
  Percent,
  Clock,
  ArrowRight,
} from "lucide-react";

interface CashbackTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CashbackTermsModal({
  isOpen,
  onClose,
}: CashbackTermsModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col p-0 overflow-hidden bg-[#FFFCF5] border-[#E8DCC8] rounded-3xl shadow-2xl">
        <DialogHeader className="p-5 sm:p-6 pb-4 border-b border-[#E8DCC8] shrink-0 text-left">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 text-[#990000]" />
            </div>
            <div className="min-w-0 pr-6">
              <DialogTitle className="font-serif text-lg sm:text-xl font-bold text-black truncate">
                100% Cashback Offer Terms
              </DialogTitle>
              <DialogDescription className="text-xs text-[#666666] truncate mt-0.5">
                First Order 100% Cashback &amp; Points Redemption Policy
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Modal Body - Scrollable */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 grow text-xs text-[#333333]">
          {/* Highlight Badge */}
          <div className="rounded-2xl p-4 bg-gradient-to-r from-[#FFF4B8]/80 to-[#FAF5ED] border border-[#E8DCC8] flex items-start gap-3">
            <Coins className="w-5 h-5 text-[#990000] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold text-black text-sm">
                100% Cashback (₹200+ First Order)
              </p>
              <p className="text-[11px] text-[#555555] leading-relaxed">
                1 Point = ₹1. All earned cashback points are credited directly into your QuickPoint Wallet upon successful order delivery.
              </p>
            </div>
          </div>

          {/* Detailed Terms List */}
          <div className="space-y-3 pt-1">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#990000]">
              Terms &amp; Conditions:
            </h4>

            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                <div className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <p className="font-bold text-black">First-Time Order on Mobile Number</p>
                  <p className="text-[11px] text-[#555555] leading-relaxed">
                    This offer is exclusively applicable to new customers on the first order placed from their registered mobile phone number.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                <div className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <p className="font-bold text-black">Minimum Order Value of ₹200</p>
                  <p className="text-[11px] text-[#555555] leading-relaxed">
                    To qualify for 100% cashback, your first order subtotal (after coupons) must be ₹200 or greater. Orders below ₹200 earn standard reward points (2 points per ₹100).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                <div className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <p className="font-bold text-black">Wallet Unlock Threshold (100 Points)</p>
                  <p className="text-[11px] text-[#555555] leading-relaxed">
                    Reward points in your wallet unlock and become redeemable as soon as your total balance reaches 100 points (₹100).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                <div className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  4
                </div>
                <div>
                  <p className="font-bold text-black">Up to 10% Points Redemption per Order</p>
                  <p className="text-[11px] text-[#555555] leading-relaxed">
                    Once unlocked, on every subsequent order you can redeem points up to a maximum of <strong>10% of the total order value</strong> to pay your bill.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                <div className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  5
                </div>
                <div>
                  <p className="font-bold text-black">No Expiry &amp; Unlimited Accumulation</p>
                  <p className="text-[11px] text-[#555555] leading-relaxed">
                    Your reward points never expire and have no upper limit on accumulation. Points are non-transferable and cannot be exchanged for liquid cash or transferred to bank accounts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                <div className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  6
                </div>
                <div>
                  <p className="font-bold text-black">Cancellations &amp; Refunds</p>
                  <p className="text-[11px] text-[#555555] leading-relaxed">
                    If an order is cancelled or refunded, any reward points redeemed will be returned to your wallet, and points credited from that cancelled purchase will be reversed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 sm:p-5 border-t border-[#E8DCC8] bg-[#FAF5ED] flex items-center justify-between gap-3 shrink-0">
          <Link
            href="/terms"
            onClick={onClose}
            className="text-xs text-[#666666] hover:text-black hover:underline flex items-center gap-1"
          >
            <span>Full Terms &amp; Policies</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onClose}
            className="rounded-full px-6 font-semibold shadow-xs"
          >
            Got It
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
