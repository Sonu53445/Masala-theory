"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import VegMark from "./VegMark";

function AnimatedRupees({ value }: { value: number }) {
  const [displayed, setDisplayed] = useState(value);
  const prevRef = useRef(value);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      prevRef.current = value;
      return;
    }
    const startVal = prevRef.current;
    const diff = value - startVal;
    if (diff === 0) return;

    const startTime = performance.now();
    const duration = 280;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayed(Math.round(startVal + diff * eased));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        prevRef.current = value;
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduceMotion]);

  return <>₹{reduceMotion ? value : displayed}</>;
}

export default function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    badgePulseKey,
    bagButtonRef,
    updateQuantity,
    removeItem,
  } = useCart();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  const handleCheckout = () => {
    setIsCartOpen(false);
    const el = document.querySelector("#order");
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <>
      {/* Floating Bag Button */}
      <button
        ref={bagButtonRef}
        type="button"
        onClick={() => setIsCartOpen(true)}
        aria-label={`Open My Order bag (${totalCount} items)`}
        className="fixed bottom-20 right-4 z-40 inline-flex h-14 items-center gap-2.5 rounded-full bg-espresso px-5 text-cream shadow-[0_14px_34px_rgba(43,23,16,0.35)] transition-transform hover:scale-105 md:bottom-6 md:right-6"
      >
        <ShoppingBag className="h-5 w-5 text-[#E6B15C]" aria-hidden="true" />
        <span className="text-sm font-semibold">Bag</span>
        <motion.span
          key={badgePulseKey}
          initial={reduceMotion ? false : { scale: 0.7 }}
          animate={reduceMotion ? undefined : { scale: [1, 1.35, 1] }}
          transition={{ type: "spring", stiffness: 420, damping: 16 }}
          className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-terracotta px-1.5 text-xs font-bold text-cream"
        >
          {totalCount}
        </motion.span>
      </button>

      {/* Slide-over Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="My Order"
            className="fixed inset-0 z-[60] flex justify-end"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-espresso/60 backdrop-blur-xs"
            />

            {/* Drawer Panel */}
            <motion.aside
              initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
              animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
              transition={
                reduceMotion
                  ? { duration: 0.15 }
                  : { type: "spring", stiffness: 280, damping: 30 }
              }
              className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream text-espresso shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-espresso/12 px-6 py-5">
                <div>
                  <h2 className="font-display text-2xl text-espresso">My Order</h2>
                  <p className="text-xs text-espresso/65">
                    {totalCount} {totalCount === 1 ? "item" : "items"} selected
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Close My Order"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 bg-cream-soft text-espresso hover:border-terracotta hover:text-terracotta"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                {items.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <ShoppingBag
                      className="h-12 w-12 text-terracotta/45"
                      aria-hidden="true"
                    />
                    <p className="mt-4 font-display text-lg text-espresso">
                      Your plate is empty
                    </p>
                    <p className="mt-1.5 max-w-xs text-sm text-espresso/65">
                      Explore Starters, Mains, or Desserts and add your favorites.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    <AnimatePresence initial={false}>
                      {items.map((item) => (
                        <motion.li
                          key={item.lineKey}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          className="flex gap-3.5 rounded-2xl border border-espresso/10 bg-cream-soft p-3.5"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-16 w-16 shrink-0 rounded-full object-contain"
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <VegMark isVeg={item.isVeg} />
                                <h3 className="truncate font-display text-sm text-espresso">
                                  {item.name}
                                </h3>
                                {item.portion && (
                                  <span className="rounded-full bg-terracotta/12 px-2 py-0.5 text-[10px] font-semibold text-terracotta">
                                    {item.portion === "half" ? "Half" : "Full"}
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => removeItem(item.lineKey)}
                                aria-label={`Remove ${item.name}`}
                                className="text-espresso/45 transition-colors hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            {item.extras.length > 0 && (
                              <p className="mt-1 text-xs text-espresso/65">
                                + {item.extras.map((e) => e.name).join(", ")}
                              </p>
                            )}

                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-sm font-bold text-terracotta">
                                ₹{item.unitPriceInr * item.quantity}
                              </span>

                              <div className="inline-flex items-center gap-2 rounded-full border border-espresso/15 bg-cream px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.lineKey, -1)}
                                  aria-label={`Decrease ${item.name} quantity`}
                                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-espresso hover:bg-cream-deep"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="min-w-4 text-center text-xs font-bold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.lineKey, 1)}
                                  aria-label={`Increase ${item.name} quantity`}
                                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-espresso hover:bg-cream-deep"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="border-t border-espresso/12 bg-cream-soft px-6 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-espresso/75">
                    Subtotal
                  </span>
                  <span className="font-display text-2xl text-espresso">
                    <AnimatedRupees value={subtotal} />
                  </span>
                </div>

                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={handleCheckout}
                  className="mt-4 w-full rounded-full bg-terracotta px-6 py-4 text-base font-semibold text-cream shadow-md transition-colors hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Checkout
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
