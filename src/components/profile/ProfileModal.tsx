"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import RewardHistoryModal from "@/components/reward/RewardHistoryModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/ui/dialog";
import { authApi, rewardApi } from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";
import { RewardSummary } from "@/types";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  User as UserIcon,
  Phone,
  Mail,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Coins,
  Gift,
  ArrowRight,
} from "lucide-react";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { user, updateUser } = useAuthStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [rewardSummary, setRewardSummary] = useState<RewardSummary | null>(null);
  const [isRewardHistoryOpen, setIsRewardHistoryOpen] = useState(false);

  // Sync state when modal opens
  useEffect(() => {
    if (isOpen && user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setErrorMessage(null);
      setSuccessMessage(null);

      rewardApi
        .getSummary()
        .then((res) => {
          if (res.success && res.data) {
            setRewardSummary(res.data);
            updateUser({ rewardPoints: res.data.balance });
          }
        })
        .catch(() => {});
    }
  }, [isOpen, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const userId = user?.id || (user as any)?._id;
    if (!userId) {
      setErrorMessage("User session not found. Please log in again.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.updateProfile(userId, {
        name: name.trim(),
        email: email.trim() ? email.trim().toLowerCase() : undefined,
      });

      if (res.success && res.data) {
        updateUser({
          name: res.data.name || name.trim(),
          email: res.data.email || (email.trim() ? email.trim().toLowerCase() : undefined),
        });
        setSuccessMessage("Profile updated successfully!");
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setErrorMessage(res.message || "Failed to update profile. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(
        err?.response?.data?.message || err?.message || "Failed to update profile"
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <>
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[420px] p-6 rounded-3xl bg-[#FFFCF5] border-[#E8DCC8] shadow-2xl">
        <DialogHeader className="text-left space-y-1.5 pb-2 border-b border-[#E8DCC8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000] font-bold shrink-0">
              {user.name ? user.name[0].toUpperCase() : <UserIcon className="w-5 h-5" />}
            </div>
            <div>
              <DialogTitle className="font-serif text-lg font-bold text-black">
                My Profile
              </DialogTitle>
              <DialogDescription className="text-xs text-[#666666]">
                Manage your name and email address
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Status Alerts */}
        {successMessage && (
          <div className="mt-3 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mt-3 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Reward Wallet Card */}
        <div className="mt-3 p-3.5 rounded-2xl bg-[#FFF4B8]/50 border border-[#E8DCC8] space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-xs text-black">
              <Coins className="w-4 h-4 text-amber-600" />
              <span>Reward Wallet</span>
            </div>
            <span className="font-sans font-black text-xs text-[#990000]">
              {rewardSummary ? rewardSummary.balance : user.rewardPoints || 0} Points (₹
              {rewardSummary ? rewardSummary.balance : user.rewardPoints || 0})
            </span>
          </div>

          {(rewardSummary ? rewardSummary.balance : user.rewardPoints || 0) < 100 ? (
            <div className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] space-y-1 text-[11px] text-[#555555]">
              <p className="font-semibold text-black">
                Current Balance: {rewardSummary ? rewardSummary.balance : user.rewardPoints || 0} Points
              </p>
              <p className="text-[10px] text-[#666666] leading-relaxed">
                First order of ₹200+ earns 100% cashback as points! Redemption unlocks once you reach 100 points (₹100). After unlocking, use up to 10% points on every order.
              </p>
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2 font-medium">
              <Gift className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>
                Redemption unlocked! You have ₹{rewardSummary ? rewardSummary.balance : user.rewardPoints || 0} worth of points. You can redeem up to 10% on every order.
              </span>
            </div>
          )}

          <div className="pt-0.5 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setIsRewardHistoryOpen(true)}
              className="text-[11px] font-semibold text-[#990000] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View Points &amp; Wallet History</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 mt-3">
          {/* Mobile Phone (read-only verified) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-black block">
                Mobile Number
              </label>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-medium">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Verified
              </span>
            </div>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                disabled
                value={`+91 ${user.phone}`}
                className="pl-10 h-11 text-xs font-mono bg-[#FAF5ED] border-[#E8DCC8] rounded-xl text-black cursor-not-allowed opacity-90"
              />
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-black block">
                Full Name
              </label>
              <span className="text-[10px] text-[#777777] font-normal lowercase">
                (optional)
              </span>
            </div>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                placeholder="e.g. Rahul Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pl-10 h-11 text-xs bg-[#FFFCF5] border-[#E8DCC8] rounded-xl text-black focus:border-[#990000]"
                autoFocus
              />
            </div>
          </div>

          {/* Email Address */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-black block">
                Email Address
              </label>
              <span className="text-[10px] text-[#777777] font-normal lowercase">
                (optional)
              </span>
            </div>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="email"
                placeholder="e.g. rahul@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 text-xs bg-[#FFFCF5] border-[#E8DCC8] rounded-xl text-black focus:border-[#990000]"
              />
            </div>
            <p className="text-[10px] text-[#777777]">
              Used for sending digital invoices and receipts.
            </p>
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 rounded-full h-10 text-xs font-semibold uppercase tracking-wider border-[#E8DCC8] hover:bg-[#FAF5ED]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isLoading}
              className="flex-1 rounded-full h-10 text-xs font-semibold uppercase tracking-wider bg-[#990000] hover:bg-[#800000] text-white flex items-center justify-center cursor-pointer shadow-xs"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <span>Save Changes</span>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>

    <RewardHistoryModal
      isOpen={isRewardHistoryOpen}
      onClose={() => setIsRewardHistoryOpen(false)}
    />
    </>
  );
}
