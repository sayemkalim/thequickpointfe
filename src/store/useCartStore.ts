import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, Product } from "@/types";
import { Coupon, calculateCouponDiscount } from "@/types/coupon";
import { useOutletStore } from "./useOutletStore";

export const isDairyItem = (item: {
  name?: string;
  isDairy?: boolean;
}): boolean => {
  const nameLower = (item.name || "").toLowerCase();
  // Ghee is shelf-stable and supports BOTH Store Takeaway & PAN Delivery
  if (nameLower.includes("ghee")) {
    return false;
  }
  if (item.isDairy === false) return false;
  if (item.isDairy === true) return true;
  if (
    nameLower.includes("chura") ||
    nameLower.includes("poha") ||
    nameLower.includes("makhana") ||
    nameLower.includes("sattu")
  ) {
    return false;
  }
  return true;
};

export const isItemUnavailableForTakeaway = (
  item: {
    productId?: string;
    variantSku?: string | null;
    name?: string;
    isDairy?: boolean;
    availableStock?: number;
    outletStock?: number;
    is_takeaway_available?: boolean;
  },
  customInventoryMap?: Record<string, number> | null,
  isInventoryLoaded?: boolean,
  hasSelectedOutlet?: boolean
): boolean => {
  // If explicitly not allowed for takeaway
  if (item.is_takeaway_available === false) {
    return true;
  }

  // Dairy products are strictly takeaway (not home-delivery-only)
  if (isDairyItem(item)) {
    return false;
  }

  // For non-dairy items: takeaway requires inventory at the selected outlet.
  // "takeaway tab hoga jab selected outlet me available rehega inventory nahi toh wo product pan delivery hoga"
  const map =
    customInventoryMap !== undefined
      ? customInventoryMap
      : typeof window !== "undefined"
      ? useOutletStore.getState()?.outletInventoryMap
      : null;
  const loaded =
    isInventoryLoaded !== undefined
      ? isInventoryLoaded
      : typeof window !== "undefined"
      ? useOutletStore.getState()?.isInventoryLoaded
      : false;
  const hasOutlet =
    hasSelectedOutlet !== undefined
      ? hasSelectedOutlet
      : typeof window !== "undefined"
      ? Boolean(useOutletStore.getState()?.selectedOutlet)
      : false;

  if (map && loaded && hasOutlet && typeof map === "object" && item.productId) {
    const pId = String(item.productId);
    const vKey = item.variantSku ? `${pId}_${item.variantSku}` : "";
    let liveStock: number | null = null;
    if (vKey && vKey in map) {
      liveStock = map[vKey];
    } else if (pId in map) {
      liveStock = map[pId];
    }

    // If item is not in the outlet inventory record or liveStock <= 0, takeaway is UNAVAILABLE (PAN Delivery only)
    if (liveStock === null || liveStock <= 0) {
      return true;
    }
    return false;
  }

  // Fallback checks
  if (item.outletStock !== undefined) {
    return item.outletStock <= 0;
  }
  if (item.availableStock !== undefined && item.availableStock <= 0) {
    return true;
  }

  return false;
};

