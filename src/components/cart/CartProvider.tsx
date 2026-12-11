"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { productById, type Product, type Variant } from "@/data/products";
import { formatBRL, waLink } from "@/data/site";

export interface CartLine {
  key: string;
  productId: string;
  variantId: string;
  qty: number;
}

export interface ResolvedLine extends CartLine {
  product: Product;
  variant: Variant;
  total: number;
}

type Action =
  | { type: "add"; productId: string; variantId: string; qty?: number }
  | { type: "qty"; key: string; qty: number }
  | { type: "remove"; key: string }
  | { type: "clear" }
  | { type: "hydrate"; lines: CartLine[] };

function reducer(state: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case "add": {
      const key = `${action.productId}:${action.variantId}`;
      const qty = action.qty ?? 1;
      const found = state.find((l) => l.key === key);
      if (found) return state.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + qty, 20) } : l));
      return [...state, { key, productId: action.productId, variantId: action.variantId, qty }];
    }
    case "qty":
      return action.qty <= 0
        ? state.filter((l) => l.key !== action.key)
        : state.map((l) => (l.key === action.key ? { ...l, qty: Math.min(action.qty, 20) } : l));
    case "remove":
      return state.filter((l) => l.key !== action.key);
    case "clear":
      return [];
    case "hydrate":
      return action.lines;
  }
}

export interface Checkout {
  name: string;
  delivery: string;
  payment: string;
  note: string;
}

interface QuickView {
  productId: string;
  /** caixa de mídia do card — a origem da transição Flip */
  source: HTMLElement | null;
}

interface CartContextValue {
  lines: ResolvedLine[];
  count: number;
  subtotal: number;
  add: (productId: string, variantId: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  quickView: QuickView | null;
  openQuickView: (productId: string, source: HTMLElement | null) => void;
  closeQuickView: () => void;
  toast: { id: number; text: string } | null;
  notify: (text: string) => void;
  /** registra os botões de carrinho (header e dock) como destino do "voo". */
  registerCartTarget: (el: HTMLElement | null) => void;
  getCartTarget: () => HTMLElement | null;
  checkoutUrl: (c: Checkout) => string;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "adrielly:sacola:v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, []);
  const skipFirstSave = useRef(true);
  const [isOpen, setOpen] = useState(false);
  const [quickView, setQuickView] = useState<QuickView | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const targets = useRef(new Set<HTMLElement>());
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) dispatch({ type: "hydrate", lines: parsed.filter((l) => productById(l.productId)) });
      }
    } catch {
      /* armazenamento indisponível: carrinho só na memória */
    }
  }, []);

  /* salva a cada mudança — menos na primeira passada, que ainda é o
     carrinho vazio do servidor e apagaria o que estava guardado */
  useEffect(() => {
    if (skipFirstSave.current) {
      skipFirstSave.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const lines = useMemo<ResolvedLine[]>(
    () =>
      state.flatMap((l) => {
        const product = productById(l.productId);
        if (!product) return [];
        const variant = product.variants.find((v) => v.id === l.variantId) ?? product.variants[0];
        return [{ ...l, product, variant, total: product.price * l.qty }];
      }),
    [state],
  );

  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.total, 0);

  const notify = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const add = useCallback(
    (productId: string, variantId: string, qty = 1) => dispatch({ type: "add", productId, variantId, qty }),
    [],
  );

  const registerCartTarget = useCallback((el: HTMLElement | null) => {
    if (el) targets.current.add(el);
  }, []);

  const getCartTarget = useCallback(() => {
    for (const el of targets.current) {
      if (!el.isConnected) {
        targets.current.delete(el);
        continue;
      }
      const r = el.getBoundingClientRect();
      const visible = r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
      if (visible && r.bottom > 0 && r.top < window.innerHeight) return el;
    }
    return null;
  }, []);

  const checkoutUrl = useCallback(
    (c: Checkout) => {
      const rows = lines.map(
        (l) =>
          `• ${l.qty}x ${l.product.name} (${l.product.metal}${l.product.variants.length > 1 ? ` · ${l.product.optionLabel ?? "Opção"} ${l.variant.label}` : ""}) — ${formatBRL(l.total)}`,
      );
      const text = [
        "Olá, Adrielly! ✨ Montei minha sacola pelo site:",
        "",
        ...rows,
        "",
        `*Total: ${formatBRL(subtotal)}*`,
        "",
        c.name ? `Nome: ${c.name}` : null,
        `Entrega: ${c.delivery}`,
        `Pagamento: ${c.payment}`,
        c.note ? `Obs.: ${c.note}` : null,
        "",
        "Pode confirmar a disponibilidade? 💎",
      ]
        .filter((r) => r !== null)
        .join("\n");
      return waLink(text);
    },
    [lines, subtotal],
  );

  const value: CartContextValue = {
    lines,
    count,
    subtotal,
    add,
    setQty: (key, qty) => dispatch({ type: "qty", key, qty }),
    remove: (key) => dispatch({ type: "remove", key }),
    clear: () => dispatch({ type: "clear" }),
    isOpen,
    open: () => setOpen(true),
    close: () => setOpen(false),
    quickView,
    openQuickView: (productId, source) => setQuickView({ productId, source }),
    closeQuickView: () => setQuickView(null),
    toast,
    notify,
    registerCartTarget,
    getCartTarget,
    checkoutUrl,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>");
  return ctx;
}
