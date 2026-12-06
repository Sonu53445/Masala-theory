"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { GALLERY_ITEMS } from "@/data/site";

export default function GallerySection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-gallery-card]", {
          y: 36,
          opacity: 0,
          stagger: 0.09,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex]);

  const activeItem = selectedIndex !== null ? GALLERY_ITEMS[selectedIndex] : null;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      aria-labelledby="gallery-heading"
      className="relative z-20 px-4 py-16 sm:px-6 sm:py-20 md:px-8 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
            From the Kitchen
          </p>
          <h2
            id="gallery-heading"
            className="mt-3 font-display text-3xl text-espresso sm:text-4xl md:text-5xl"
          >
            A glimpse at our table
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:mt-12 sm:gap-5 lg:grid-cols-3">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              data-gallery-card
              onClick={() => setSelectedIndex(idx)}
              className="group relative overflow-hidden rounded-2xl border border-espresso/10 bg-cream-soft text-left shadow-sm transition-transform duration-300 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-terracotta sm:rounded-3xl"
              aria-label={`Open ${item.caption} in lightbox`}
            >
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-3 sm:px-5 sm:py-4">
                <span className="truncate text-xs font-medium text-espresso sm:text-base">{item.caption}</span>
                <Expand className="h-3.5 w-3.5 shrink-0 text-terracotta transition-transform group-hover:scale-110 sm:h-4 sm:w-4" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption}
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/85 p-4 backdrop-blur-sm"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-cream shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 text-espresso shadow-md hover:bg-terracotta hover:text-cream"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="aspect-square max-h-[70vh] w-full bg-espresso/5">
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="font-display text-lg text-espresso">{activeItem.caption}</p>
                <p className="text-sm text-espresso/70">{activeItem.alt}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setSelectedIndex(
                      (selectedIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                    )
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 bg-cream-soft text-espresso hover:border-terracotta hover:text-terracotta"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() =>
                    setSelectedIndex((selectedIndex + 1) % GALLERY_ITEMS.length)
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 bg-cream-soft text-espresso hover:border-terracotta hover:text-terracotta"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
