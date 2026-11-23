"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { useAuthStore } from "@/store/useAuthStore";
import { authApi } from "@/lib/api/endpoints";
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
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, updateUser, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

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
      <div className="min-h-screen bg-[#FFFCF5] flex flex-col justify-between">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#990000]" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-[#FFFCF5] flex flex-col justify-between">
        <Header />
        <main className="flex-1 max-w-md mx-auto w-full px-4 py-16 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000] mb-4 shadow-xs">
            <UserIcon className="w-8 h-8" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-black mb-2">
            Sign In Required
          </h1>
          <p className="text-xs text-[#555555] max-w-sm mb-6 leading-relaxed">
            Please log in with your verified mobile number to view and manage your profile, orders, and delivery addresses.
          </p>
          <Link
            href="/login?redirect=/profile"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#990000] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#800000] transition-colors shadow-xs"
          >
            <span>Sign In with OTP</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFCF5] flex flex-col justify-between">
      <Header />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
        {/* Header Breadcrumb & Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-[11px] text-[#666666] uppercase tracking-wider mb-2">
            <Link href="/" className="hover:text-[#990000] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-black font-semibold">My Profile</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-black">
            My Account & Profile
          </h1>
          <p className="text-xs text-[#666666] mt-1">
            Manage your personal contact details, name, and account preferences.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Quick Nav Side Card */}
          <div className="md:col-span-1 space-y-3">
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

              <div className="space-y-1 pt-3 text-xs">
                <Link
                  href="/profile"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#FFF4B8]/60 font-semibold text-[#990000] transition-colors"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>Personal Details</span>
                </Link>

                <Link
                  href="/orders"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-black hover:bg-[#FAF5ED] transition-colors"
                >
                  <PackageCheck className="w-4 h-4 text-[#990000]" />
                  <span>My Orders</span>
                </Link>

                <Link
                  href="/addresses"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-black hover:bg-[#FAF5ED] transition-colors"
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
          </div>

          {/* Profile Edit Form Card */}
          <div className="md:col-span-2">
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

              {/* Status alerts */}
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
                {/* Mobile Phone (read-only verified) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider text-black block">
                      Registered Mobile Number
                    </label>
                    <span className="text-[10px] text-emerald-700 font-medium">
                      Verified via SMS OTP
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
                  <p className="text-[11px] text-[#777777]">
                    Primary phone number used for login and takeaway order pickup OTPs.
                  </p>
                </div>

                {/* Name */}
                <div className="space-y-1.5 pt-1">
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
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1.5 pt-1">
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
                  <p className="text-[11px] text-[#777777]">
                    Optional: Used to send order receipts and invoice copies.
                  </p>
                </div>

                <div className="pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    size="default"
                    disabled={isLoading}
                    className="w-full sm:w-auto px-8 font-medium rounded-full h-11 text-xs shadow-xs uppercase tracking-wider flex items-center justify-center transition-all bg-[#990000] hover:bg-[#800000] text-white disabled:opacity-60 cursor-pointer"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
