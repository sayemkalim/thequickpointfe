"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useProducts } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
import { Input } from "@/ui/input";
import { Button } from "@/ui/button";
import { Product } from "@/types";
import {
  Search,
  MapPin,
  Milk,
  FilterX,
  X,
  Sparkles,
} from "lucide-react";

// Catalog fallback products matching backend schema
const FALLBACK_SHOP_PRODUCTS: Product[] = [
  {
    _id: "prod_milk_1l",
    name: "Pure Fresh Whole Cow Milk",
    sku: "QP-MILK-1L",
    small_description: "Raw unpasteurized farm fresh cow milk with natural cream and high nutrition.",
    price: 70,
    discounted_price: 66,
    unit: "1 Litre",
    inventory: 150,
    available_inventory: 150,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "milk",
    images: ["/images/milk.jpg"],
    banner_image: "/images/milk.jpg",
  },
  {
    _id: "prod_milk_500ml",
    name: "Pure Fresh Whole Cow Milk (500ml)",
    sku: "QP-MILK-500ML",
    small_description: "Daily portion bottle of fresh farm milk, bottled within 3 hours of milking.",
    price: 36,
    discounted_price: 34,
    unit: "500ml",
    inventory: 200,
    available_inventory: 200,
    isDairy: true,
    dairyCategory: "milk",
    images: ["/images/milk.jpg"],
    banner_image: "/images/milk.jpg",
  },
  {
    _id: "prod_ghee_500g",
    name: "Traditional A2 Bilona Cow Ghee",
    sku: "QP-GHEE-500G",
    small_description: "Handcrafted via wooden bilona churning from curd, aromatic & granular.",
    price: 950,
    discounted_price: 899,
    unit: "500g Glass Jar",
    inventory: 80,
    available_inventory: 80,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "ghee",
    images: ["/images/ghee.jpg"],
    banner_image: "/images/ghee.jpg",
  },
  {
    _id: "prod_ghee_1l",
    name: "Traditional A2 Bilona Cow Ghee (1kg)",
    sku: "QP-GHEE-1KG",
    small_description: "Full kilogram premium jar of golden handcrafted bilona desi cow ghee.",
    price: 1850,
    discounted_price: 1750,
    unit: "1 kg Glass Jar",
    inventory: 40,
    available_inventory: 40,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "ghee",
    images: ["/images/ghee.jpg"],
    banner_image: "/images/ghee.jpg",
  },
  {
    _id: "prod_paneer_500g",
    name: "Fresh Handcrafted Malai Paneer",
    sku: "QP-PAN-500G",
    small_description: "Melt-in-mouth cottage cheese pressed with muslin cloth, zero starch.",
    price: 240,
    discounted_price: 220,
    unit: "500g Pack",
    inventory: 60,
    available_inventory: 60,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "paneer",
    images: ["/images/paneer.jpg"],
    banner_image: "/images/paneer.jpg",
  },
  {
    _id: "prod_paneer_250g",
    name: "Fresh Handcrafted Malai Paneer (250g)",
    sku: "QP-PAN-250G",
    small_description: "Soft & fresh block of organic malai paneer, rich in protein.",
    price: 125,
    discounted_price: 115,
    unit: "250g Pack",
    inventory: 90,
    available_inventory: 90,
    isDairy: true,
    dairyCategory: "paneer",
    images: ["/images/paneer.jpg"],
    banner_image: "/images/paneer.jpg",
  },
  {
    _id: "prod_dahi_500g",
    name: "Clay-Set Probiotic Dahi",
    sku: "QP-DAHI-500G",
    small_description: "Naturally fermented in terracotta matka for authentic rich consistency.",
    price: 85,
    discounted_price: 80,
    unit: "500g Matka",
    inventory: 90,
    available_inventory: 90,
    isDairy: true,
    dairyCategory: "curd",
    images: ["/images/curd.jpg"],
    banner_image: "/images/curd.jpg",
  },
  {
    _id: "prod_sweets_box",
    name: "Artisanal Chenna Sweets Box",
    sku: "QP-SWT-MIX",
    small_description: "Spongy rasgulla & gulab jamun handcrafted with pure cow milk chenna.",
    price: 360,
    discounted_price: 320,
    unit: "500g Box",
    inventory: 40,
    available_inventory: 40,
    isDairy: true,
    dairyCategory: "sweets",
    images: ["/images/sweets.jpg"],
    banner_image: "/images/sweets.jpg",
  },
];

