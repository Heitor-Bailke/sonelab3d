import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Product } from "./products";

export type CartItem = { product: Product; color: string; qty: number };
type Ctx = { items: CartItem[]; add: (p: Product, color: string, qty: number) => void; setQty: (i: number, q: number) => void; remove: (i: number) => void; open: boolean; setOpen: (o: boolean) => void; count: number; total: number };
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const value = useMemo<Ctx>(() => ({
    items, open, setOpen,
    add: (product, color, qty) => setItems((cur) => {
      const i = cur.findIndex((c) => c.product.id === product.id && c.color === color);
      if (i < 0) return [...cur, { product, color, qty }];
      return cur.map((c, k) => (k === i ? { ...c, qty: c.qty + qty } : c));
    }),
    setQty: (i, q) => setItems((cur) => cur.map((c, k) => (k === i ? { ...c, qty: Math.max(1, q) } : c))),
    remove: (i) => setItems((cur) => cur.filter((_, k) => k !== i)),
    count: items.reduce((s, c) => s + c.qty, 0),
    total: items.reduce((s, c) => s + c.qty * c.product.price, 0),
  }), [items, open]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart fora do CartProvider");
  return c;
}