export const isCartItemOutOfStock = (
  item: {
    productId: string;
    variantSku?: string | null;
    name?: string;
    isDairy?: boolean;
    availableStock?: number;
    quantity?: number;
  },
  outOfStockItemIds: string[] = [],
  fulfillmentType: "pickup" | "delivery" = "pickup",
  customInventoryMap?: Record<string, number> | null,
  isInventoryLoaded?: boolean,
  hasSelectedOutlet?: boolean
): boolean => {
  const key = `${item.productId}-${item.variantSku || "base"}`;
  if (outOfStockItemIds.includes(key) || outOfStockItemIds.includes(item.productId)) {
    return true;
  }

  // Dairy items are ALWAYS Store Takeaway only — check immediately
  if (isDairyItem(item)) {
    if (fulfillmentType === "delivery") return true; // Dairy cannot be delivered!
  }

  // Non-dairy items in Home Delivery mode are fulfilled from Central Warehouse,
  // NOT from the selected outlet's physical shelf.
  // So for delivery mode non-dairy items: skip the outlet inventory map entirely.
  const isNonDairyDelivery = !isDairyItem(item) && fulfillmentType === "delivery";

  if (!isNonDairyDelivery) {
    // 1. Check live outlet inventory map (only for pickup or dairy)
    const pId = String(item.productId);
    const vKey = item.variantSku ? `${pId}_${item.variantSku}` : "";
    const map =
      customInventoryMap !== undefined
        ? customInventoryMap
        : typeof window !== "undefined"
        ? useOutletStore.getState()?.outletInventoryMap
        : null;
    const loaded =
      isInventoryLoaded !== undefined
        ? isInventoryLoaded
        : typeof window !== "undefined"
        ? useOutletStore.getState()?.isInventoryLoaded
        : false;
    const hasOutlet =
      hasSelectedOutlet !== undefined
        ? hasSelectedOutlet
        : typeof window !== "undefined"
        ? Boolean(useOutletStore.getState()?.selectedOutlet)
        : false;

    if (map && loaded && hasOutlet && typeof map === "object") {
      let resolvedStock: number | null = null;
      if (vKey && vKey in map) {
        resolvedStock = map[vKey];
      } else if (pId in map) {
        resolvedStock = map[pId];
      }

      if (resolvedStock !== null) {
        if (resolvedStock <= 0) return true;
        if (item.quantity && item.quantity > resolvedStock) return true;
      } else {
        // Product not found in the selected outlet's physical shelf inventory
        return true;
      }
    }

    // 2. Check item.availableStock (outlet stock, only relevant for pickup)
    if (item.availableStock !== undefined && item.availableStock <= 0) {
      return true;
    }
    if (item.availableStock !== undefined && item.quantity && item.quantity > item.availableStock) {
      return true;
    }

    // 3. For pickup mode non-dairy: check if takeaway is unavailable
    if (
      !isDairyItem(item) &&
      fulfillmentType === "pickup" &&
      isItemUnavailableForTakeaway(item, map, loaded, hasOutlet)
    ) {
      return true;
    }
  }

  // 4. For non-dairy delivery: item is considered in-stock (central warehouse fulfills it)
  //    unless it's in the explicit outOfStockItemIds list (checked at top)
  return false;
};

export interface ProductAvailability {
  isDairy: boolean;
  outletStock: number;
  centralStock: number;
  badgeType:
    | "dairy_pickup_only"
    | "dairy_out_of_stock"
    | "nondairy_both"
    | "nondairy_delivery_only"
    | "nondairy_out_of_stock";
  badgeText: string | null;
  badgeColor: "blue" | "red" | null;
  isOrderable: boolean;
}

