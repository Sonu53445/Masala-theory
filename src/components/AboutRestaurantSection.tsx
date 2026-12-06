"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flame, Sparkles, UtensilsCrossed } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    label: "Freshly Ground Masalas",
  },
  {
    icon: Flame,
    label: "Clay Tandoor & Slow Handi",
  },
  {
    icon: UtensilsCrossed,
    label: `${SITE_CONFIG.foodType} Kitchen`,
  },
];

export default function AboutRestaurantSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-about-reveal]", {
          y: 36,
          opacity: 0,
          stagger: 0.14,
          duration: 0.8,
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

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative z-20 bg-cream-soft/75 px-4 py-16 sm:px-6 sm:py-20 md:px-8 md:py-28"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 sm:gap-12 lg:grid-cols-12">
        {/* Large Round Plate on Left (exact same design frame) */}
        <div data-about-reveal className="flex justify-center lg:col-span-5">
          <div className="plate-frame h-52 w-52 overflow-hidden rounded-full p-2 sm:h-72 sm:w-72 lg:h-[360px] lg:w-[360px]">
            <img
              src={SITE_CONFIG.reviewsDishImage}
              alt={SITE_CONFIG.reviewsDishAlt}
              loading="lazy"
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        </div>

        {/* Restaurant Story Card on Right (exact same card style) */}
        <div data-about-reveal className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
            {SITE_CONFIG.story.eyebrow}
          </p>
          <h2
            id="about-heading"
            className="mt-3 font-display text-3xl text-espresso sm:text-4xl md:text-5xl"
          >
            About {SITE_CONFIG.name}
          </h2>

          <div className="soft-card mt-6 rounded-3xl border border-espresso/10 bg-cream p-5 sm:mt-8 sm:p-8 md:p-10">
            <p className="font-display text-xl leading-snug text-terracotta sm:text-2xl">
              &ldquo;{SITE_CONFIG.story.quote}&rdquo;
            </p>

            <p className="mt-5 text-base leading-relaxed text-espresso/85 sm:text-lg">
              {SITE_CONFIG.story.detail}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-espresso/75 sm:text-base">
              At {SITE_CONFIG.name}, every plate is built from scratch — from
              stone-pounded spice blends and smoky tandoori skewers to saffron-scented
              biryani and traditional slow-reduced mithai, served daily ({SITE_CONFIG.hours}).
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-espresso/10 pt-6">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-espresso/12 bg-cream-soft px-3.5 py-1.5 text-xs font-semibold text-espresso"
                >
                  <Icon className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
