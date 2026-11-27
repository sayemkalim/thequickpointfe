"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useProducts } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
import { resolveProductAvailability } from "@/store/useCartStore";
import { Button } from "@/ui/button";
import { Product } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterX, X, Check, Leaf, Package, Zap } from "lucide-react";

// Categorized Filter Chips
const DAIRY_CATEGORIES = [
  { id: "all", label: "All Dairy" },
  { id: "milk", label: "Fresh Milk" },
  { id: "ghee", label: "A2 Desi Ghee" },
  { id: "curd", label: "Curd (Dahi)" },
  { id: "paneer", label: "Malai Paneer" },
  { id: "sweets", label: "Mithai & Sweets" },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const { selectedOutlet, isQrLocked, outletInventoryMap } = useOutletStore();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "best_seller">("featured");
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [onlyAvailableStock, setOnlyAvailableStock] = useState<boolean>(true);

  // Sync category & search from URL
  React.useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setSelectedCategory(cat);
  }, [searchParams]);

  React.useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  // TanStack Query products call - strictly real backend data
  const { data: apiData, isLoading } = useProducts({
    search: searchQuery || undefined,
    category: selectedCategory !== "all" ? selectedCategory : undefined,
    outletId: selectedOutlet?._id || undefined,
  });

  // Extract products from API - strictly real products only, no mock/dummy data
  const rawProducts: Product[] = useMemo(() => {
    if (apiData?.data && Array.isArray(apiData.data)) {
      return apiData.data;
    }
    return [];
  }, [apiData]);

  // Client-side filtering & sorting
  const filteredProducts = useMemo(() => {
    return rawProducts
      .filter((p) => {
        // When an outlet is selected and in-stock filter is active, only show available stock
        if (selectedOutlet && onlyAvailableStock) {
          const availability = resolveProductAvailability(
            p,
            null,
            selectedOutlet._id,
            outletInventoryMap
          );
          if (!availability.isOrderable) {
            return false;
          }
        }

        if (selectedCategory !== "all") {
          const cat = selectedCategory.toLowerCase();
          const pCat = p.dairyCategory?.toLowerCase() || "";
          const catObjName =
            typeof p.category === "object" && p.category?.name
              ? p.category.name.toLowerCase()
              : typeof p.category === "string"
              ? p.category.toLowerCase()
              : "";
          const nameLower = p.name.toLowerCase();
          const matches =
            pCat.includes(cat) ||
            catObjName.includes(cat) ||
            nameLower.includes(cat);
          if (!matches) return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchDesc = p.small_description?.toLowerCase().includes(q);
          const matchSku = p.sku?.toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchSku) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = a.discounted_price ?? a.price;
        const priceB = b.discounted_price ?? b.price;

        if (sortBy === "price_asc") return priceA - priceB;
        if (sortBy === "price_desc") return priceB - priceA;
        if (sortBy === "best_seller") return (b.is_best_seller ? 1 : 0) - (a.is_best_seller ? 1 : 0);
        return 0;
      });
  }, [rawProducts, selectedCategory, searchQuery, sortBy, selectedOutlet, onlyAvailableStock, outletInventoryMap]);

  const clearAllFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortBy("featured");
  };

  const hasActiveFilters =
    selectedCategory !== "all" || searchQuery !== "" || sortBy !== "featured";

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow py-6 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Shop Header & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8DCC8]">
            <div>
              <nav className="text-[11px] text-[#444444] mb-1 flex items-center gap-1.5 font-medium">
                <Link href="/" className="hover:text-[#990000] transition-colors">Home</Link>
                <span>/</span>
                <span className="text-black font-semibold">Shop</span>
                {selectedCategory !== "all" && (
                  <>
                    <span>/</span>
                    <span className="text-[#990000] capitalize">
                      {DAIRY_CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory}
                    </span>
                  </>
                )}
              </nav>
              <h1 className="font-sans font-bold text-2xl sm:text-3xl text-black tracking-tight">
                {selectedCategory === "all"
                  ? "All Dairy Products"
                  : DAIRY_CATEGORIES.find((c) => c.id === selectedCategory)?.label || "Dairy Collection"}
              </h1>
              <p className="text-xs text-[#1A1A1A] mt-1">
                Showing <span className="font-bold text-black">{filteredProducts.length}</span> {filteredProducts.length === 1 ? "dairy item" : "dairy items"}
              </p>
            </div>

            {/* Right: Sort & Filter Reset */}
            <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap sm:ml-auto">
              <label htmlFor="shop-sort" className="text-xs font-semibold text-[#1A1A1A] whitespace-nowrap">
                Sort by:
              </label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort products"
                className="bg-[#fefbf3] border border-[#E8DCC8] rounded-full px-3.5 py-1.5 text-xs font-semibold text-black focus:outline-none focus:ring-1 focus:ring-[#990000] cursor-pointer shadow-2xs hover:border-[#990000]/60 transition-colors"
              >
                <option value="featured">Featured First</option>
                <option value="best_seller">Best Sellers</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-xs text-[#990000] gap-1 h-8 px-2 hover:bg-[#990000]/10"
                >
                  <FilterX className="w-3.5 h-3.5" />
                  Reset
                </Button>
              )}
            </div>
          </div>

          {/* Category Filter Chips Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {DAIRY_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer uppercase tracking-wider ${
                    isActive
                      ? "bg-[#990000] text-white shadow-xs"
                      : "bg-[#fefbf3] border border-[#E8DCC8] text-black hover:border-[#990000] hover:bg-white"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Active Outlet Stock Banner when store is selected/locked */}
          {selectedOutlet && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FFF4B8]/60 border border-[#E8DCC8] flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                <span className="font-bold text-black">
                  {isQrLocked ? "Store QR Locked:" : "Pickup Store:"} {selectedOutlet.name}
                </span>
                <span className="text-[#555555]">
                  • {onlyAvailableStock ? "Showing live available stock" : "Showing all catalog items"}
                </span>
              </div>
              <div className="flex items-center gap-3 ml-auto">
                <button
                  type="button"
                  onClick={() => setOnlyAvailableStock(!onlyAvailableStock)}
                  className="font-bold text-[#990000] hover:underline cursor-pointer text-xs"
                >
                  {onlyAvailableStock ? "Show All Items" : "Show Available Stock Only"}
                </button>
              </div>
            </div>
          )}

          {/* Active Search Indicator */}
          {searchQuery && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4B8] text-[#990000] text-xs font-medium border border-[#E8DCC8]">
                Search: &ldquo;{searchQuery}&rdquo;
                <button
                  onClick={() => setSearchQuery("")}
                  className="hover:text-black cursor-pointer text-xs font-bold leading-none ml-1"
                  title="Clear search"
                >
                  <X className="w-3 h-3 inline" />
                </button>
              </span>
            </div>
          )}

          {/* Product Grid / Empty State / Loading State */}
          <div>
            {isLoading || !apiData ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 space-y-3"
                  >
                    <Skeleton className="w-full aspect-square rounded-lg bg-[#E8DCC8]/40" />
                    <Skeleton className="h-4 w-3/4 rounded bg-[#E8DCC8]/40" />
                    <Skeleton className="h-3 w-1/2 rounded bg-[#E8DCC8]/40" />
                    <div className="flex justify-between items-center pt-2">
                      <Skeleton className="h-5 w-14 rounded bg-[#E8DCC8]/40" />
                      <Skeleton className="h-7 w-20 rounded-md bg-[#E8DCC8]/40" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto shadow-2xs my-8">
                <div className="w-14 h-14 rounded-full bg-[#990000]/10 text-[#990000] flex items-center justify-center mx-auto">
                  <FilterX className="w-6 h-6 stroke-[2]" />
                </div>
                <h3 className="font-sans font-bold text-xl text-black">
                  No products found
                </h3>
                <p className="text-xs sm:text-sm text-[#1A1A1A] leading-relaxed">
                  {selectedOutlet && onlyAvailableStock
                    ? `No products currently in stock for this filter at ${selectedOutlet.name}.`
                    : "Try adjusting your search terms or clearing selected category filters."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  {selectedOutlet && onlyAvailableStock && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setOnlyAvailableStock(false)}
                      className="border-[#990000] text-[#990000] hover:bg-[#990000] hover:text-white text-xs px-4 py-2 rounded-lg font-semibold cursor-pointer"
                    >
                      Show All Catalog Items
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={clearAllFilters}
                    className="bg-[#990000] hover:bg-[#800000] text-white text-xs px-5 py-2 rounded-lg font-semibold cursor-pointer"
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onOpenOutletModal={() => setIsOutletModalOpen(true)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Quality Trust Props */}
          <div className="mt-14 pt-8 border-t border-[#E8DCC8]">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
              <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-4 text-center space-y-1">
                <div className="w-8 h-8 rounded-full bg-[#990000]/10 text-[#990000] flex items-center justify-center mx-auto text-sm font-bold">
                  <Check className="w-4 h-4" />
                </div>
                <h4 className="font-sans font-bold text-sm text-black">100% Pure &amp; Tested</h4>
                <p className="text-[11px] text-[#1A1A1A]">Zero chemical additives or synthetic adulteration.</p>
              </div>
              <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-4 text-center space-y-1">
                <div className="w-8 h-8 rounded-full bg-[#990000]/10 text-[#990000] flex items-center justify-center mx-auto text-sm font-bold">
                  <Leaf className="w-4 h-4" />
                </div>
                <h4 className="font-sans font-bold text-sm text-black">Daily Farm Fresh</h4>
                <p className="text-[11px] text-[#1A1A1A]">Sourced directly from local indigenous farms.</p>
              </div>
              <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-4 text-center space-y-1">
                <div className="w-8 h-8 rounded-full bg-[#990000]/10 text-[#990000] flex items-center justify-center mx-auto text-sm font-bold">
                  <Package className="w-4 h-4" />
                </div>
                <h4 className="font-sans font-bold text-sm text-black">Traditional Churn</h4>
                <p className="text-[11px] text-[#1A1A1A]">Slow-crafted with heritage wooden bilona methods.</p>
              </div>
              <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-4 text-center space-y-1">
                <div className="w-8 h-8 rounded-full bg-[#990000]/10 text-[#990000] flex items-center justify-center mx-auto text-sm font-bold">
                  <Zap className="w-4 h-4" />
                </div>
                <h4 className="font-sans font-bold text-sm text-black">Instant Store Pickup</h4>
                <p className="text-[11px] text-[#1A1A1A]">Order online, collect immediately at counter.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6EBD9] flex items-center justify-center text-sm text-[#1A1A1A]">
          Loading Shop...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
