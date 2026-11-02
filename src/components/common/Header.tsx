"use client";

import React, { useState } from "react";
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
  Milk,
} from "lucide-react";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { useOutletStore } from "@/store/useOutletStore";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import LoginModal from "@/components/auth/LoginModal";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { selectedOutlet } = useOutletStore();
  const { totalItems } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = totalItems();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsMobileMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
    router.push("/");
  };

  return (
    <>
      {/* Top Editorial Ribbon */}
      <div className="bg-[#29231F] text-[#F5EBD8] text-[10.5px] tracking-[0.18em] uppercase py-2 px-4 border-b border-[#3d342e]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFF4B8]" />
            <span className="font-medium">
              Pure Farm-Fresh Dairy & A2 Bilona Ghee • Instant Counter Pickup Across Bihar
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-[#A89E92] text-[10px]">
            <span>100% Raw & Unadulterated</span>
            <span>•</span>
            <span>Chilled Counter Reservation</span>
          </div>
        </div>
      </div>

      {/* Main Luxury Boutique Header */}
      <header className="sticky top-0 z-40 bg-[#FFFCF5]/95 backdrop-blur-md border-b border-[#E8DCC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-6">
            {/* Left: Brand Monogram & Title */}
            <Link href="/" className="flex items-center gap-3.5 shrink-0 group">
              <div className="w-10 h-10 rounded-full border border-[#C5A88B] bg-[#FAF5ED] p-1 flex items-center justify-center shadow-2xs group-hover:border-[#990000] transition-colors">
                <svg
                  viewBox="0 0 100 100"
                  className="w-7 h-7 text-[#29231F]"
                  fill="currentColor"
                >
                  <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
                  <path d="M50 20 C42 30 35 42 42 56 C45 62 50 66 50 78 C50 66 55 62 58 56 C65 42 58 30 50 20 Z" fill="#990000" opacity="0.95" />
                  <circle cx="50" cy="36" r="3" fill="#FFF4B8" />
                  <path d="M38 45 C32 48 30 55 35 60 C38 60 41 57 40 52 Z" fill="#29231F" />
                  <path d="M62 45 C68 48 70 55 65 60 C62 60 59 57 60 52 Z" fill="#29231F" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-serif font-bold text-2xl tracking-[0.08em] text-[#29231F] group-hover:text-[#990000] leading-none transition-colors">
                  QUICKPOINT
                </span>
                <span className="text-[9px] uppercase tracking-[0.25em] text-[#6F665C] mt-1 font-semibold">
                  Artisanal Dairy • Bihar
                </span>
              </div>
            </Link>

            {/* Middle: Luxury Navigation Links */}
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

            {/* Right: Outlet Selector Pill, Search, Cart & Account */}
            <div className="flex items-center gap-3">
              {/* Outlet Selector Pill */}
              <div className="hidden md:flex items-center">
                <button
                  onClick={() => setIsOutletModalOpen(true)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs transition-all cursor-pointer shadow-2xs ${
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

              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="hidden xl:flex items-center relative w-52"
              >
                <input
                  type="text"
                  placeholder="Search pure dairy..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-8.5 pr-3 rounded-full border border-[#E8DCC8] bg-[#F5EBD8]/40 text-xs text-[#29231F] placeholder:text-[#6F665C]/70 focus:outline-none focus:bg-[#FFFCF5] focus:border-[#990000] transition-all"
                />
                <Search className="w-3.5 h-3.5 text-[#6F665C] absolute left-3 pointer-events-none" />
              </form>

              {/* Cart Button */}
              <Link
                href="/cart"
                className="relative flex items-center justify-center w-10 h-10 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:border-[#990000] hover:text-[#990000] transition-all shadow-2xs"
                aria-label="View Shopping Cart"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#990000] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>

              {/* User Account / Login */}
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-xs font-medium text-[#29231F] hover:border-[#990000] transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center text-[11px] font-bold">
                      {user.name ? user.name[0].toUpperCase() : "U"}
                    </div>
                    <span className="hidden sm:inline-block max-w-[90px] truncate text-xs">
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
                  className="gap-1.5 text-xs font-semibold rounded-full px-4 h-9 shadow-2xs cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Button>
              )}

              {/* Mobile Menu Toggle Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:text-[#990000] transition-colors"
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Outlet Selector Bar */}
          <div className="md:hidden pb-3">
            <button
              onClick={() => setIsOutletModalOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-xs font-medium"
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                <span className="text-[#6F665C]">Outlet:</span>
                <span className="font-semibold text-[#29231F] truncate max-w-[170px]">
                  {selectedOutlet ? selectedOutlet.name : "Select Bihar Outlet"}
                </span>
              </div>
              <Badge variant="accent" className="text-[9px]">
                {selectedOutlet ? "Change" : "Select"}
              </Badge>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E8DCC8] bg-[#FFFCF5] px-4 pt-3 pb-6 space-y-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search pure dairy..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-full border border-[#E8DCC8] bg-[#F5EBD8]/40 text-xs text-[#29231F]"
              />
              <Search className="w-4 h-4 text-[#6F665C] absolute left-3 top-3 pointer-events-none" />
            </form>

            <nav className="flex flex-col gap-1 pt-1 text-sm font-serif font-bold text-[#29231F]">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`py-2.5 px-3 rounded-xl transition-colors ${
                    (link.href === "/" && pathname === "/") ||
                    (link.href !== "/" && pathname.startsWith(link.href))
                      ? "bg-[#FFF4B8] text-[#990000]"
                      : "hover:bg-[#FFF4B8]/40 text-[#29231F]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/orders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-[#FFF4B8]/40 text-[#29231F]"
              >
                My Pickup Orders
              </Link>
              {!isAuthenticated && (
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsLoginModalOpen(true);
                    }}
                    className="w-full gap-2 text-xs font-semibold rounded-full h-10 shadow-2xs"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Sign In with Mobile</span>
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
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
