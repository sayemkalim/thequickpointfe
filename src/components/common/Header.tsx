"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  MapPin,
  User,
  Search,
  Menu,
  X,
  Lock,
  ChevronDown,
  LogOut,
  PackageCheck,
  Milk,
  Sparkles,
} from "lucide-react";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { useOutletStore } from "@/store/useOutletStore";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";

export default function Header() {
  const router = useRouter();
  const { selectedOutlet, isQrLocked } = useOutletStore();
  const { totalItems } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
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
      <div className="bg-[#29231F] text-[#F5EBD8] text-[11px] tracking-[0.18em] uppercase py-2 px-4 border-b border-[#3d342e]">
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
              <div className="w-10 h-10 rounded-xl bg-[#990000] flex items-center justify-center text-[#FFF4B8] shadow-sm group-hover:bg-[#800000] transition-colors">
                <Milk className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif font-bold text-2xl tracking-[0.04em] text-[#990000] leading-none">
                  QuickPoint
                </span>
                <span className="text-[9px] uppercase tracking-[0.25em] text-[#6F665C] mt-1 font-semibold">
                  Artisanal Dairy • Bihar
                </span>
              </div>
            </Link>

            {/* Middle: Luxury Navigation Links */}
            <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.15em] text-[#29231F]">
              <Link
                href="/"
                className="hover:text-[#990000] transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#990000] hover:after:w-full after:transition-all"
              >
                Home
              </Link>
              <Link
                href="/shop"
                className="hover:text-[#990000] transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#990000] hover:after:w-full after:transition-all"
              >
                Collection
              </Link>
              <Link
                href="/about"
                className="hover:text-[#990000] transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#990000] hover:after:w-full after:transition-all"
              >
                Heritage
              </Link>
              <Link
                href="/contact"
                className="hover:text-[#990000] transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#990000] hover:after:w-full after:transition-all"
              >
                Outlets
              </Link>
            </nav>

            {/* Right: Outlet Selector Pill, Search, Cart & Account */}
            <div className="flex items-center gap-3">
              {/* Outlet Selector Pill */}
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
                  <span className="absolute -top-1 -right-1 bg-[#990000] text-[#FFF4B8] text-[10px] font-bold h-4.5 min-w-4.5 px-1 rounded-full flex items-center justify-center border-2 border-[#FFFCF5] shadow-xs">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Auth / Profile */}
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center gap-2 h-10 px-3 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-xs font-medium hover:border-[#990000] cursor-pointer shadow-2xs"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] flex items-center justify-center text-[10px] font-bold">
                      {user.name ? user.name[0].toUpperCase() : <User className="w-3 h-3" />}
                    </div>
                    <span className="hidden sm:inline-block max-w-[80px] truncate text-[#29231F]">
                      {user.name || user.phone}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#6F665C]" />
                  </button>

                  {isUserDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] shadow-lg py-1.5 z-50 text-xs">
                      <div className="px-4 py-2.5 border-b border-[#E8DCC8]/60">
                        <p className="font-serif font-bold text-[#29231F] truncate">
                          {user.name || "Customer"}
                        </p>
                        <p className="text-[#6F665C] text-[11px] truncate">
                          +91 {user.phone}
                        </p>
                      </div>
                      <Link
                        href="/orders"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-[#29231F] hover:bg-[#FFF4B8]/40 hover:text-[#990000] transition-colors"
                      >
                        <PackageCheck className="w-4 h-4 text-[#990000]" />
                        <span>My Orders</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-red-700 hover:bg-red-50 text-left cursor-pointer transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login">
                  <Button variant="primary" size="sm" className="shadow-xs font-bold">
                    Login
                  </Button>
                </Link>
              )}

              {/* Mobile menu trigger */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-full border border-[#E8DCC8] text-[#29231F]"
                aria-label="Toggle menu"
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
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-full border border-[#E8DCC8] bg-[#F5EBD8]/40 text-xs text-[#29231F]"
              />
              <Search className="w-4 h-4 text-[#6F665C] absolute left-3 top-3 pointer-events-none" />
            </form>

            <nav className="flex flex-col gap-1 pt-1 text-sm font-serif font-bold text-[#29231F]">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-[#FFF4B8]/40"
              >
                Home
              </Link>
              <Link
                href="/shop"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-[#FFF4B8]/40"
              >
                Dairy Collection
              </Link>
              <Link
                href="/orders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-[#FFF4B8]/40"
              >
                My Orders
              </Link>
              <Link
                href="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-[#FFF4B8]/40"
              >
                About QuickPoint
              </Link>
              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-[#FFF4B8]/40"
              >
                Outlets & Contact
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Outlet Selection Modal */}
      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />
    </>
  );
}
