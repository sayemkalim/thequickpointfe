"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { useAuthStore } from "@/store/useAuthStore";
import { authApi, rewardApi } from "@/lib/api/endpoints";
import { RewardSummary } from "@/types";
import { formatPrice, formatDateTime } from "@/lib/utils";
import { Input } from "@/ui/input";
import { Button } from "@/ui/button";
import {
  User as UserIcon,
  Phone,
  Mail,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  MapPin,
  LogOut,
  Loader2,
  ArrowRight,
  Coins,
  Gift,
  Receipt,
  PlusCircle,
  MinusCircle,
  RotateCcw,
  ExternalLink,
} from "lucide-react";

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, updateUser, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  const initialTab = searchParams.get("tab") === "rewards" ? "rewards" : "details";
  const [activeTab, setActiveTab] = useState<"details" | "rewards">(initialTab);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rewardSummary, setRewardSummary] = useState<RewardSummary | null>(null);

  useEffect(() => {
    setMounted(true);
    if (isAuthenticated) {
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
  }, [isAuthenticated]);

  // Sync tab with URL search params
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "rewards" || tabParam === "wallet") {
      setActiveTab("rewards");
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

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
        setTimeout(() => setSuccessMessage(null), 4000);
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

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
        <Header />
        <main className="grow py-12 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#990000] border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
        <Header />
        <main className="grow py-16 flex items-center justify-center px-4">
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 max-w-md w-full text-center space-y-4 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
              <UserIcon className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-black">
              Sign In to View Account
            </h1>
            <p className="text-xs text-[#666666]">
              Please log in with your mobile number to view and edit your profile or reward wallet.
            </p>
            <div className="pt-2">
              <Link href="/login">
                <Button className="w-full bg-[#990000] hover:bg-[#800000] text-white font-semibold rounded-xl text-xs h-11">
                  Log In with Mobile OTP
                </Button>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const currentPoints = rewardSummary ? rewardSummary.balance : user.rewardPoints || 0;
  const rupeeValue = rewardSummary ? rewardSummary.valueInRupees : currentPoints * 1;
  const transactions = rewardSummary?.recentTransactions || [];

  return (
    <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Header & Breadcrumb */}
          <div>
            <div className="flex items-center gap-2 text-[11px] text-[#666666] uppercase tracking-wider mb-2">
              <Link href="/" className="hover:text-[#990000] transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-black font-semibold">
                {activeTab === "rewards" ? "Reward Wallet & History" : "My Profile"}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-black">
              {activeTab === "rewards" ? "Reward Wallet & History" : "My Account & Profile"}
            </h1>
            <p className="text-xs text-[#666666] mt-1">
              {activeTab === "rewards"
                ? "Track your accumulated reward points, points value, and past earning/redemption history."
                : "Manage your personal contact details, name, and account preferences."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {/* Quick Nav Side Column */}
            <div className="md:col-span-1 space-y-4">
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 shadow-xs">
                <div className="flex items-center gap-3 pb-4 border-b border-[#E8DCC8]">
                  <div className="w-12 h-12 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center text-lg font-bold shrink-0">
                    {user.name ? user.name[0].toUpperCase() : "U"}
                  </div>
                  <div className="truncate">
                    <h2 className="font-bold text-sm text-black truncate">
                      {user.name || "Customer"}
                    </h2>
                    <p className="text-xs font-mono text-[#555555] truncate">
                      +91 {user.phone}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab("details")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-colors cursor-pointer text-left ${
                      activeTab === "details"
                        ? "bg-[#FFF4B8] text-[#990000] border border-[#E8DCC8]"
                        : "text-black hover:bg-[#FAF5ED]"
                    }`}
                  >
                    <UserIcon className="w-4 h-4 text-[#990000]" />
                    <span>Personal Details</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("rewards")}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold transition-colors cursor-pointer text-left ${
                      activeTab === "rewards"
                        ? "bg-[#FFF4B8] text-[#990000] border border-[#E8DCC8]"
                        : "text-black hover:bg-[#FAF5ED]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Coins className="w-4 h-4 text-amber-700" />
                      <span>Reward Wallet</span>
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#990000]">
                      {currentPoints} pts
                    </span>
                  </button>

                  <Link
                    href="/orders"
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-black hover:bg-[#FAF5ED] transition-colors"
                  >
                    <PackageCheck className="w-4 h-4 text-[#990000]" />
                    <span>My Orders</span>
                  </Link>

                  <Link
                    href="/addresses"
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-black hover:bg-[#FAF5ED] transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-[#990000]" />
                    <span>Saved Addresses</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-red-700 hover:bg-red-50 transition-colors cursor-pointer text-left mt-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* Side Balance Mini-Card */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
                      <Coins className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-xs uppercase tracking-wider text-black">
                      Reward Wallet
                    </h3>
                  </div>
                  <span className="font-black text-sm text-[#990000]">
                    {currentPoints} pts
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-[#FFF4B8]/40 border border-[#E8DCC8] space-y-1">
                  <span className="text-[11px] text-[#555555] block">Cashback Value</span>
                  <span className="font-extrabold text-base text-black block">
                    {formatPrice(rupeeValue)}
                  </span>
                  <p className="text-[10px] text-[#666666] pt-1 border-t border-[#E8DCC8]/70">
                    {currentPoints >= 100
                      ? "Redemption active! Use up to 10% points at checkout."
                      : "Starts redeeming once you reach 100 points."}
                  </p>
                </div>

                {activeTab !== "rewards" && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("rewards")}
                    className="w-full py-2 px-3 rounded-xl bg-white border border-[#E8DCC8] hover:border-[#990000] text-black font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5 text-[#990000]" />
                    <span>View Wallet History</span>
                  </button>
                )}
              </div>
            </div>

            {/* Main Content Area */}
            <div className="md:col-span-2">
              {activeTab === "details" ? (
                /* TAB 1: Personal Details Form */
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-7 shadow-xs">
                  <div className="flex items-center justify-between pb-4 border-b border-[#E8DCC8] mb-5">
                    <div>
                      <h2 className="font-bold text-base text-black">
                        Personal Information
                      </h2>
                      <p className="text-[11px] text-[#666666] mt-0.5">
                        Update your name and email address anytime.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Verified User</span>
                    </div>
                  </div>

                  {successMessage && (
                    <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      <span>{successMessage}</span>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2 animate-in fade-in">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold uppercase tracking-wider text-black block">
                          Mobile Number
                        </label>
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-medium">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          Verified with OTP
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
                          placeholder="Enter your full name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="pl-10 h-11 text-xs bg-white border-[#E8DCC8] rounded-xl text-black focus:border-[#990000]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold uppercase tracking-wider text-black block">
                          Email Address
                        </label>
                        <span className="text-[10px] text-[#777777] font-normal lowercase">
                          (optional, for PDF invoices)
                        </span>
                      </div>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          type="email"
                          placeholder="name@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 h-11 text-xs bg-white border-[#E8DCC8] rounded-xl text-black focus:border-[#990000]"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="bg-[#990000] hover:bg-[#800000] text-white font-semibold rounded-xl text-xs h-11 px-6 gap-2"
                      >
                        {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>Save Changes</span>
                      </Button>
                    </div>
                  </form>
                </div>
              ) : (
                /* TAB 2: Reward Wallet & History Dashboard */
                <div className="space-y-6">
                  {/* Big Balance & Status Card */}
                  <div className="rounded-3xl border border-[#E8DCC8] bg-linear-to-r from-[#990000] via-[#850000] to-[#5C0000] p-6 sm:p-8 text-white shadow-lg space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                        Total Reward Balance
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4B8] text-[#990000] text-xs font-bold">
                        <Coins className="w-3.5 h-3.5" />
                        <span>1 Point = ₹1</span>
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span className="font-sans font-black text-3xl sm:text-4xl text-white">
                        {currentPoints} Points
                      </span>
                      <span className="text-amber-200 font-semibold text-lg">
                        = {formatPrice(rupeeValue)}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-white/20 text-xs text-amber-100 flex flex-wrap items-center gap-3">
                      {currentPoints >= 100 ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Redemption Active (Apply at Checkout)</span>
                        </span>
                      ) : (
                        <span>
                          Starting threshold: 100 Points (Need {100 - currentPoints} more pts to redeem)
                        </span>
                      )}
                      <span>•</span>
                      <span>No Expiry • Unlimited Points Growth</span>
                    </div>
                  </div>

                  {/* Rules Card */}
                  <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 space-y-3 shadow-xs">
                    <h3 className="font-bold text-sm text-black flex items-center gap-2">
                      <Gift className="w-4 h-4 text-[#990000]" />
                      <span>How Reward Points Work</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 rounded-2xl bg-[#FAF5ED] border border-[#E8DCC8] space-y-1">
                        <span className="font-bold text-[#990000] block">2 Pts per ₹100</span>
                        <p className="text-[11px] text-[#555555]">
                          Earn 2 points for every ₹100 spent on any fresh dairy or farm order.
                        </p>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#FAF5ED] border border-[#E8DCC8] space-y-1">
                        <span className="font-bold text-[#990000] block">Min. Order ₹100</span>
                        <p className="text-[11px] text-[#555555]">
                          Points begin calculating on orders of ₹100 or above.
                        </p>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#FAF5ED] border border-[#E8DCC8] space-y-1">
                        <span className="font-bold text-[#990000] block">Start at 100 Pts</span>
                        <p className="text-[11px] text-[#555555]">
                          Once you reach 100 points, redeem up to 10% of your total order amount at checkout.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Transaction History Section */}
                  <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E8DCC8]">
                      <div className="flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-[#990000]" />
                        <h3 className="font-bold text-sm text-black">
                          Points History ({transactions.length})
                        </h3>
                      </div>
                      <span className="text-[11px] text-[#777777]">
                        All credit &amp; debit transactions
                      </span>
                    </div>

                    {transactions.length === 0 ? (
                      <div className="py-10 text-center space-y-2">
                        <div className="w-12 h-12 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
                          <Coins className="w-5 h-5" />
                        </div>
                        <p className="font-bold text-sm text-black">No points history yet</p>
                        <p className="text-xs text-[#666666] max-w-sm mx-auto">
                          Place your first order of ₹200 or more to get 100% cashback as reward points!
                        </p>
                        <div className="pt-2">
                          <Link href="/shop">
                            <Button className="bg-[#990000] hover:bg-[#800000] text-white font-semibold rounded-xl text-xs px-4 h-9 gap-1.5">
                              <span>Shop Farm Products</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#E8DCC8]/60 space-y-1">
                        {transactions.map((tx) => {
                          const isCredit = tx.points > 0;
                          return (
                            <div
                              key={tx._id}
                              className="py-3 flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="flex items-start gap-2.5 min-w-0">
                                <div className="mt-0.5 shrink-0">
                                  {isCredit ? (
                                    <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800">
                                      <PlusCircle className="w-3.5 h-3.5" />
                                    </div>
                                  ) : (
                                    <div className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center text-[#990000]">
                                      <MinusCircle className="w-3.5 h-3.5" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-black truncate">
                                    {tx.description}
                                  </p>
                                  <div className="flex items-center gap-2 text-[10px] text-[#777777] mt-0.5">
                                    <span>{formatDateTime(tx.createdAt)}</span>
                                    {tx.orderId && (
                                      <>
                                        <span>•</span>
                                        <Link
                                          href={`/orders/${tx.orderId}`}
                                          className="text-[#990000] font-semibold hover:underline inline-flex items-center gap-0.5"
                                        >
                                          <span>View Order</span>
                                          <ExternalLink className="w-2.5 h-2.5" />
                                        </Link>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <span
                                  className={`font-mono font-bold text-xs sm:text-sm block ${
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
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6EBD9]" />}>
      <ProfileContent />
    </Suspense>
  );
}