export function resolveProductAvailability(
  product: Product,
  variant?: {
    sku?: string | null;
    inventory?: number;
    available_inventory?: number;
    isOutOfStock?: boolean;
    is_out_of_stock?: boolean;
    outletInventory?: { quantity_on_hand?: number; reserved_quantity?: number };
    centralInventory?: { quantity_on_hand?: number; reserved_quantity?: number };
    outletStock?: number;
    centralStock?: number;
  } | null,
  selectedOutletId?: string | null,
  customInventoryMap?: Record<string, number> | null
): ProductAvailability {
  const isProductDairy = isDairyItem(product);
  const targetOutletId =
    selectedOutletId ??
    (typeof window !== "undefined"
      ? useOutletStore.getState()?.selectedOutlet?._id
      : null);

  // 1. Resolve outletStock for the selected outlet
  let outletStock = 0;
  let outletStockResolved = false;

  // A. Check live outlet inventory map from useOutletStore or custom parameter
  const outletMap =
    customInventoryMap ??
    (typeof window !== "undefined"
      ? useOutletStore.getState()?.outletInventoryMap
      : null);

  if (targetOutletId && outletMap && typeof outletMap === "object" && Object.keys(outletMap).length > 0) {
    const prodIdStr = product._id ? String(product._id) : "";
    const vSkuStr = variant?.sku ? String(variant.sku) : "";
    const pSkuStr = product.sku ? String(product.sku) : "";

    const hasVariantKey = Boolean(vSkuStr && `${prodIdStr}_${vSkuStr}` in outletMap);
    const hasProdKey = Boolean(prodIdStr && prodIdStr in outletMap);
    const hasSkuKey = Boolean(pSkuStr && pSkuStr in outletMap);

    if (hasVariantKey) {
      outletStock = Math.max(0, Number(outletMap[`${prodIdStr}_${vSkuStr}`] || 0));
      outletStockResolved = true;
    } else if (hasProdKey) {
      outletStock = Math.max(0, Number(outletMap[prodIdStr] || 0));
      outletStockResolved = true;
    } else if (hasSkuKey) {
      outletStock = Math.max(0, Number(outletMap[pSkuStr] || 0));
      outletStockResolved = true;
    } else {
      // User rule:
      // "agar is diary product true ya false ho selected outlet me inventory nhi hai toh out of stock show hoga"
      // "agar outlet invetory dekhna jo selected ha usme ye product hai ki nhi is dairy true"
      // Product does NOT exist in the selected outlet's physical shelf inventory!
      outletStock = 0;
      outletStockResolved = true;
    }
  }

  // B. Check if product is explicitly linked to a specific outlet or franchise
  const directOutlet =
    (product as any).outletId ||
    (product as any).outlet ||
    (product as any).franchiseId ||
    (product as any).franchise ||
    (product as any).outlet_id;

  if (!outletStockResolved && targetOutletId && directOutlet) {
    const directOutletId =
      typeof directOutlet === "object" ? directOutlet._id : String(directOutlet);
    if (directOutletId && directOutletId !== targetOutletId) {
      // Product belongs to another outlet, NOT the selected outlet!
      outletStock = 0;
      outletStockResolved = true;
    }
  }

  // C. Check if product has an outlets list or available_outlets
  if (!outletStockResolved && targetOutletId) {
    const outletsList =
      (product as any).outlets ||
      (product as any).available_outlets ||
      (product as any).franchiseIds ||
      (variant as any)?.outlets;

    if (Array.isArray(outletsList) && outletsList.length > 0) {
      const match = outletsList.find((o: any) => {
        if (typeof o === "string") return o === targetOutletId;
        if (typeof o === "object" && o) {
          return (
            o._id === targetOutletId ||
            o.outletId === targetOutletId ||
            o.outlet === targetOutletId ||
            o.franchiseId === targetOutletId
          );
        }
        return false;
      });

      if (match) {
        if (typeof match === "object") {
          const qty = Number(match.stock ?? match.available_inventory ?? match.quantity ?? match.inventory ?? -1);
          if (qty >= 0) {
            outletStock = qty;
            outletStockResolved = true;
          }
        }
      } else {
        // Product is not stocked at this selected outlet!
        outletStock = 0;
        outletStockResolved = true;
      }
    }
  }

  // D. Check outletInventories array
  const outletInventories =
    (product as any).outletInventories || (variant as any)?.outletInventories;
  if (!outletStockResolved && targetOutletId && Array.isArray(outletInventories)) {
    const match = outletInventories.find(
      (inv: any) =>
        inv.outletId === targetOutletId ||
        inv.outlet === targetOutletId ||
        inv.outlet_id === targetOutletId ||
        inv.franchiseId === targetOutletId
    );
    if (match) {
      const qoh = Number(match.quantity_on_hand ?? match.qoh ?? match.inventory ?? 0);
      const res = Number(match.reserved_quantity ?? match.reserved ?? 0);
      outletStock = Math.max(0, qoh - res);
      outletStockResolved = true;
    } else {
      outletStock = 0;
      outletStockResolved = true;
    }
  }

  // E. Check outlets array with stock
  if (!outletStockResolved && targetOutletId) {
    const outlets = (product as any).outlets || (variant as any)?.outlets;
    if (Array.isArray(outlets)) {
      const match = outlets.find(
        (o: any) =>
          o._id === targetOutletId ||
          o.outletId === targetOutletId ||
          o.outlet === targetOutletId
      );
      if (match) {
        outletStock = Math.max(0, Number(match.stock ?? match.available_inventory ?? match.inventory ?? 0));
        outletStockResolved = true;
      } else {
        outletStock = 0;
        outletStockResolved = true;
      }
    }
  }

  // F. Check outletInventory object (keyed by outletId or single object)
  if (!outletStockResolved) {
    const outletInv = (product as any).outletInventory || (variant as any)?.outletInventory;
    if (outletInv && typeof outletInv === "object") {
      if (targetOutletId && outletInv[targetOutletId]) {
        const entry = outletInv[targetOutletId];
        const qoh = Number(entry.quantity_on_hand ?? entry.qoh ?? entry.inventory ?? 0);
        const res = Number(entry.reserved_quantity ?? entry.reserved ?? 0);
        outletStock = Math.max(0, qoh - res);
        outletStockResolved = true;
      } else if (targetOutletId && typeof outletInv === "object" && !outletInv.quantity_on_hand && !outletInv.qoh) {
        outletStock = 0;
        outletStockResolved = true;
      } else if (outletInv.quantity_on_hand !== undefined || outletInv.qoh !== undefined) {
        const qoh = Number(outletInv.quantity_on_hand ?? outletInv.qoh ?? 0);
        const res = Number(outletInv.reserved_quantity ?? outletInv.reserved ?? 0);
        outletStock = Math.max(0, qoh - res);
        outletStockResolved = true;
      }
    }
  }

  // G. Check direct outletStock property attached by API
  if (!outletStockResolved) {
    if ((variant as any)?.outletStock !== undefined) {
      outletStock = Math.max(0, Number((variant as any).outletStock));
      outletStockResolved = true;
    } else if ((product as any).outletStock !== undefined) {
      outletStock = Math.max(0, Number((product as any).outletStock));
      outletStockResolved = true;
    }
  }

  // H. Fallback rules:
  if (!outletStockResolved) {
    if (targetOutletId && isProductDairy) {
      // User rule:
      // "agar outlet invetory dekhna jo selected ha usme ye product hai ki nhi is dairy true"
      // Fresh dairy items MUST come strictly from the selected outlet's physical shelf.
      // Central warehouse stock can NEVER be used for dairy takeaway at an outlet!
      outletStock = 0;
      outletStockResolved = true;
    } else {
      const isMarkedOOS = Boolean(variant?.isOutOfStock ?? variant?.is_out_of_stock ?? product.is_out_of_stock);
      if (isMarkedOOS) {
        outletStock = 0;
      } else if (isProductDairy) {
        outletStock = 0;
      } else {
        outletStock = Math.max(
          0,
          Number(variant?.available_inventory ?? product.available_inventory ?? 0)
        );
      }
    }
  }

  // 2. Resolve centralStock for non-dairy items ("sath isdairy false central inventory")
  let centralStock = 0;
  if (!isProductDairy) {
    const centralInv = (product as any).centralInventory || (variant as any)?.centralInventory;
    if (centralInv && typeof centralInv === "object") {
      const qoh = Number(centralInv.quantity_on_hand ?? centralInv.qoh ?? 0);
      const res = Number(centralInv.reserved_quantity ?? centralInv.reserved ?? 0);
      centralStock = Math.max(0, qoh - res);
    } else if ((product as any).centralStock !== undefined) {
      centralStock = Math.max(0, Number((product as any).centralStock));
    } else if ((variant as any)?.centralStock !== undefined) {
      centralStock = Math.max(0, Number((variant as any).centralStock));
    } else {
      const isMarkedOOS = Boolean(variant?.isOutOfStock ?? variant?.is_out_of_stock ?? product.is_out_of_stock);
      if (isMarkedOOS) {
        centralStock = 0;
      } else {
        centralStock = Math.max(
          0,
          Number(
            variant?.inventory ??
            variant?.available_inventory ??
            product.available_inventory ??
            product.inventory ??
            (product as any).central_inventory ??
            99
          )
        );
      }
    }
  }

  // 3. User Rule:
  // "agar outlet invetory dekhna jo selected ha usme ye product hai ki nhi is dairy true aur false dono sath isdairy false central inventory"
  if (isProductDairy) {
    // Dairy products: strictly selected outlet inventory only
    if (outletStock > 0) {
      return {
        isDairy: true,
        outletStock,
        centralStock: 0,
        badgeType: "dairy_pickup_only",
        badgeText: null, // No store pickup badge
        badgeColor: null,
        isOrderable: true,
      };
    } else {
      return {
        isDairy: true,
        outletStock: 0,
        centralStock: 0,
        badgeType: "dairy_out_of_stock",
        badgeText: "Out of Stock",
        badgeColor: "red",
        isOrderable: false,
      };
    }
  } else {
    // Non-dairy products: check selected outlet inventory, along with Central Inventory!
    const isPanDelivery = (product as any).pan_delivery !== false && (product as any).is_delivery_available !== false;
    const isTakeawayAllowed = (product as any).is_takeaway_available !== false;

    if (outletStock > 0 && isTakeawayAllowed) {
      // In stock at selected outlet (Store Takeaway & Home Delivery available)
      return {
        isDairy: false,
        outletStock,
        centralStock,
        badgeType: "nondairy_both",
        badgeText: isPanDelivery ? "Takeaway & PAN India Delivery" : "Store Takeaway Only",
        badgeColor: null,
        isOrderable: true,
      };
    } else if (centralStock > 0 && isPanDelivery) {
      // Not in selected outlet, BUT available in Central Inventory for PAN Delivery!
      return {
        isDairy: false,
        outletStock: 0,
        centralStock,
        badgeType: "nondairy_delivery_only",
        badgeText: "PAN India Delivery",
        badgeColor: "blue",
        isOrderable: true,
      };
    } else {
      // Neither in selected outlet nor in Central Inventory -> Out of Stock
      return {
        isDairy: false,
        outletStock: 0,
        centralStock: 0,
        badgeType: "nondairy_out_of_stock",
        badgeText: "Out of Stock",
        badgeColor: "red",
        isOrderable: false,
      };
    }
  }
}

