"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  ShoppingBag,
  MapPin,
  User,
  Search,
  Menu,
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

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { selectedOutlet } = useOutletStore();
  const { totalItems } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = totalItems();

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileDrawerOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsMobileDrawerOpen(false);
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
      <div className="bg-[#29231F] text-[#F5EBD8] text-[9.5px] sm:text-[10.5px] tracking-[0.16em] sm:tracking-[0.2em] uppercase py-1.5 sm:py-2 border-b border-[#3d342e] overflow-hidden select-none">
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
            
            {/* 1. Left Side: Three-line Hamburger Button (on mobile) / Brand Logo (on desktop) */}
            <div className="flex lg:hidden items-center shrink-0">
              <button
                onClick={() => setIsMobileDrawerOpen(true)}
                className="p-2 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:text-[#990000] hover:border-[#990000] transition-all cursor-pointer shadow-2xs"
                aria-label="Open menu drawer"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            {/* 2. Middle (Bich Me): Logo & Name on Mobile | Left Aligned on Desktop */}
            <div className="flex items-center justify-center lg:justify-start flex-1 lg:flex-initial">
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
                  <span className="text-[7.5px] sm:text-[9px] uppercase tracking-[0.18em] sm:tracking-[0.25em] text-[#6F665C] mt-0.5 sm:mt-1 font-semibold">
                    Artisanal Dairy • Bihar
                  </span>
                </div>
              </Link>
            </div>

            {/* 3. Middle (Desktop only): Navigation Links */}
            <nav className="hidden lg:flex items-center gap-9 text-xs font-semibold uppercase tracking-[0.16em]">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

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

            {/* 4. Right Side: Outlet Selector (desktop), Search, Cart & Account */}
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
                  <span className="font-medium text-[11px] truncate max-w-[130px]">
                    {selectedOutlet ? selectedOutlet.name : "Select Bihar Outlet"}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#6F665C]" />
                </button>
              </div>

              {/* Search Bar (Desktop) */}
              <form
                onSubmit={handleSearchSubmit}
                className="hidden xl:flex items-center relative w-48"
              >
                <input
                  type="text"
                  placeholder="Search dairy..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8.5 pl-8 pr-3 rounded-full border border-[#E8DCC8] bg-[#F5EBD8]/40 text-xs text-[#29231F] placeholder:text-[#6F665C]/70 focus:outline-none focus:bg-[#FFFCF5] focus:border-[#990000] transition-all"
                />
                <Search className="w-3.5 h-3.5 text-[#6F665C] absolute left-2.5 pointer-events-none" />
              </form>

              {/* Cart Button */}
              <Link
                href="/cart"
                className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:border-[#990000] hover:text-[#990000] transition-all shadow-2xs shrink-0"
                aria-label="View Shopping Cart"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full bg-[#990000] text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>

              {/* User Account / Sign In */}
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-xs font-medium text-[#29231F] hover:border-[#990000] transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center text-[11px] font-bold">
                      {user.name ? user.name[0].toUpperCase() : "U"}
                    </div>
                    <span className="hidden sm:inline-block max-w-[80px] truncate text-xs">
                      {user.name || user.phone}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#6F665C]" />
                  </button>

                  {/* Dropdown Menu */}
                  {isUserDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] shadow-lg py-2 z-50 text-xs">
                      <div className="px-4 py-2 border-b border-[#E8DCC8]">
                        <p className="font-semibold text-[#29231F] truncate">
                          {user.name || "Customer"}
                        </p>
                        <p className="text-[11px] text-[#6F665C] font-mono truncate">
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
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold rounded-full px-2.5 sm:px-4 h-8 sm:h-9 shadow-2xs cursor-pointer shrink-0"
                >
                  <User className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Outlet Selector Sub-Bar */}
          <div className="md:hidden pb-2.5">
            <button
              onClick={() => setIsOutletModalOpen(true)}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[11px] font-medium"
            >
              <div className="flex items-center gap-1.5 truncate">
                <MapPin className="w-3 h-3 text-[#990000] shrink-0" />
                <span className="text-[#6F665C] shrink-0">Outlet:</span>
                <span className="font-semibold text-[#29231F] truncate max-w-[190px]">
                  {selectedOutlet ? `${selectedOutlet.name} (${selectedOutlet.address?.city || "Bihar"})` : "Select Bihar Outlet"}
                </span>
              </div>
              <Badge variant="accent" className="text-[9px] px-2 py-0.5 shrink-0 ml-1">
                {selectedOutlet ? "Change" : "Select"}
              </Badge>
            </button>
          </div>
        </div>
      </header>

      {/* 5. Mobile Navigation Slide-Over Drawer ("drawer ke jaisa khulega") */}
      {isMobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop Overlay */}
          <div
            onClick={() => setIsMobileDrawerOpen(false)}
            className="fixed inset-0 bg-[#29231F]/60 backdrop-blur-xs transition-opacity duration-300"
            aria-hidden="true"
          />

          {/* Slide-over Drawer Panel */}
          <aside
            className="fixed inset-y-0 left-0 w-[84vw] max-w-xs sm:max-w-sm bg-[#FFFCF5] shadow-2xl z-50 flex flex-col justify-between border-r border-[#E8DCC8] transform transition-transform duration-300 ease-out"
          >
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-[#E8DCC8] flex items-center justify-between bg-[#FAF5ED]">
              <Link
                href="/"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-full border border-[#C5A88B] bg-[#FFFCF5] p-1 flex items-center justify-center shadow-2xs">
                  <svg viewBox="0 0 100 100" className="w-5.5 h-5.5 text-[#29231F]" fill="currentColor">
                    <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
                    <path d="M50 20 C42 30 35 42 42 56 C45 62 50 66 50 78 C50 66 55 62 58 56 C65 42 58 30 50 20 Z" fill="#990000" opacity="0.95" />
                    <circle cx="50" cy="36" r="3" fill="#FFF4B8" />
                    <path d="M38 45 C32 48 30 55 35 60 C38 60 41 57 40 52 Z" fill="#29231F" />
                    <path d="M62 45 C68 48 70 55 65 60 C62 60 59 57 60 52 Z" fill="#29231F" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif font-bold text-lg tracking-[0.06em] text-[#29231F]">
                    QUICKPOINT
                  </span>
                  <span className="text-[7.5px] uppercase tracking-[0.2em] text-[#6F665C] font-semibold">
                    Artisanal Dairy • Bihar
                  </span>
                </div>
              </Link>

              {/* Close Button */}
              <button
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1.5 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:text-[#990000] hover:border-[#990000] transition-colors cursor-pointer shadow-2xs"
                aria-label="Close menu drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Search pure dairy..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-full border border-[#E8DCC8] bg-[#FAF5ED] text-xs text-[#29231F] placeholder:text-[#6F665C]/70 focus:outline-none focus:bg-[#FFFCF5] focus:border-[#990000] transition-all"
                />
                <Search className="w-4 h-4 text-[#6F665C] absolute left-3 top-3 pointer-events-none" />
              </form>

              {/* Selected Outlet Quick Card */}
              <div className="p-3.5 rounded-2xl border border-[#E8DCC8] bg-[#FAF5ED] space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-[#6F665C] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                    Pickup Outlet
                  </span>
                  <button
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      setIsOutletModalOpen(true);
                    }}
                    className="text-[10px] font-semibold text-[#990000] hover:underline uppercase tracking-wider cursor-pointer"
                  >
                    {selectedOutlet ? "Change" : "Select"}
                  </button>
                </div>
                <p className="font-serif font-medium text-xs text-[#29231F] truncate">
                  {selectedOutlet ? selectedOutlet.name : "Select your local Bihar outlet"}
                </p>
                {selectedOutlet && (
                  <p className="text-[10px] text-[#6F665C] truncate">
                    {selectedOutlet.address?.street}, {selectedOutlet.address?.city}
                  </p>
                )}
              </div>

              {/* Main Navigation Links with Icons */}
              <nav className="space-y-1">
                <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-[#6F665C] px-3 block mb-2">
                  Navigation
                </span>
                {NAV_LINKS.map((link) => {
                  const Icon = link.icon;
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold tracking-wide transition-colors ${
                        isActive
                          ? "bg-[#FFF4B8] text-[#990000] shadow-2xs"
                          : "text-[#29231F] hover:bg-[#FAF5ED]"
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#990000]" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}

                <Link
                  href="/orders"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold tracking-wide text-[#29231F] hover:bg-[#FAF5ED] transition-colors"
                >
                  <PackageCheck className="w-4 h-4 text-[#990000]" />
                  <span>My Pickup Orders</span>
                </Link>
              </nav>
            </div>

            {/* Drawer Footer: User Profile / Sign In */}
            <div className="p-4 sm:p-5 border-t border-[#E8DCC8] bg-[#FAF5ED] space-y-3">
              {isAuthenticated && user ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] text-[#990000] border border-[#E8DCC8] flex items-center justify-center text-xs font-bold shrink-0">
                      {user.name ? user.name[0].toUpperCase() : "U"}
                    </div>
                    <div className="truncate">
                      <p className="font-serif font-medium text-xs text-[#29231F] truncate">
                        {user.name || "Customer"}
                      </p>
                      <p className="text-[10px] text-[#6F665C] font-mono truncate">
                        {user.phone}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      handleLogout();
                      setIsMobileDrawerOpen(false);
                    }}
                    className="w-full gap-2 text-xs font-semibold rounded-full h-9 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-800"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </Button>
                </div>
              ) : (
                <Button
                  variant="primary"
                  size="default"
                  onClick={() => {
                    setIsMobileDrawerOpen(false);
                    setIsLoginModalOpen(true);
                  }}
                  className="w-full gap-2 text-xs font-semibold rounded-full h-10 shadow-2xs"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In with Mobile</span>
                </Button>
              )}

              <div className="pt-1 text-[10px] text-[#6F665C] text-center tracking-wider uppercase">
                Fresh from Bihar • 100% Pure
              </div>
            </div>
          </aside>
        </div>
      )}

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
