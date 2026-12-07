"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Menu", href: "#menu" },
  { label: "Order", href: "#order" },
  { label: "About", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = Math.max(0, window.scrollY);

    const onScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      setScrolled(currentY > 24);

      if (currentY <= 48) {
        setHidden(false);
        lastScrollYRef.current = currentY;
        return;
      }

      const delta = currentY - lastScrollYRef.current;
      if (Math.abs(delta) < 8) return;

      if (delta > 0 && currentY > 88) {
        setHidden(true);
      } else if (delta < 0) {
        setHidden(false);
      }

      lastScrollYRef.current = currentY;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const isHeaderHidden = hidden && !menuOpen;

  return (
    <header
      onFocusCapture={() => setHidden(false)}
      className={`fixed inset-x-0 top-0 z-50 will-change-transform transition-all duration-300 ease-out ${
        isHeaderHidden
          ? "-translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      } ${
        scrolled
          ? "bg-cream/92 shadow-sm backdrop-blur-md border-b border-espresso/10"
          : "bg-cream/75 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 md:px-6 lg:px-8 md:py-4">
        <a
          href="#home"
          className="font-display whitespace-nowrap text-base tracking-wide text-espresso sm:text-lg lg:text-xl"
        >
          {SITE_CONFIG.name.toUpperCase()}
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center md:flex md:gap-4 lg:gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-xs font-medium text-espresso/85 transition-colors hover:text-terracotta lg:text-sm"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#book"
            className="whitespace-nowrap rounded-full bg-terracotta px-4 py-2 text-xs font-semibold text-cream shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:bg-terracotta-dark lg:px-5 lg:py-2.5 lg:text-sm"
          >
            Book a Table
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-espresso/15 bg-cream-soft text-espresso md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-espresso/10 bg-cream px-5 pb-6 pt-4 shadow-lg md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-medium text-espresso transition-colors hover:bg-cream-deep/60 hover:text-terracotta"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#book"
              onClick={() => setMenuOpen(false)}
              className="mt-2 rounded-full bg-terracotta px-5 py-3 text-center text-base font-semibold text-cream shadow-sm transition-colors hover:bg-terracotta-dark"
            >
              Book a Table
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