const DAIRY_CATEGORIES = [
  { id: "all", label: "All Dairy", icon: Milk },
  { id: "milk", label: "Fresh Milk" },
  { id: "ghee", label: "A2 Desi Ghee" },
  { id: "curd", label: "Curd (Dahi)" },
  { id: "paneer", label: "Malai Paneer" },
  { id: "sweets", label: "Mithai & Sweets" },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";

  const { selectedOutlet } = useOutletStore();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);

  // TanStack Query products call
  const { data: apiData, isLoading } = useProducts({
    search: searchQuery || undefined,
    category: selectedCategory !== "all" ? selectedCategory : undefined,
  });

  // Blend API results with catalog
  const rawProducts: Product[] = useMemo(() => {
    if (apiData?.data && Array.isArray(apiData.data) && apiData.data.length > 0) {
      return apiData.data;
    }
    return FALLBACK_SHOP_PRODUCTS;
  }, [apiData]);

  // Client-side filtering & sorting
  const filteredProducts = useMemo(() => {
    return rawProducts
      .filter((p) => {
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

        if (inStockOnly) {
          const stock = p.available_inventory ?? p.inventory ?? 0;
          if (stock <= 0 || p.is_out_of_stock) return false;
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
  }, [rawProducts, selectedCategory, searchQuery, inStockOnly, sortBy]);

  const clearAllFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortBy("featured");
    setInStockOnly(false);
  };

  const hasActiveFilters =
    selectedCategory !== "all" || searchQuery !== "" || inStockOnly || sortBy !== "featured";

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Shop Hero & Outlet Indicator Banner */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xs">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#990000]">
                  Bihar Counter Collection
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              </div>
              <h1 className="font-serif font-normal text-3xl sm:text-4xl text-[#29231F] tracking-tight">
                QuickPoint Dairy Shop
              </h1>
              <p className="text-xs sm:text-sm text-[#6F665C] max-w-xl leading-relaxed">
                Browse pure cow milk, bilona ghee, fresh dahi, and malai paneer.
                Select your local outlet to check live counter inventory.
              </p>
            </div>

            {/* Selected Outlet Quick Bar */}
            <div className="w-full md:w-auto shrink-0 bg-[#FFF4B8]/60 border border-[#E8DCC8] rounded-2xl p-3.5 flex items-center justify-between md:justify-start gap-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#FFFCF5] text-[#990000] border border-[#E8DCC8]">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-[#6F665C]">
                    Current Pickup Branch
                  </p>
                  <p className="font-serif font-bold text-xs text-[#29231F] max-w-[170px] truncate">
                    {selectedOutlet ? selectedOutlet.name : "No Outlet Selected"}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsOutletModalOpen(true)}
                className="text-xs h-8 border-[#990000] text-[#990000] hover:bg-[#990000] hover:text-white"
              >
                {selectedOutlet ? "Change" : "Select"}
              </Button>
            </div>
          </div>

          {/* Filter Bar: Category Tabs & Controls */}
          <div className="space-y-4">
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

            {/* Search, Sort & Stock Toggle Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              {/* Search input */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#6F665C] absolute left-3.5 top-3.5 pointer-events-none" />
                <Input
                  type="text"
                  placeholder="Search products by name or SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 rounded-full"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 top-3.5 text-[#6F665C] hover:text-[#990000] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sorting & Filter Controls */}
              <div className="flex items-center gap-2.5 overflow-x-auto">
                {/* Stock Toggle */}
                <button
                  onClick={() => setInStockOnly(!inStockOnly)}
                  className={`h-11 px-4 rounded-full border text-xs font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                    inStockOnly
                      ? "bg-[#FFF4B8] border-[#990000] text-[#990000] font-semibold"
                      : "bg-[#FFFCF5] border-[#E8DCC8] text-[#29231F] hover:border-[#990000]"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      inStockOnly ? "bg-emerald-600" : "bg-neutral-400"
                    }`}
                  />
                  <span>In Stock Only</span>
                </button>

                {/* Sort Dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-11 px-4 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-xs font-medium text-[#29231F] focus:outline-none focus:border-[#990000] cursor-pointer"
                >
                  <option value="featured">Featured First</option>
                  <option value="best_seller">Best Sellers</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>

                {/* Reset Filters */}
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllFilters}
                    className="text-xs text-[#990000] gap-1 h-11 px-3"
                  >
                    <FilterX className="w-4 h-4" />
                    Reset
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Results Summary & Product Grid */}
          <div>
            <div className="flex items-center justify-between text-xs text-[#6F665C] mb-4">
              <span>Showing {filteredProducts.length} dairy products</span>
              {selectedOutlet && (
                <span className="text-emerald-800 font-medium">
                  Showing stock for {selectedOutlet.name}
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div
                    key={n}
                    className="h-80 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] animate-pulse p-4 flex flex-col justify-between"
                  >
                    <div className="w-full aspect-square bg-[#E8DCC8]/40 rounded-xl" />
                    <div className="space-y-2 pt-3">
                      <div className="h-4 bg-[#E8DCC8]/60 rounded-md w-3/4" />
                      <div className="h-3 bg-[#E8DCC8]/40 rounded-md w-1/2" />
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
