"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useProducts } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
import { Button } from "@/ui/button";
import { Product } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MapPin,
  Milk,
  FilterX,
  X,
} from "lucide-react";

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
  const { selectedOutlet } = useOutletStore();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "best_seller">("featured");
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);

  // Sync category & search from URL
  React.useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setSelectedCategory(cat);
  }, [searchParams]);

  React.useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  // TanStack Query products call
  const { data: apiData, isLoading } = useProducts({
    search: searchQuery || undefined,
    category: selectedCategory !== "all" ? selectedCategory : undefined,
  });

  // Extract products from API
  const rawProducts: Product[] = useMemo(() => {
    if (apiData?.data && Array.isArray(apiData.data)) {
      return apiData.data;
    }
    return [];
  }, [apiData]);

  // Client-side filtering & sorting - strictly in-stock items only
  const filteredProducts = useMemo(() => {
    return rawProducts
      .filter((p) => {
        // Enforce in-stock only
        const stock = p.available_inventory ?? p.inventory ?? 0;
        if (stock <= 0 || p.is_out_of_stock) return false;

        if (selectedCategory !== "all") {
          const cat = selectedCategory.toLowerCase();
          const pCat = p.dairyCategory?.toLowerCase() || "";
          const nameLower = p.name.toLowerCase();
          const matches = pCat.includes(cat) || nameLower.includes(cat);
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
  }, [rawProducts, selectedCategory, searchQuery, sortBy]);

  const clearAllFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortBy("featured");
  };

  const hasActiveFilters =
    selectedCategory !== "all" || searchQuery !== "" || sortBy !== "featured";

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {DAIRY_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer uppercase tracking-wider ${
                    isActive
                      ? "bg-[#990000] text-white shadow-xs"
                      : "bg-[#FFFCF5] border border-[#E8DCC8] text-[#29231F] hover:border-[#990000]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Results Summary & Product Grid */}
          <div>
            <div className="flex items-center justify-between text-xs text-[#6F665C] mb-4 gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span>
                  Showing {filteredProducts.length} dairy{" "}
                  {filteredProducts.length === 1 ? "product" : "products"}
                </span>
                {searchQuery && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF4B8] text-[#990000] text-[13px] font-medium border border-[#E8DCC8]">
                    Search: &ldquo;{searchQuery}&rdquo;
                    <button
                      onClick={() => setSearchQuery("")}
                      className="hover:text-black cursor-pointer text-xs font-bold leading-none ml-0.5"
                      title="Clear search"
                    >
                      <X className="w-3 h-3 inline" />
                    </button>
                  </span>
                )}
              </div>

              {/* Sorting & Filter Reset */}
              <div className="flex items-center gap-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-[#FFFCF5] border border-[#E8DCC8] rounded-full px-3 py-1.5 text-xs text-[#29231F] focus:outline-none focus:ring-1 focus:ring-[#990000] cursor-pointer"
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
                    className="text-xs text-[#990000] gap-1 h-8.5 px-2"
                  >
                    <FilterX className="w-3.5 h-3.5" />
                    Reset
                  </Button>
                )}
              </div>
            </div>

            {/* Skeletons while loading */}
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div
                    key={n}
                    className="rounded-xl border border-[#E8DCC8] bg-[#FFFCF5] p-3 sm:p-3.5 space-y-3"
                  >
                    <Skeleton className="w-full aspect-square rounded-lg bg-[#E8DCC8]/40" />
                    <Skeleton className="h-4 w-3/4 rounded bg-[#E8DCC8]/40" />
                    <Skeleton className="h-3 w-1/2 rounded bg-[#E8DCC8]/30" />
                    <div className="flex justify-between items-center pt-2">
                      <Skeleton className="h-5 w-14 rounded bg-[#E8DCC8]/40" />
                      <Skeleton className="h-7 w-20 rounded-md bg-[#E8DCC8]/40" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-12 text-center space-y-4 max-w-md mx-auto shadow-2xs">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF4B8] text-[#990000] flex items-center justify-center mx-auto">
                  <FilterX className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-xl text-[#29231F]">
                  No products found
                </h3>
                <p className="text-xs text-[#6F665C]">
                  Try adjusting your search terms or clearing selected category filters.
                </p>
                <Button variant="primary" size="sm" onClick={clearAllFilters}>
                  View All Products
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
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
        <div className="min-h-screen bg-[#F5EBD8] flex items-center justify-center text-sm text-[#6F665C]">
          Loading Shop...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
