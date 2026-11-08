import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, Product } from "@/types";

interface CartState {
  items: CartItem[];
  outletId: string | null;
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
  subtotal: () => number;
  totalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      outletId: null,

      setOutletId: (id) => set({ outletId: id }),

      removeDairyItems: () => {
        const current = get().items;
        set({ items: current.filter((item) => item.isDairy === false) });
      },

      removeNonDairyItems: () => {
        const current = get().items;
        set({ items: current.filter((item) => item.isDairy !== false) });
      },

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
          product.isDairy !== false &&
          (product as any).is_dairy !== false &&
          (product as any).isDairy !== "false" &&
          (product as any).is_dairy !== "false" &&
          !product.name?.toLowerCase().includes("chura") &&
          !product.name?.toLowerCase().includes("poha") &&
          !product.name?.toLowerCase().includes("makhana") &&
          !product.name?.toLowerCase().includes("sattu")
        );

        // Resolve price and unit/weight
        let price = product.price;
        let discountedPrice = product.discounted_price;
        // For non-dairy regional specialties, outlet takeaway stock is strictly 0 (Central Warehouse fulfillment only)
        let availableStock = !isProductDairy
          ? 0
          : (product.available_inventory ?? product.inventory ?? 99);
        let image = product.banner_image || product.images?.[0] || null;
        let itemUnit =
          product.weight?.trim() ||
          product.unit?.trim() ||
          (product.weight_in_grams ? `${product.weight_in_grams}g` : null);

        if (variantSku && product.variants) {
          const variant = product.variants.find((v) => v.sku === variantSku);
          if (variant) {
            price = variant.price;
            discountedPrice = variant.discounted_price;
            if (isProductDairy && variant.available_inventory !== undefined) {
              availableStock = variant.available_inventory;
            }
            if (variant.images && variant.images.length > 0) {
              image = variant.images[0];
            }
            if (variant.weight?.trim()) {
              itemUnit = variant.weight.trim();
            } else if (variant.weight_in_grams) {
              itemUnit = `${variant.weight_in_grams}g`;
            } else if (variant.name && variant.name.toLowerCase() !== product.name.toLowerCase()) {
              itemUnit = variant.name;
            }
          }
        }

        const existingIndex = state.items.findIndex(
          (item) =>
            item.productId === product._id && item.variantSku === (variantSku || null)
        );

        if (existingIndex > -1) {
          const updated = [...state.items];
          const newQty = updated[existingIndex].quantity + quantity;
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: newQty,
            availableStock,
            unit: itemUnit,
            isDairy: isProductDairy,
          };
          set({ items: updated, outletId: effectiveOutletId });
        } else {
          const newItem: CartItem = {
            productId: product._id,
            variantSku: variantSku || null,
            name: product.name,
            unit: itemUnit,
            price,
            discountedPrice,
            image,
            quantity,
            availableStock,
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
            return { ...item, quantity };
          }
          return item;
        });

        set({ items: updated });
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
        set({
          items: updated,
          outletId: updated.length === 0 ? null : state.outletId,
        });
      },

      clearCart: () => set({ items: [], outletId: null }),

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
