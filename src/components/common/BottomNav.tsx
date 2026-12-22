"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ShoppingBag,
  Info,
  Phone,
  User,
  PackageCheck,
  MapPin,
  LogOut,
  ChevronRight,
  Coins,
  CalendarClock,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { festivalBookingApi } from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";
import LoginModal from "@/components/auth/LoginModal";
import ProfileModal from "@/components/profile/ProfileModal";
import RewardHistoryModal from "@/components/reward/RewardHistoryModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";

const NAV_ITEMS = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Shop",
    href: "/shop",
    icon: ShoppingBag,
  },
  {
    label: "About",
    href: "/about",
    icon: Info,
  },
  {
    label: "Contact",
    href: "/contact",
    icon: Phone,
  },
];

function BottomNavContent() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAccountSheetOpen, setIsAccountSheetOpen] = useState(false);
  const [isRewardHistoryOpen, setIsRewardHistoryOpen] = useState(false);

  const { data: festivalRes } = useQuery({
    queryKey: ["festival-booking-active"],
    queryFn: () => festivalBookingApi.getActive(),
    staleTime: 60 * 1000,
  });
  const isFestivalAvailable = Boolean(festivalRes?.data?.available);

  const navItems = React.useMemo(
    () =>
      isFestivalAvailable
        ? [
            NAV_ITEMS[0],
            NAV_ITEMS[1],
            {
              label: "Festival",
              href: "/festival-booking",
              icon: CalendarClock,
            },
            ...NAV_ITEMS.slice(2),
          ]
        : NAV_ITEMS,
    [isFestivalAvailable]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAccountActive = pathname ? pathname.startsWith("/orders") || pathname.startsWith("/addresses") : false;

  const handleAccountClick = () => {
    if (mounted && isAuthenticated && user) {
      useAuthStore.getState().refreshRewards();
      setIsAccountSheetOpen(true);
    } else {
      setIsLoginModalOpen(true);
    }
  };

  return (
    <>
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#FFFCF5]/95 backdrop-blur-md border-t border-[#E8DCC8] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      >
        <div className="max-w-md mx-auto flex items-center justify-around h-16 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname
                ? item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href)
                : false;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-200 relative group ${
                  isActive
                    ? "text-[#990000]"
                    : "text-[#1A1A1A] hover:text-black"
                }`}
              >
                {/* Active subtle pill highlight */}
                <div
                  className={`flex items-center justify-center w-10 h-7 rounded-full transition-all duration-200 ${
                    isActive ? "bg-[#FFF4B8]" : "bg-transparent group-hover:bg-[#FAF5ED]"
                  }`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 transition-transform ${
                      isActive ? "scale-105 stroke-[2.2]" : "stroke-[1.8]"
                    }`}
                  />
                </div>

                <span
                  className={`text-[11px] tracking-wide transition-all mt-0.5 leading-none ${
                    isActive
                      ? "font-bold text-[#990000]"
                      : "font-medium text-[#1A1A1A]"
                  }`}
                >
                  {item.label}
                </span>

                {/* Bottom active indicator dot */}
                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-[#990000] mt-1" />
                )}
              </Link>
            );
          })}

          {/* Profile / Account Nav Item */}
          <button
            type="button"
            onClick={handleAccountClick}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-200 relative group cursor-pointer ${
              isAccountActive
                ? "text-[#990000]"
                : "text-[#1A1A1A] hover:text-black"
            }`}
          >
            <div
              className={`flex items-center justify-center w-10 h-7 rounded-full transition-all duration-200 ${
                isAccountActive ? "bg-[#FFF4B8]" : "bg-transparent group-hover:bg-[#FAF5ED]"
              }`}
            >
              {mounted && isAuthenticated && user ? (
                <div className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] border border-[#E8DCC8] flex items-center justify-center text-[10px] font-bold">
                  {user.name ? user.name[0].toUpperCase() : "U"}
                </div>
              ) : (
                <User
                  className={`w-4.5 h-4.5 transition-transform ${
                    isAccountActive ? "scale-105 stroke-[2.2]" : "stroke-[1.8]"
                  }`}
                />
              )}
            </div>

            <span
              className={`text-[11px] tracking-wide transition-all mt-0.5 leading-none ${
                isAccountActive
                  ? "font-bold text-[#990000]"
                  : "font-medium text-[#1A1A1A]"
              }`}
            >
              {mounted && isAuthenticated && user ? (user.name ? user.name.split(" ")[0] : "Account") : "Profile"}
            </span>

            {isAccountActive && (
              <span className="w-1 h-1 rounded-full bg-[#990000] mt-1" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Account Drawer / Sheet */}
      {mounted && isAuthenticated && user && (
        <Dialog open={isAccountSheetOpen} onOpenChange={setIsAccountSheetOpen}>
          <DialogContent className="sm:max-w-md w-[92vw] max-w-sm rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 shadow-2xl">
            <DialogHeader className="text-left pb-3 border-b border-[#E8DCC8]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center text-base font-bold shadow-2xs">
                  {user.name ? user.name[0].toUpperCase() : "U"}
                </div>
                <div className="truncate">
                  <DialogTitle className="font-sans font-bold text-base text-black truncate">
                    {user.name || "Customer"}
                  </DialogTitle>
                  <p className="text-xs text-[#555555] font-mono mt-0.5 truncate">
                    +91 {user.phone}
                  </p>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-1 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAccountSheetOpen(false);
                  setIsProfileModalOpen(true);
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-[#FAF5ED] active:bg-[#FFF4B8]/40 transition-colors border border-transparent hover:border-[#E8DCC8] text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-black block">My Profile</span>
                    <span className="text-[10px] text-[#666666]">Manage name, email & details</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#888888]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAccountSheetOpen(false);
                  setIsRewardHistoryOpen(true);
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-[#FAF5ED] active:bg-[#FFF4B8]/40 transition-colors border border-transparent hover:border-[#E8DCC8] text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FFF4B8] text-amber-700 flex items-center justify-center shrink-0">
                    <Coins className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-xs text-black">Reward Wallet</span>
                      <span className="text-[10px] font-bold text-[#990000] bg-[#FFF4B8] px-1.5 py-0.5 rounded-full font-mono">
                        {user.rewardPoints || 0} pts
                      </span>
                    </div>
                    <span className="text-[10px] text-[#666666] block truncate">View points &amp; transaction history</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#888888] shrink-0" />
              </button>

              <Link
                href="/orders"
                onClick={() => setIsAccountSheetOpen(false)}
                className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#FAF5ED] active:bg-[#FFF4B8]/40 transition-colors border border-transparent hover:border-[#E8DCC8]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center">
                    <PackageCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-black block">My Orders</span>
                    <span className="text-[10px] text-[#666666]">Track current and past dairy orders</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#888888]" />
              </Link>

              <Link
                href="/addresses"
                onClick={() => setIsAccountSheetOpen(false)}
                className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#FAF5ED] active:bg-[#FFF4B8]/40 transition-colors border border-transparent hover:border-[#E8DCC8]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-black block">Saved Addresses</span>
                    <span className="text-[10px] text-[#666666]">Manage delivery destination locations</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#888888]" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  logout();
                  setIsAccountSheetOpen(false);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-2xl text-red-700 hover:bg-red-50 active:bg-red-100 transition-colors cursor-pointer mt-1"
              >
                <div className="w-8 h-8 rounded-full bg-red-100 text-red-700 flex items-center justify-center">
                  <LogOut className="w-4 h-4" />
                </div>
                <span className="font-semibold text-xs">Sign Out</span>
              </button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Login Modal for Mobile BottomNav */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

      {/* Customer Profile Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      {/* Reward Wallet History Modal */}
      <RewardHistoryModal
        isOpen={isRewardHistoryOpen}
        onClose={() => setIsRewardHistoryOpen(false)}
      />
    </>
  );
}

function BottomNavFallback() {
  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#FFFCF5]/95 backdrop-blur-md border-t border-[#E8DCC8] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 py-1 text-[#1A1A1A]"
            >
              <div className="flex items-center justify-center w-10 h-7 rounded-full bg-transparent">
                <Icon className="w-4.5 h-4.5 stroke-[1.8]" />
              </div>
              <span className="text-[11px] tracking-wide mt-0.5 leading-none font-medium text-[#1A1A1A]">
                {item.label}
              </span>
            </Link>
          );
        })}
        <div className="flex flex-col items-center justify-center flex-1 py-1 text-[#1A1A1A]">
          <div className="flex items-center justify-center w-10 h-7 rounded-full bg-transparent">
            <User className="w-4.5 h-4.5 stroke-[1.8]" />
          </div>
          <span className="text-[11px] tracking-wide mt-0.5 leading-none font-medium text-[#1A1A1A]">
            Profile
          </span>
        </div>
      </div>
    </nav>
  );
}

export default function BottomNav() {
  return (
    <Suspense fallback={<BottomNavFallback />}>
      <BottomNavContent />
    </Suspense>
  );
}
