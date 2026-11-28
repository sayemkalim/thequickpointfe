"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/ui/dialog";
import { rewardApi } from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";
import { RewardSummary, RewardTransaction } from "@/types";
import { formatPrice } from "@/lib/utils";
import {
  Coins,
  Receipt,
  PlusCircle,
  MinusCircle,
  CheckCircle2,
  Gift,
  ExternalLink,
  Loader2,
  X,
} from "lucide-react";

interface RewardHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RewardHistoryModal({
  isOpen,
  onClose,
}: RewardHistoryModalProps) {
  const { user, isAuthenticated, updateUser } = useAuthStore();
  const [summary, setSummary] = useState<RewardSummary | null>(null);
  const [transactions, setTransactions] = useState<RewardTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      setIsLoading(true);
      Promise.all([
        rewardApi.getSummary().catch(() => null),
        rewardApi.getTransactions(1, 50).catch(() => null),
      ])
        .then(([summaryRes, txRes]) => {
          if (summaryRes && summaryRes.success && summaryRes.data) {
            setSummary(summaryRes.data);
            updateUser({ rewardPoints: summaryRes.data.balance });
          }
          if (txRes && txRes.success && txRes.data) {
            setTransactions(txRes.data);
          } else if (summaryRes?.data?.recentTransactions) {
            setTransactions(summaryRes.data.recentTransactions);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [isOpen, isAuthenticated]);

  const currentPoints = summary?.balance ?? user?.rewardPoints ?? 0;
  const rupeeValue = summary?.valueInRupees ?? currentPoints;
  const canRedeem = currentPoints >= 100;

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return "N/A";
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
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-[#FFFCF5] border-[#E8DCC8] rounded-3xl shadow-2xl">
        <DialogHeader className="p-5 sm:p-6 pb-4 border-b border-[#E8DCC8] shrink-0 text-left">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] text-amber-800 flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5 text-amber-700" />
            </div>
            <div className="min-w-0 pr-6">
              <DialogTitle className="font-serif text-lg sm:text-xl font-bold text-black truncate">
                Reward Wallet &amp; Points History
              </DialogTitle>
              <DialogDescription className="text-xs text-[#666666] truncate mt-0.5">
                First order of ₹200+ earns 100% cashback as points! Once unlocked at 100 pts, use up to 10% points per order.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Modal Body - Scrollable */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 grow">
          {/* Main Balance Banner */}
          <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#990000] to-[#770000] text-white shadow-xs space-y-2.5">
            <div className="flex items-center justify-between text-xs text-amber-200 uppercase tracking-wider font-semibold">
              <span className="flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-300" />
                <span>Available Balance</span>
              </span>
              <span className="bg-white/20 text-white px-2 py-0.5 rounded-full font-mono text-[11px]">
                1 pt = ₹1
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-serif text-2xl sm:text-3xl font-black text-white tracking-tight">
                {currentPoints} Points
              </span>
              <span className="text-amber-200 font-semibold text-base sm:text-lg">
                = {formatPrice(rupeeValue)}
              </span>
            </div>

            <div className="pt-2 border-t border-white/20 text-xs text-amber-100 flex flex-wrap items-center gap-2">
              {canRedeem ? (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Redemption Unlocked (Use up to 10% at Checkout)</span>
                </span>
              ) : (
                <span>
                  Starting threshold: 100 Points (Need {Math.max(0, 100 - currentPoints)} more pts to redeem)
                </span>
              )}
              <span>•</span>
              <span>No Expiry • Unlimited Growth</span>
            </div>
          </div>

          {/* Rules Breakdown */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] space-y-0.5">
              <span className="font-bold text-[#990000] text-[11px] block">100% Cashback</span>
              <p className="text-[10px] text-[#666666] leading-tight">First order (Min ₹200)</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] space-y-0.5">
              <span className="font-bold text-[#990000] text-[11px] block">Unlock at 100 Pts</span>
              <p className="text-[10px] text-[#666666] leading-tight">Redemption activates</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] space-y-0.5">
              <span className="font-bold text-[#990000] text-[11px] block">Up to 10% Off</span>
              <p className="text-[10px] text-[#666666] leading-tight">Per order total</p>
            </div>
          </div>

          {/* Transactions History List */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between pb-1 border-b border-[#E8DCC8]">
              <div className="flex items-center gap-1.5 font-bold text-xs text-black">
                <Receipt className="w-4 h-4 text-[#990000]" />
                <span>Points Activity ({transactions.length})</span>
              </div>
              <span className="text-[10px] text-[#777777]">
                Credits &amp; Debits
              </span>
            </div>

            {isLoading ? (
              <div className="py-8 text-center text-xs text-[#666666] flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 text-[#990000] animate-spin" />
                <span>Loading points history...</span>
              </div>
            ) : transactions.length === 0 ? (
              <div className="py-8 text-center space-y-1.5 bg-[#FAF5ED] border border-[#E8DCC8] rounded-2xl p-4">
                <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
                  <Coins className="w-4 h-4" />
                </div>
                <p className="font-bold text-xs text-black">No points history yet</p>
                <p className="text-[11px] text-[#666666] max-w-xs mx-auto">
                  Earn 2 reward points for every ₹100 spent on orders of ₹100 or more!
                </p>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                {transactions.map((tx) => {
                  const isCredit = tx.points > 0;
                  return (
                    <div
                      key={tx._id}
                      className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8]/70 flex items-center justify-between gap-2.5 text-xs"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <div className="mt-0.5 shrink-0">
                          {isCredit ? (
                            <div className="w-6 h-6 rounded-md bg-emerald-100 flex items-center justify-center text-emerald-800">
                              <PlusCircle className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 rounded-md bg-red-100 flex items-center justify-center text-[#990000]">
                              <MinusCircle className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-black truncate text-[12px]">
                            {tx.description}
                          </p>
                          <div className="flex items-center gap-1.5 text-[10px] text-[#777777] mt-0.5">
                            <span>{formatDateTime(tx.createdAt)}</span>
                            {tx.orderId && (
                              <>
                                <span>•</span>
                                <Link
                                  href={`/orders/${tx.orderId}`}
                                  onClick={onClose}
                                  className="text-[#990000] font-semibold hover:underline inline-flex items-center gap-0.5"
                                >
                                  <span>Order</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </Link>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`font-mono font-bold text-xs block ${
                            isCredit ? "text-emerald-700" : "text-[#990000]"
                          }`}
                        >
                          {isCredit ? `+${tx.points}` : tx.points} pts
                        </span>
                        <span className="text-[10px] text-[#888888] block">
                          Bal: {tx.balanceAfter} pts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-[#FAF5ED] border-t border-[#E8DCC8] flex items-center justify-between text-xs shrink-0">
          <Link
            href="/shop"
            onClick={onClose}
            className="text-[#990000] font-semibold hover:underline text-xs"
          >
            Shop &amp; Earn More Points &rarr;
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#990000] hover:bg-[#800000] text-white rounded-xl font-semibold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
