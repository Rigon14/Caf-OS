import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product, ProductVariant, SelectedCustomization } from '@/types';

interface CartState {
  items: CartItem[];
  tableId: string | null;
  notes: string;
  setTable: (tableId: string | null) => void;
  setNotes: (notes: string) => void;
  addItem: (product: Product, variant?: ProductVariant, customizations?: SelectedCustomization[]) => void;
  removeItem: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  clear: () => void;
  subtotal: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      tableId: null,
      notes: '',

      setTable: (tableId) => set({ tableId }),
      setNotes: (notes) => set({ notes }),

      addItem: (product, variant, customizations = []) => {
        const custExtra = customizations.reduce((s, c) => s + Number(c.priceModifier) * c.quantity, 0);
        const unitPrice = Number(product.basePrice) + Number(variant?.priceModifier ?? 0) + custExtra;
        const newItem: CartItem = {
          product,
          variant,
          quantity: 1,
          unitPrice,
          totalPrice: unitPrice,
          selectedCustomizations: customizations,
        };
        set((s) => ({ items: [...s.items, newItem] }));
      },

      removeItem: (index) =>
        set((s) => ({ items: s.items.filter((_, i) => i !== index) })),

      updateQuantity: (index, quantity) =>
        set((s) => ({
          items: s.items.map((item, i) =>
            i === index ? { ...item, quantity, totalPrice: item.unitPrice * quantity } : item
          ),
        })),

      clear: () => set({ items: [], tableId: null, notes: '' }),

      subtotal: () => get().items.reduce((s, i) => s + i.totalPrice, 0),
      itemCount: () => get().items.reduce((s, i) => s + i.quantity, 0),
    }),
    {
      name: 'cafeos-cart',
      partialize: (state) => ({
        items: state.items,
        tableId: state.tableId,
        notes: state.notes,
      }),
    }
  )
);