interface CartState {
  items: CartItem[];
  savedItems?: CartItem[];
  outletId: string | null;
  fulfillmentType: "delivery" | "pickup";
  setFulfillmentType: (type: "delivery" | "pickup") => void;
  setOutletId: (id: string | null) => void;
  addItem: (
    product: Product,
    quantity?: number,
    variantSku?: string | null,
    targetOutletId?: string | null
  ) => boolean;
  updateQuantity: (
    productId: string,
    quantity: number,
    variantSku?: string | null
  ) => void;
  removeItem: (productId: string, variantSku?: string | null) => void;
  clearCart: () => void;
  removeDairyItems: () => void;
  removeNonDairyItems: () => void;
  removeTakeawayUnavailableItems: () => void;
  saveItemsForLater: (predicate: (item: CartItem) => boolean) => void;
  restoreSavedItem: (productId: string, variantSku?: string | null) => void;
  removeSavedItem: (productId: string, variantSku?: string | null) => void;
  clearSavedItems: () => void;
  outOfStockItemIds: string[];
  markItemOutOfStock: (productId: string, variantSku?: string | null) => void;
  clearOutOfStockItem: (productId: string, variantSku?: string | null) => void;
  clearAllOutOfStock: () => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (coupon: Coupon | null) => void;
  removeCoupon: () => void;
  getCouponDiscount: () => number;
  subtotal: () => number;
  totalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      savedItems: [],
      outletId: null,
      fulfillmentType: "pickup",
      appliedCoupon: null,
      outOfStockItemIds: [],

