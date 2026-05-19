'use client';

import { create } from 'zustand';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  total: () => number;
  setOpen: (open: boolean) => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isOpen: false,
  addItem: (item) => {
    set((state) => {
      const existing = state.items.find((e) => e.productId === item.productId);
      if (existing) {
        return {
          items: state.items.map((e) =>
            e.productId === item.productId ? { ...e, quantity: e.quantity + 1 } : e
          ),
        };
      }
      return { items: [...state.items, { ...item, quantity: 1 }] };
    });
  },
  removeItem: (productId) => {
    set((state) => ({ items: state.items.filter((e) => e.productId !== productId) }));
  },
  updateQuantity: (productId, quantity) => {
    set((state) => ({
      items: state.items
        .map((e) => (e.productId === productId ? { ...e, quantity } : e))
        .filter((e) => e.quantity > 0),
    }));
  },
  clear: () => set({ items: [] }),
  total: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  setOpen: (open) => set({ isOpen: open }),
}));
