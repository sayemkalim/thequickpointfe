"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import {
  ShoppingBag,
  ShoppingBasket,
  MapPin,
  User,
  Search,
  X,
  ChevronDown,
  LogOut,
  PackageCheck,
  Home,
  Info,
  Phone,
  Coins,
  Lock,
} from "lucide-react";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { useOutletStore } from "@/store/useOutletStore";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useActiveMarquees } from "@/hooks/useDairyData";
import { useQuery } from "@tanstack/react-query";
import { festivalBookingApi } from "@/lib/api/endpoints";
import { CalendarClock } from "lucide-react";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import LoginModal from "@/components/auth/LoginModal";
import ProfileModal from "@/components/profile/ProfileModal";
import RewardHistoryModal from "@/components/reward/RewardHistoryModal";

const NAV_LINKS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Shop", href: "/shop", icon: ShoppingBag },
  { label: "About", href: "/about", icon: Info },
  { label: "Contact Us", href: "/contact", icon: Phone },
];

function HeaderContent() {
  const router = useRouter();
  const pathname = usePathname();
  const { selectedOutlet } = useOutletStore();
  const { totalItems } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isRewardHistoryOpen, setIsRewardHistoryOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Instantly sync & refresh reward points on mount, focus, and state updates
  useEffect(() => {
    if (mounted && isAuthenticated) {
      useAuthStore.getState().refreshRewards();

      const onFocus = () => {
        useAuthStore.getState().refreshRewards();
      };
      window.addEventListener("focus", onFocus);
      return () => window.removeEventListener("focus", onFocus);
    }
  }, [mounted, isAuthenticated]);

  const cartCount = mounted ? totalItems() : 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsSearchOpen(false);
    }
  };

  const { data: marqueeData } = useActiveMarquees();
  const { data: festivalRes } = useQuery({
    queryKey: ["festival-booking-active"],
    queryFn: () => festivalBookingApi.getActive(),
    staleTime: 60 * 1000,
  });
  const isFestivalAvailable = Boolean(festivalRes?.data?.available);
  const navLinks = React.useMemo(
    () =>
      isFestivalAvailable
        ? [
            ...NAV_LINKS,
            { label: "Festival Booking", href: "/festival-booking", icon: CalendarClock },
          ]
        : NAV_LINKS,
    [isFestivalAvailable]
  );

  const marqueeItems = React.useMemo(() => {
    if (marqueeData && Array.isArray(marqueeData) && marqueeData.length > 0) {
      const parsed = marqueeData
        .map((item: any) => {
          const text =
            item.text ||
            item.title ||
            item.message ||
            item.content ||
            (typeof item === "string" ? item : "");
          return {
            text: typeof text === "string" ? text.trim() : "",
            link: item.link || item.url || null,
          };
        })
        .filter((item) => item.text.length > 0);

      if (parsed.length > 0) {
        return parsed;
      }
    }

    return [
      { text: "Pure Farm-Fresh Dairy & A2 Bilona Ghee", link: null },
      { text: "Instant Counter Pickup Across Bihar", link: null },
      { text: "100% Raw & Unadulterated", link: null },
      { text: "Traditional Wooden Bilona Churn", link: null },
    ];
  }, [marqueeData]);

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
    router.push("/");
  };

  return (
    <>
      {/* Top Editorial Ribbon - Infinite Marquee */}
      <div className="bg-[#29231F] text-[#F6EBD9] text-xs sm:text-[13px] py-2 border-b border-[#3d342e] overflow-hidden select-none">
        <div className="animate-marquee flex items-center">
          {[1, 2, 3, 4].map((setIndex) => (
            <div key={setIndex} className="flex items-center gap-6 shrink-0 pr-6">
              {marqueeItems.map((item, idx) => (
                <React.Fragment key={`${setIndex}-${idx}`}>
                  {item.link ? (
                    <a
                      href={item.link}
                      className="font-medium hover:text-[#FFF4B8] hover:underline transition-colors shrink-0"
                    >
                      {item.text}
                    </a>
                  ) : (
                    <span
                      className={
                        idx === 0
                          ? "font-semibold text-[#FFF4B8] shrink-0"
                          : "font-medium text-[#F6EBD9] shrink-0"
                      }
                    >
                      {item.text}
                    </span>
                  )}
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFF4B8] shrink-0" />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Luxury Boutique Header */}
      <header className="sticky top-0 z-40 bg-[#FFFCF5]/95 backdrop-blur-md border-b border-[#E8DCC8]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-6">
            
            {/* 1. Left Side: Official Brand Logo */}
            <div className="flex items-center justify-start shrink-0">
              <Link
                href="/"
                className="flex items-center group shrink-0 transition-opacity hover:opacity-95"
                aria-label="The Quick Point Home"
              >
                <div className="relative h-8 sm:h-9.5 md:h-11 lg:h-11.5 w-auto aspect-[1024/177] shrink-0">
                  <Image
                    src="/images/logo.png"
                    alt="The Quick Point - Lead Easy Life"
                    fill
                    priority
                    sizes="(max-width: 640px) 190px, (max-width: 1024px) 240px, 280px"
                    className="object-contain object-left"
                  />
                </div>
              </Link>
            </div>

            {/* 2. Middle (Desktop only): Navigation Links */}
            <nav className="hidden lg:flex items-center gap-9 text-xs font-semibold uppercase tracking-[0.16em]">
              {navLinks.map((link) => {
                const isActive =
                  pathname
                    ? link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href)
                    : false;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`py-1.5 relative transition-all duration-200 ${
                      isActive
                        ? "text-[#990000] font-bold"
                        : "text-black hover:text-[#990000]"
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#990000] rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* 3. Right Side: Outlet Selector, Search (Before Bag), Bag, & Account */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Outlet Selector Pill (Desktop) */}
              <div className="hidden md:flex items-center">
                <button
                  type="button"
                  onClick={() => setIsOutletModalOpen(true)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs transition-all shadow-2xs ${
                    selectedOutlet
                      ? "bg-[#FFFCF5] border-[#E8DCC8] text-black hover:border-[#990000] cursor-pointer"
                      : "bg-[#FFF4B8] border-[#E8DCC8] text-[#990000] hover:bg-[#ffe980] cursor-pointer"
                  }`}
                  title="Select Store"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                  <span className="font-medium text-[13px] truncate max-w-[130px]">
                    {selectedOutlet ? selectedOutlet.name : "Select Bihar Store"}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#1A1A1A]" />
                </button>
              </div>

              {/* SEARCH ICON BUTTON - Positioned directly BEFORE the Bag icon */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={`relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border transition-all shadow-2xs shrink-0 cursor-pointer ${
                  isSearchOpen
                    ? "border-[#990000] bg-[#FFF4B8] text-[#990000]"
                    : "border-[#E8DCC8] bg-[#FFFCF5] text-black hover:border-[#990000] hover:text-[#990000]"
                }`}
                aria-label="Toggle search bar"
                title="Search dairy products"
              >
                {isSearchOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>

              {/* BASKET (CART) ICON BUTTON */}
              <Link
                href="/cart"
                className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-black hover:border-[#990000] hover:text-[#990000] transition-all shadow-2xs shrink-0"
                aria-label="View Shopping Basket"
              >
                <ShoppingBasket className="w-4.5 h-4.5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full bg-[#990000] text-white text-[11px] sm:text-[12px] font-bold flex items-center justify-center shadow-xs">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>

              {/* User Account / Sign In - Desktop only (Mobile goes to BottomNav) */}
              <div className="hidden md:flex items-center">
                {mounted && isAuthenticated && user ? (
                  <div className="relative">
                    <button
                      onClick={() => {
                        const next = !isUserDropdownOpen;
                        setIsUserDropdownOpen(next);
                        if (next) useAuthStore.getState().refreshRewards();
                      }}
                      className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-black hover:border-[#990000] transition-all cursor-pointer shadow-2xs shrink-0"
                      aria-label="User Account Menu"
                      title={user.name || user.phone}
                    >
                      <div className="w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center text-xs font-bold">
                        {user.name ? user.name[0].toUpperCase() : "U"}
                      </div>
                    </button>

                    {/* Dropdown Menu */}
                    {isUserDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] shadow-lg py-2 z-50 text-xs">
                        <div className="px-4 py-2 border-b border-[#E8DCC8]">
                          <p className="font-semibold text-black truncate">
                            {user.name || "Customer"}
                          </p>
                          <p className="text-[13px] text-[#1A1A1A] font-mono truncate">
                            {user.phone}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setIsUserDropdownOpen(false);
                              setIsRewardHistoryOpen(true);
                            }}
                            className="w-full mt-2 flex items-center justify-between text-[11px] bg-[#FFF4B8]/60 hover:bg-[#FFF4B8] px-2.5 py-1.5 rounded-lg border border-[#E8DCC8] transition-colors cursor-pointer group text-left"
                            title="Open Reward Wallet & History"
                          >
                            <span className="flex items-center gap-1 font-semibold text-amber-800">
                              <Coins className="w-3 h-3 text-amber-600" />
                              <span>Reward Wallet</span>
                            </span>
                            <span className="font-bold text-[#990000] group-hover:underline">
                              {user.rewardPoints || 0} pts &rarr;
                            </span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsUserDropdownOpen(false);
                            setIsRewardHistoryOpen(true);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-black hover:bg-[#FFF4B8]/40 transition-colors cursor-pointer text-left"
                        >
                          <Coins className="w-3.5 h-3.5 text-amber-600" />
                          <span>Reward Wallet &amp; History</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsUserDropdownOpen(false);
                            setIsProfileModalOpen(true);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-black hover:bg-[#FFF4B8]/40 transition-colors cursor-pointer text-left"
                        >
                          <User className="w-3.5 h-3.5 text-[#990000]" />
                          <span>My Profile</span>
                        </button>

                        <Link
                          href="/orders"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-black hover:bg-[#FFF4B8]/40 transition-colors"
                        >
                          <PackageCheck className="w-3.5 h-3.5 text-[#990000]" />
                          <span>My Orders</span>
                        </Link>

                        <Link
                          href="/addresses"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-black hover:bg-[#FFF4B8]/40 transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                          <span>Saved Addresses</span>
                        </Link>

                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsLoginModalOpen(true)}
                    className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-black hover:border-[#990000] hover:text-[#990000] transition-all shadow-2xs shrink-0 cursor-pointer"
                    aria-label="Sign In"
                    title="Sign In"
                  >
                    <User className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Expandable Search Input Bar (Drops down when search icon clicked) */}
          {isSearchOpen && (
            <div className="py-2.5 pb-3 border-t border-[#E8DCC8] animate-in fade-in slide-in-from-top-1 duration-200">
              <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#1A1A1A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search pure milk, bilona ghee, curd, paneer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-10 pr-9 rounded-full border border-[#E8DCC8] bg-[#FAF5ED] text-xs text-black placeholder:text-[#1A1A1A]/70 focus:outline-none focus:bg-[#FFFCF5] focus:border-[#990000] shadow-2xs transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1A1A1A] hover:text-black p-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="rounded-full px-4 text-xs font-semibold h-10 shadow-2xs shrink-0"
                >
                  Search
                </Button>
              </form>
            </div>
          )}

          {/* Mobile Outlet Selector Sub-Bar: Only visible on Home screen */}
          {pathname === "/" && (
            <div className="md:hidden pb-2.5">
              <button
                type="button"
                onClick={() => setIsOutletModalOpen(true)}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-full border border-[#E8DCC8] text-[13px] font-medium bg-[#FFFCF5] cursor-pointer hover:border-[#990000]"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin className="w-3 h-3 text-[#990000] shrink-0" />
                  <span className="text-[#1A1A1A] shrink-0">Store:</span>
                  <span className="font-semibold text-black truncate max-w-[190px]">
                    {selectedOutlet ? `${selectedOutlet.name} (${selectedOutlet.address?.city || "Bihar"})` : "Select Bihar Store"}
                  </span>
                </div>
                <Badge variant="accent" className="text-[11px] px-2 py-0.5 shrink-0 ml-1">
                  {selectedOutlet ? "Change" : "Select"}
                </Badge>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Outlet Selection Modal */}
      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />

      {/* Login / Auth Popup Modal */}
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

export default function Header() {
  return (
    <React.Suspense fallback={null}>
      <HeaderContent />
    </React.Suspense>
  );
}