      setFulfillmentType: (type) => {
        const hasDairy = get().items.some(isDairyItem);
        if (hasDairy && type === "delivery") {
          // Fresh dairy items can NEVER be home delivery!
          set({ fulfillmentType: "pickup" });
          return;
        }
        set({ fulfillmentType: type });
      },
      setOutletId: (id) => set({ outletId: id }),
      markItemOutOfStock: (productId, variantSku) => {
        const key = `${productId}-${variantSku || "base"}`;
        const current = get().outOfStockItemIds || [];
        if (!current.includes(key)) {
          set({ outOfStockItemIds: [...current, key, productId] });
        }
      },
      clearOutOfStockItem: (productId, variantSku) => {
        const key = `${productId}-${variantSku || "base"}`;
        const current = get().outOfStockItemIds || [];
        set({
          outOfStockItemIds: current.filter(
            (k) => k !== key && k !== productId
          ),
        });
      },
      clearAllOutOfStock: () => set({ outOfStockItemIds: [] }),
      applyCoupon: (coupon) => set({ appliedCoupon: coupon }),
      removeCoupon: () => set({ appliedCoupon: null }),
      getCouponDiscount: () => {
        const state = get();
        return calculateCouponDiscount(state.appliedCoupon, state.subtotal());
      },

      removeDairyItems: () => {
        const current = get().items;
        set({ items: current.filter((item) => !isDairyItem(item)) });
      },

