"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE_CONFIG } from "@/data/site";

export default function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-story-text]", {
          y: 36,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        });

        gsap.fromTo(
          "[data-story-reveal]",
          { clipPath: "inset(14% 0% 14% 0% round 24px)", scale: 1.08, opacity: 0.6 },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            scale: 1,
            opacity: 1,
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "[data-story-reveal]",
              start: "top 80%",
            },
          }
        );
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="relative z-20 bg-espresso px-5 py-24 text-cream md:px-8 md:py-32"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12">
        <div data-story-text className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
            {SITE_CONFIG.story.eyebrow}
          </p>
          <h2
            id="story-heading"
            className="mt-3 font-display text-4xl leading-tight text-cream sm:text-5xl"
          >
            {SITE_CONFIG.story.heading}
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-cream/90 sm:text-xl">
            {SITE_CONFIG.story.quote}
          </p>
          <p className="mt-4 text-base leading-relaxed text-cream/70">
            {SITE_CONFIG.story.detail}
          </p>
          <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-cream/20 bg-cream/5 px-5 py-2.5 text-sm text-cream/90">
            <span className="h-2.5 w-2.5 rounded-full bg-terracotta" />
            <span>{SITE_CONFIG.foodType} Kitchen</span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            data-story-reveal
            className="overflow-hidden rounded-3xl border border-cream/15 shadow-2xl"
          >
            <img
              src={SITE_CONFIG.story.image}
              alt={SITE_CONFIG.story.imageAlt}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
