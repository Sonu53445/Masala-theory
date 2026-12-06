"use client";

import { Home, MapPin, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function MobileBottomBar() {
  const { totalCount } = useCart();

  return (
    <nav
      aria-label="Mobile app navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-espresso/12 bg-cream/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        <a
          href="#home"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold text-espresso/80 hover:text-terracotta"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Home</span>
        </a>

        <a
          href="#menu"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold text-espresso/80 hover:text-terracotta"
        >
          <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
          <span>Menu</span>
        </a>

        <a
          href="#order"
          className="relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold text-espresso/80 hover:text-terracotta"
        >
          <span className="relative">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {totalCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-bold text-cream">
                {totalCount}
              </span>
            )}
          </span>
          <span>Order</span>
        </a>

        <a
          href="#contact"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold text-espresso/80 hover:text-terracotta"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span>Contact</span>
        </a>
      </div>
    </nav>
  );
}