      removeNonDairyItems: () => {
        const current = get().items;
        set({ items: current.filter((item) => isDairyItem(item)) });
      },

      removeTakeawayUnavailableItems: () => {
        const current = get().items;
        set({ items: current.filter((item) => !isItemUnavailableForTakeaway(item)) });
      },

      saveItemsForLater: (predicate) => {
        const state = get();
        const toSave = state.items.filter(predicate);
        const toKeep = state.items.filter((item) => !predicate(item));
        const currentSaved = state.savedItems || [];

        const updatedSaved = [...currentSaved];
        for (const item of toSave) {
          const existingIdx = updatedSaved.findIndex(
            (s) =>
              s.productId === item.productId &&
              (s.variantSku || null) === (item.variantSku || null)
          );
          if (existingIdx > -1) {
            updatedSaved[existingIdx].quantity += item.quantity;
          } else {
            updatedSaved.push({ ...item });
          }
        }

        const newSubtotal = toKeep.reduce(
          (sum, i) => sum + (i.price ?? 0) * i.quantity,
          0
        );
        const validCoupon =
          toKeep.length === 0 ||
          (state.appliedCoupon?.minOrderValue &&
            newSubtotal < state.appliedCoupon.minOrderValue)
            ? null
            : state.appliedCoupon;

        set({
          items: toKeep,
          savedItems: updatedSaved,
          outletId: toKeep.length === 0 ? null : state.outletId,
          appliedCoupon: validCoupon,
        });
      },

      restoreSavedItem: (productId, variantSku = null) => {
        const state = get();
        const currentSaved = state.savedItems || [];
        const targetItem = currentSaved.find(
          (item) =>
            item.productId === productId &&
            (item.variantSku || null) === (variantSku || null)
        );
        if (!targetItem) return;

        const updatedSaved = currentSaved.filter(
          (item) =>
            !(
              item.productId === productId &&
              (item.variantSku || null) === (variantSku || null)
            )
        );

        const existingInCartIdx = state.items.findIndex(
          (item) =>
            item.productId === productId &&
            (item.variantSku || null) === (variantSku || null)
        );

        let updatedCart = [...state.items];
        if (existingInCartIdx > -1) {
          updatedCart[existingInCartIdx].quantity += targetItem.quantity;
        } else {
          updatedCart.push({ ...targetItem });
        }

        set({
          items: updatedCart,
          savedItems: updatedSaved,
        });
      },

