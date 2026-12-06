"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  DishExtra,
  DishPortion,
  getDishPrice,
  MenuItem,
  ORDER_SETTINGS,
} from "@/data/menu";

export interface CartItem {
  lineKey: string;
  dishId: string;
  name: string;
  image: string;
  isVeg: boolean;
  portion?: DishPortion;
  basePriceInr: number;
  extras: DishExtra[];
  unitPriceInr: number;
  quantity: number;
}

interface FlyingDish {
  id: number;
  src: string;
  fromX: number;
  fromY: number;
  fromSize: number;
  toX: number;
  toY: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  grandTotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  badgePulseKey: number;
  bagButtonRef: React.RefObject<HTMLButtonElement | null>;
  addItem: (
    dish: MenuItem,
    extras?: DishExtra[],
    sourceRect?: DOMRect | null,
    portion?: DishPortion
  ) => void;
  updateQuantity: (lineKey: string, delta: number) => void;
  removeItem: (lineKey: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "masala-theory-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [badgePulseKey, setBadgePulseKey] = useState(0);
  const [flyingDishes, setFlyingDishes] = useState<FlyingDish[]>([]);
  const bagButtonRef = useRef<HTMLButtonElement | null>(null);
  const reduceMotion = useReducedMotion();

  // Restore saved cart after page refresh without synchronous setState in effect
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CartItem[];
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch {
        // Ignore malformed localStorage state
      } finally {
        setHydrated(true);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, hydrated]);

  const triggerFly = useCallback(
    (src: string, sourceRect?: DOMRect | null) => {
      if (reduceMotion || !sourceRect || !bagButtonRef.current) {
        setBadgePulseKey((k) => k + 1);
        return;
      }

      const bagRect = bagButtonRef.current.getBoundingClientRect();
      const id = Date.now() + Math.random();
      const fromSize = Math.min(110, Math.max(68, sourceRect.width * 0.42));

      setFlyingDishes((prev) => [
        ...prev,
        {
          id,
          src,
          fromX: sourceRect.left + sourceRect.width / 2 - fromSize / 2,
          fromY: sourceRect.top + sourceRect.height / 2 - fromSize / 2,
          fromSize,
          toX: bagRect.left + bagRect.width / 2 - 20,
          toY: bagRect.top + bagRect.height / 2 - 20,
        },
      ]);

      window.setTimeout(() => {
        setFlyingDishes((prev) => prev.filter((d) => d.id !== id));
        setBadgePulseKey((k) => k + 1);
      }, 540);
    },
    [reduceMotion]
  );

  const addItem = useCallback(
    (
      dish: MenuItem,
      extras: DishExtra[] = [],
      sourceRect?: DOMRect | null,
      portion: DishPortion = "full"
    ) => {
      const resolvedPortion: DishPortion =
        dish.supportsHalf && portion === "half" ? "half" : "full";
      const basePriceInr = getDishPrice(dish, resolvedPortion);
      const sortedExtras = [...extras].sort((a, b) => a.id.localeCompare(b.id));
      const extrasKey = sortedExtras.map((e) => e.id).join("+");
      const lineKey = `${dish.id}::${resolvedPortion}::${extrasKey}`;
      const extrasTotal = sortedExtras.reduce((sum, e) => sum + e.priceInr, 0);
      const unitPriceInr = basePriceInr + extrasTotal;

      setItems((prev) => {
        const existing = prev.find((i) => i.lineKey === lineKey);
        if (existing) {
          return prev.map((i) =>
            i.lineKey === lineKey ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [
          ...prev,
          {
            lineKey,
            dishId: dish.id,
            name: dish.name,
            image: dish.image,
            isVeg: dish.isVeg,
            portion: dish.supportsHalf ? resolvedPortion : undefined,
            basePriceInr,
            extras: sortedExtras,
            unitPriceInr,
            quantity: 1,
          },
        ];
      });

      triggerFly(dish.image, sourceRect);
    },
    [triggerFly]
  );

  const updateQuantity = useCallback((lineKey: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.lineKey === lineKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((lineKey: string) => {
    setItems((prev) => prev.filter((item) => item.lineKey !== lineKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPriceInr * item.quantity,
      0
    );
    const taxAmount = Math.round((subtotal * ORDER_SETTINGS.taxPercent) / 100);
    const deliveryFee = subtotal > 0 ? ORDER_SETTINGS.deliveryFeeInr : 0;
    const grandTotal = subtotal + taxAmount + deliveryFee;
    return { totalCount, subtotal, taxAmount, deliveryFee, grandTotal };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...totals,
        isCartOpen,
        setIsCartOpen,
        badgePulseKey,
        bagButtonRef,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}

      {/* Flying Dish to Bag Portal */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      >
        <AnimatePresence>
          {flyingDishes.map((fly) => (
            <motion.img
              key={fly.id}
              src={fly.src}
              alt=""
              initial={{
                position: "fixed",
                left: fly.fromX,
                top: fly.fromY,
                width: fly.fromSize,
                height: fly.fromSize,
                opacity: 0.95,
                scale: 1,
                rotate: 0,
              }}
              animate={{
                left: fly.toX,
                top: fly.toY,
                width: 40,
                height: 40,
                opacity: 0.35,
                scale: 0.55,
                rotate: 160,
              }}
              exit={{ opacity: 0, scale: 0.2 }}
              transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-full object-contain drop-shadow-xl"
            />
          ))}
        </AnimatePresence>
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
