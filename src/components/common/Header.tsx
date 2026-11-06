"use client";

import React, { useState } from "react";
import Link from "next/link";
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
} from "lucide-react";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { useOutletStore } from "@/store/useOutletStore";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import LoginModal from "@/components/auth/LoginModal";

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
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = totalItems();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsSearchOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
    router.push("/");
  };

  return (
    <>
      {/* Top Editorial Ribbon - Infinite Marquee */}
      <div className="bg-[#29231F] text-[#F5EBD8] text-[11.5px] sm:text-[12.5px] tracking-[0.16em] sm:tracking-[0.2em] uppercase py-1.5 sm:py-2 border-b border-[#3d342e] overflow-hidden select-none">
        <div className="animate-marquee flex items-center">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-6 shrink-0 pr-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFF4B8]" />
              <span className="font-semibold text-[#FFF4B8]">
                Pure Farm-Fresh Dairy & A2 Bilona Ghee
              </span>
              <span className="text-[#FFF4B8]/60 font-serif">•</span>
              <span className="font-medium">
                Instant Counter Pickup Across Bihar
              </span>
              <span className="text-[#FFF4B8]/60 font-serif">•</span>
              <span className="text-[#A89E92]">
                100% Raw & Unadulterated
              </span>
              <span className="text-[#FFF4B8]/60 font-serif">•</span>
              <span className="text-[#A89E92]">
                Traditional Wooden Bilona Churn
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Luxury Boutique Header */}
      <header className="sticky top-0 z-40 bg-[#FFFCF5]/95 backdrop-blur-md border-b border-[#E8DCC8]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-6">
            
            {/* 1. Left Side: Brand Logo & Name */}
            <div className="flex items-center justify-start shrink-0">
              <Link href="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-[#C5A88B] bg-[#FAF5ED] p-1 flex items-center justify-center shadow-2xs group-hover:border-[#990000] transition-colors shrink-0">
                  <svg
                    viewBox="0 0 100 100"
                    className="w-5.5 h-5.5 sm:w-7 sm:h-7 text-[#29231F]"
                    fill="currentColor"
                  >
                    <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
                    <path d="M50 20 C42 30 35 42 42 56 C45 62 50 66 50 78 C50 66 55 62 58 56 C65 42 58 30 50 20 Z" fill="#990000" opacity="0.95" />
                    <circle cx="50" cy="36" r="3" fill="#FFF4B8" />
                    <path d="M38 45 C32 48 30 55 35 60 C38 60 41 57 40 52 Z" fill="#29231F" />
                    <path d="M62 45 C68 48 70 55 65 60 C62 60 59 57 60 52 Z" fill="#29231F" />
                  </svg>
                </div>
                <div className="flex flex-col text-left">
                  <span className="font-serif font-bold text-lg sm:text-2xl tracking-[0.06em] sm:tracking-[0.08em] text-[#29231F] group-hover:text-[#990000] leading-none transition-colors">
                    QUICKPOINT
                  </span>
                  <span className="text-[9.5px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.25em] text-[#6F665C] mt-0.5 sm:mt-1 font-semibold">
                    Artisanal Dairy • Bihar
                  </span>
                </div>
              </Link>
            </div>

            {/* 2. Middle (Desktop only): Navigation Links */}
            <nav className="hidden lg:flex items-center gap-9 text-xs font-semibold uppercase tracking-[0.16em]">
              {NAV_LINKS.map((link) => {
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
                        : "text-[#29231F] hover:text-[#990000]"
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
                  onClick={() => setIsOutletModalOpen(true)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-2xs ${
                    selectedOutlet
                      ? "bg-[#FFFCF5] border-[#E8DCC8] text-[#29231F] hover:border-[#990000]"
                      : "bg-[#FFF4B8] border-[#E8DCC8] text-[#990000] hover:bg-[#ffe980]"
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                  <span className="font-medium text-[13px] truncate max-w-[130px]">
                    {selectedOutlet ? selectedOutlet.name : "Select Bihar Outlet"}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#6F665C]" />
                </button>
              </div>

              {/* SEARCH ICON BUTTON - Positioned directly BEFORE the Bag icon */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={`relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border transition-all shadow-2xs shrink-0 cursor-pointer ${
                  isSearchOpen
                    ? "border-[#990000] bg-[#FFF4B8] text-[#990000]"
                    : "border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:border-[#990000] hover:text-[#990000]"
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
                className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:border-[#990000] hover:text-[#990000] transition-all shadow-2xs shrink-0"
                aria-label="View Shopping Basket"
              >
                <ShoppingBasket className="w-4.5 h-4.5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full bg-[#990000] text-white text-[11px] sm:text-[12px] font-bold flex items-center justify-center shadow-xs">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>

              {/* User Account / Sign In - Icon Only on Desktop & Mobile */}
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:border-[#990000] transition-all cursor-pointer shadow-2xs shrink-0"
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
                        <p className="font-semibold text-[#29231F] truncate">
                          {user.name || "Customer"}
                        </p>
                        <p className="text-[13px] text-[#6F665C] font-mono truncate">
                          {user.phone}
                        </p>
                      </div>

                      <Link
                        href="/orders"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-[#29231F] hover:bg-[#FFF4B8]/40 transition-colors"
                      >
                        <PackageCheck className="w-3.5 h-3.5 text-[#990000]" />
                        <span>My Pickup Orders</span>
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
                  className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:border-[#990000] hover:text-[#990000] transition-all shadow-2xs shrink-0 cursor-pointer"
                  aria-label="Sign In"
                  title="Sign In"
                >
                  <User className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Expandable Search Input Bar (Drops down when search icon clicked) */}
          {isSearchOpen && (
            <div className="py-2.5 pb-3 border-t border-[#E8DCC8] animate-in fade-in slide-in-from-top-1 duration-200">
              <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#6F665C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search pure milk, bilona ghee, curd, paneer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-10 pr-9 rounded-full border border-[#E8DCC8] bg-[#FAF5ED] text-xs text-[#29231F] placeholder:text-[#6F665C]/70 focus:outline-none focus:bg-[#FFFCF5] focus:border-[#990000] shadow-2xs transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F665C] hover:text-[#29231F] p-1 cursor-pointer"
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

          {/* Mobile Outlet Selector Sub-Bar */}
          <div className="md:hidden pb-2.5">
            <button
              onClick={() => setIsOutletModalOpen(true)}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[13px] font-medium"
            >
              <div className="flex items-center gap-1.5 truncate">
                <MapPin className="w-3 h-3 text-[#990000] shrink-0" />
                <span className="text-[#6F665C] shrink-0">Outlet:</span>
                <span className="font-semibold text-[#29231F] truncate max-w-[190px]">
                  {selectedOutlet ? `${selectedOutlet.name} (${selectedOutlet.address?.city || "Bihar"})` : "Select Bihar Outlet"}
                </span>
              </div>
              <Badge variant="accent" className="text-[11px] px-2 py-0.5 shrink-0 ml-1">
                {selectedOutlet ? "Change" : "Select"}
              </Badge>
            </button>
          </div>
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