      removeSavedItem: (productId, variantSku = null) => {
        const state = get();
        const currentSaved = state.savedItems || [];
        set({
          savedItems: currentSaved.filter(
            (item) =>
              !(
                item.productId === productId &&
                (item.variantSku || null) === (variantSku || null)
              )
          ),
        });
      },

      clearSavedItems: () => set({ savedItems: [] }),

      addItem: (product, quantity = 1, variantSku = null, targetOutletId = null) => {
        const state = get();

        // Check if outlet matches existing cart items
        if (targetOutletId && state.outletId && state.outletId !== targetOutletId) {
          // If items already exist for another outlet, clear previous cart
          if (state.items.length > 0) {
            set({
              items: [],
              outletId: targetOutletId,
            });
          }
        }

        const effectiveOutletId = targetOutletId || state.outletId;

        const isProductDairy = Boolean(
          isDairyItem(product) &&
          product.isDairy !== false &&
          (product as any).is_dairy !== false &&
          (product as any).isDairy !== "false" &&
          (product as any).is_dairy !== "false" &&
          !product.name?.toLowerCase().includes("ghee") &&
          !product.name?.toLowerCase().includes("chura") &&
          !product.name?.toLowerCase().includes("poha") &&
          !product.name?.toLowerCase().includes("makhana") &&
          !product.name?.toLowerCase().includes("sattu")
        );

        // Resolve price and unit/weight
        let price = product.price;
        let discountedPrice = product.discounted_price;
        let image = product.banner_image || product.images?.[0] || null;
        let itemUnit =
          product.weight?.trim() ||
          product.unit?.trim() ||
          (product.weight_in_grams ? `${product.weight_in_grams}g` : null);

        let matchedVariant = null;
        if (variantSku && product.variants) {
          matchedVariant = product.variants.find((v) => v.sku === variantSku) || null;
          if (matchedVariant) {
            price = matchedVariant.price;
            discountedPrice = matchedVariant.discounted_price;
            if (matchedVariant.images && matchedVariant.images.length > 0) {
              image = matchedVariant.images[0];
            }
            if (matchedVariant.weight?.trim()) {
              itemUnit = matchedVariant.weight.trim();
            } else if (matchedVariant.weight_in_grams) {
              itemUnit = `${matchedVariant.weight_in_grams}g`;
            } else if (matchedVariant.name && matchedVariant.name.toLowerCase() !== product.name.toLowerCase()) {
              itemUnit = matchedVariant.name;
            }
          }
        }

        // Available takeaway stock is derived strictly from outlet availability
        const availability = resolveProductAvailability(product, matchedVariant, effectiveOutletId);
        let availableStock = isProductDairy
          ? availability.outletStock
          : (availability.outletStock > 0 ? availability.outletStock : (availability.centralStock > 0 ? availability.centralStock : 0));

        const maxStock = availableStock > 0 ? availableStock : 999;

        const existingIndex = state.items.findIndex(
          (item) =>
            item.productId === product._id && item.variantSku === (variantSku || null)
        );

        if (existingIndex > -1) {
          const updated = [...state.items];
          const currentQty = updated[existingIndex].quantity;
          if (maxStock < 999 && currentQty >= maxStock) {
            return false;
          }
          const newQty = Math.min(maxStock, currentQty + quantity);
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: newQty,
            availableStock,
            outletStock: availability.outletStock,
            pan_delivery: (product as any).pan_delivery !== false && (product as any).is_pan_delivery !== false,
            is_takeaway_available: (product as any).is_takeaway_available !== false,
            unit: itemUnit,
            isDairy: isProductDairy,
          };
          set({ items: updated, outletId: effectiveOutletId });
        } else {
          const finalQty = Math.min(maxStock, quantity);
          const newItem: CartItem = {
            productId: product._id,
            variantSku: variantSku || null,
            name: product.name,
            unit: itemUnit,
            price,
            discountedPrice,
            image,
            quantity: finalQty,
            availableStock,
            outletStock: availability.outletStock,
            pan_delivery: (product as any).pan_delivery !== false && (product as any).is_pan_delivery !== false,
            is_takeaway_available: (product as any).is_takeaway_available !== false,
            isDairy: isProductDairy,
          };
          set({
            items: [...state.items, newItem],
            outletId: effectiveOutletId,
          });
        }
        return true;
      },

      updateQuantity: (productId, quantity, variantSku = null) => {
        const state = get();
        if (quantity <= 0) {
          state.removeItem(productId, variantSku);
          return;
        }

        const updated = state.items.map((item) => {
          if (
            item.productId === productId &&
            item.variantSku === (variantSku || null)
          ) {
            // Determine maximum stock available for this item
            const outletMap = typeof window !== "undefined" ? useOutletStore.getState()?.outletInventoryMap : null;
            const pId = String(item.productId);
            const vKey = item.variantSku ? `${pId}_${item.variantSku}` : "";
            let outletStock: number | null = null;
            if (outletMap && typeof outletMap === "object") {
              if (vKey && vKey in outletMap) outletStock = outletMap[vKey];
              else if (pId in outletMap) outletStock = outletMap[pId];
            }

            const isDelivery = state.fulfillmentType === "delivery" && !isDairyItem(item);
            let maxLimit = 999;
            if (!isDelivery && outletStock !== null) {
              maxLimit = Math.max(0, outletStock);
            } else if (item.availableStock !== undefined && item.availableStock > 0) {
              maxLimit = item.availableStock;
            }

            const cappedQty = Math.min(quantity, maxLimit > 0 ? maxLimit : quantity);
            return { ...item, quantity: cappedQty };
          }
          return item;
        });

        // Auto-remove applied coupon if new subtotal falls below minimum order requirement
        const newSubtotal = updated.reduce(
          (sum, i) => sum + (i.price ?? 0) * i.quantity,
          0
        );
        const validCoupon =
          state.appliedCoupon?.minOrderValue &&
          newSubtotal < state.appliedCoupon.minOrderValue
            ? null
            : state.appliedCoupon;

        set({ items: updated, appliedCoupon: validCoupon });
      },

      removeItem: (productId, variantSku = null) => {
        const state = get();
        const updated = state.items.filter(
          (item) =>
            !(
              item.productId === productId &&
              item.variantSku === (variantSku || null)
            )
        );
        const key = `${productId}-${variantSku || "base"}`;
        const updatedOutOfStock = (state.outOfStockItemIds || []).filter(
          (k) => k !== key && k !== productId
        );

        // Auto-remove applied coupon if new subtotal falls below minimum order requirement
        const newSubtotal = updated.reduce(
          (sum, i) => sum + (i.price ?? 0) * i.quantity,
          0
        );
        const validCoupon =
          updated.length === 0 ||
          (state.appliedCoupon?.minOrderValue &&
            newSubtotal < state.appliedCoupon.minOrderValue)
            ? null
            : state.appliedCoupon;

        set({
          items: updated,
          outletId: updated.length === 0 ? null : state.outletId,
          outOfStockItemIds: updatedOutOfStock,
          appliedCoupon: validCoupon,
        });
      },

      clearCart: () =>
        set({
          items: [],
          outletId: null,
          appliedCoupon: null,
          outOfStockItemIds: [],
        }),

      subtotal: () => {
        const state = get();
        return state.items.reduce((total, item) => {
          const itemPrice =
            item.discountedPrice !== null && item.discountedPrice !== undefined
              ? item.discountedPrice
              : item.price;
          return total + itemPrice * item.quantity;
        }, 0);
      },

      totalItems: () => {
        const state = get();
        return state.items.reduce((acc, item) => acc + item.quantity, 0);
      },
    }),
    {
      name: "qp_cart",
    }
  )
);
