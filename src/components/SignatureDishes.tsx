"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SIGNATURE_SHOWCASE } from "@/data/menu";
import VegMark from "./VegMark";

const POSITION_CLASSES: Record<string, string> = {
  "top-left": "lg:absolute lg:top-6 lg:left-0 lg:max-w-[260px]",
  "top-right": "lg:absolute lg:top-10 lg:right-0 lg:max-w-[260px]",
  "bottom-left": "lg:absolute lg:bottom-8 lg:left-4 lg:max-w-[260px]",
  "bottom-right": "lg:absolute lg:bottom-4 lg:right-4 lg:max-w-[260px]",
};

export default function SignatureDishes() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-sig-center]", {
          scale: 0.88,
          rotation: -8,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        });

        gsap.from("[data-sig-card]", {
          y: 44,
          opacity: 0,
          stagger: 0.12,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="signature-heading"
      className="relative z-20 overflow-hidden bg-cream-soft/70 px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
            {SIGNATURE_SHOWCASE.eyebrow}
          </p>
          <h2
            id="signature-heading"
            className="mt-3 font-display text-3xl leading-tight text-espresso sm:text-4xl md:text-5xl"
          >
            {SIGNATURE_SHOWCASE.heading}
          </h2>
        </div>

        <div className="relative mt-14 flex flex-col items-center gap-8 lg:min-h-[540px] lg:justify-center">
          {/* Center Hero Plate */}
          <div
            data-sig-center
            className="relative z-10 flex flex-col items-center text-center"
          >
            <div className="plate-frame h-56 w-56 overflow-hidden rounded-full p-2 transition-transform duration-500 hover:scale-[1.03] sm:h-72 sm:w-72 md:h-80 md:w-80 lg:h-96 lg:w-96">
              <img
                src={SIGNATURE_SHOWCASE.centerDish.image}
                alt={SIGNATURE_SHOWCASE.centerDish.alt}
                loading="lazy"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
            <div className="mt-5 max-w-xs">
              <h3 className="font-display text-xl text-espresso sm:text-2xl">
                {SIGNATURE_SHOWCASE.centerDish.name}
              </h3>
              <p className="mt-1.5 text-sm text-espresso/75">
                {SIGNATURE_SHOWCASE.centerDish.description}
              </p>
            </div>
          </div>

          {/* Floating Cards Around Center Dish */}
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:contents">
            {SIGNATURE_SHOWCASE.floatingCards.map((card) => (
              <article
                key={card.id}
                data-sig-card
                className={`soft-card z-20 h-full rounded-3xl border border-espresso/10 bg-cream/95 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-terracotta/40 lg:h-auto ${POSITION_CLASSES[card.position]}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <VegMark isVeg={card.isVeg} />
                    <h3 className="font-display text-base text-espresso sm:text-lg">
                      {card.title}
                    </h3>
                  </div>
                  <span className="text-base font-bold text-terracotta">
                    ₹{card.priceInr}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-espresso/75">
                  {card.subtitle}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
