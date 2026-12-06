"use client";

import { MouseEvent, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExternalLink, Star } from "lucide-react";
import {
  CustomerReview,
  GOOGLE_REVIEW_LINK,
  OVERALL_RATING,
  RATING_CATEGORIES,
  REVIEWS,
  SECTION_COPY,
  SHOW_SAMPLE_PREVIEW,
} from "@/data/reviews";

function ReviewCard({ review }: { review: CustomerReview }) {
  const cardRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 12;
    const rotateX = (0.5 - py) * 12;

    el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    if (glowRef.current) {
      glowRef.current.style.opacity = "1";
      glowRef.current.style.background = `radial-gradient(240px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(230, 177, 92, 0.22), rgba(180, 83, 42, 0.08) 45%, transparent 75%)`;
    }
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.style.transform = "";
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex w-[82vw] max-w-[300px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-cream/15 bg-cream/[0.07] p-5 text-left shadow-[0_14px_38px_rgba(0,0,0,0.28)] backdrop-blur-md transition-[transform,border-color] duration-200 ease-out hover:border-[#E6B15C]/50 sm:w-[330px] sm:max-w-none sm:p-6"
    >
      {/* Dynamic cursor glow overlay */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1" aria-label={`${review.stars} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`h-4 w-4 ${
                  idx < review.stars
                    ? "fill-[#E6B15C] text-[#E6B15C]"
                    : "text-cream/25"
                }`}
                aria-hidden="true"
              />
            ))}
          </div>

          {review.isSample && (
            <span className="rounded-full border border-[#E6B15C]/40 bg-[#E6B15C]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F4D08A]">
              Sample
            </span>
          )}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-cream/90 sm:text-[15px]">
          &ldquo;{review.text}&rdquo;
        </p>
      </div>

      <div className="relative z-10 mt-6 border-t border-cream/12 pt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-sm text-cream">{review.name}</p>
            <p className="mt-0.5 text-xs text-[#E6B15C]">
              Ordered: {review.dishOrdered}
            </p>
          </div>
          <span className="rounded-full bg-cream/10 px-2.5 py-1 text-[11px] font-medium text-cream/80">
            {review.source}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function RatingsReviewsSection() {
  const hasRealReviews = REVIEWS.some((r) => !r.isSample);
  const sectionRef = useRef<HTMLElement>(null);
  const [displayScore, setDisplayScore] = useState(OVERALL_RATING.score.toFixed(1));
  const [linkNote, setLinkNote] = useState(false);

  const hasValidGoogleUrl = /^https?:\/\//i.test(GOOGLE_REVIEW_LINK);

  useEffect(() => {
    if (!hasRealReviews && !SHOW_SAMPLE_PREVIEW) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // 1. Huge rating count-up
        const counter = { val: 0 };
        gsap.to(counter, {
          val: OVERALL_RATING.score,
          duration: 1.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: "[data-rating-summary]",
            start: "top 82%",
            once: true,
          },
          onUpdate: () => setDisplayScore(counter.val.toFixed(1)),
        });

        // 2. Five gold stars filling one by one
        gsap.fromTo(
          "[data-star-fill]",
          { width: "0%" },
          {
            width: "100%",
            duration: 0.35,
            stagger: 0.16,
            ease: "power2.out",
            scrollTrigger: {
              trigger: "[data-rating-summary]",
              start: "top 82%",
              once: true,
            },
          }
        );

        // 3. Animated category bars
        gsap.fromTo(
          "[data-rating-bar]",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.95,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "[data-rating-bars]",
              start: "top 84%",
              once: true,
            },
          }
        );

        // 4. Slow scroll-scrubbed rotation on top-view dish PNG
        gsap.to("[data-rotating-dish]", {
          rotation: 120,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });

        // 5. Floating spices around dish
        gsap.utils.toArray<HTMLElement>("[data-dish-spice]").forEach((el) => {
          const yOffset = Number(el.dataset.y ?? -40);
          const rotOffset = Number(el.dataset.rot ?? 25);
          gsap.to(el, {
            y: yOffset,
            rotation: rotOffset,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          });
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [hasRealReviews]);

  if (!hasRealReviews && !SHOW_SAMPLE_PREVIEW) {
    return null;
  }

  const singleTrackHalf = [...REVIEWS, ...REVIEWS];

  return (
    <section
      id="reviews"
      ref={sectionRef}
      aria-labelledby="ratings-reviews-heading"
      className="relative z-20 overflow-hidden bg-espresso py-16 text-cream sm:py-20 md:py-28"
    >
      {/* Subtle warm radial glow in dark espresso backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[720px] -translate-x-1/2 rounded-full bg-terracotta/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Heading, Count-up Score, 5 Filling Gold Stars, Category Bars, Google CTA */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
                {SECTION_COPY.eyebrow}
              </p>
              {OVERALL_RATING.isSample && (
                <span className="rounded-full border border-[#E6B15C]/40 bg-[#E6B15C]/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#F4D08A]">
                  Sample Preview
                </span>
              )}
            </div>

            <h2
              id="ratings-reviews-heading"
              className="mt-3 font-display text-4xl leading-tight text-cream sm:text-5xl"
            >
              {SECTION_COPY.heading}
            </h2>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-cream/75">
              {SECTION_COPY.subtext}
            </p>

            {/* Huge Rating Number + 5 Gold Stars Filling Sequentially */}
            <div
              data-rating-summary
              className="mt-8 flex flex-wrap items-center gap-6 rounded-3xl border border-cream/12 bg-cream/[0.04] p-6 backdrop-blur-sm"
            >
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-6xl leading-none text-[#E6B15C] sm:text-7xl">
                  {displayScore}
                </span>
                <span className="text-lg font-medium text-cream/55">
                  / {OVERALL_RATING.outOf}
                </span>
              </div>

              <div>
                <div
                  className="flex items-center gap-1.5"
                  aria-label={`${OVERALL_RATING.score} out of ${OVERALL_RATING.outOf} stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="relative h-6 w-6">
                      <Star
                        className="h-6 w-6 text-cream/20"
                        aria-hidden="true"
                      />
                      <div
                        data-star-fill
                        className="absolute inset-y-0 left-0 overflow-hidden"
                        style={{ width: "100%" }}
                      >
                        <Star
                          className="h-6 w-6 shrink-0 fill-[#E6B15C] text-[#E6B15C]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-cream/65">
                  {OVERALL_RATING.sampleNote}
                </p>
              </div>
            </div>

            {/* Animated Bars: Food, Service, Ambience, Value */}
            <div data-rating-bars className="mt-8 space-y-4">
              {RATING_CATEGORIES.map((cat) => (
                <div key={cat.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-cream/90">{cat.label}</span>
                    <span className="font-semibold text-[#E6B15C]">
                      {cat.score.toFixed(1)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-cream/10">
                    <div
                      data-rating-bar
                      className="h-full origin-left rounded-full bg-gradient-to-r from-terracotta to-[#E6B15C]"
                      style={{ width: `${cat.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Rate us on Google CTA */}
            <div className="mt-9">
              {hasValidGoogleUrl ? (
                <a
                  href={GOOGLE_REVIEW_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full bg-terracotta px-6 py-3.5 text-sm font-semibold text-cream shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#C96136]"
                >
                  <span>{SECTION_COPY.ctaLabel}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <div>
                  <button
                    type="button"
                    onClick={() => setLinkNote((prev) => !prev)}
                    className="inline-flex items-center gap-2.5 rounded-full bg-terracotta px-6 py-3.5 text-sm font-semibold text-cream shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#C96136]"
                  >
                    <span>{SECTION_COPY.ctaLabel}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {linkNote && (
                    <p className="mt-2.5 text-xs text-[#F4D08A]">
                      Set <code>GOOGLE_REVIEW_LINK</code> in{" "}
                      <code>src/data/reviews.ts</code> to your Google review URL.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Large Rotating Top-View Dish PNG + Floating Spices */}
          <div className="relative flex items-center justify-center py-6 lg:col-span-6">
            {/* Warm golden halo behind rotating plate */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#E6B15C]/15 blur-3xl sm:h-96 sm:w-96"
            />

            {/* Floating spice PNGs */}
            <img
              src="/spices/star-anise.png"
              alt=""
              aria-hidden="true"
              loading="lazy"
              data-dish-spice
              data-y="-36"
              data-rot="32"
              className="pointer-events-none absolute left-2 top-2 z-20 h-12 w-12 drop-shadow-xl sm:left-8 sm:top-4 sm:h-20 sm:w-20"
            />
            <img
              src="/spices/chilli.png"
              alt=""
              aria-hidden="true"
              loading="lazy"
              data-dish-spice
              data-y="42"
              data-rot="-28"
              className="pointer-events-none absolute right-2 top-4 z-20 h-12 w-12 drop-shadow-xl sm:right-8 sm:top-8 sm:h-20 sm:w-20"
            />
            <img
              src="/spices/cardamom.png"
              alt=""
              aria-hidden="true"
              loading="lazy"
              data-dish-spice
              data-y="-28"
              data-rot="-22"
              className="pointer-events-none absolute bottom-4 left-3 z-20 h-11 w-11 drop-shadow-xl sm:bottom-6 sm:left-10 sm:h-16 sm:w-16"
            />
            <img
              src="/spices/coriander.png"
              alt=""
              aria-hidden="true"
              loading="lazy"
              data-dish-spice
              data-y="32"
              data-rot="24"
              className="pointer-events-none absolute bottom-2 right-3 z-20 h-12 w-12 drop-shadow-xl sm:bottom-4 sm:right-10 sm:h-20 sm:w-20"
            />

            <div className="relative z-10 h-56 w-56 sm:h-72 sm:w-72 md:h-80 md:w-80 lg:h-[380px] lg:w-[380px]">
              <img
                src={SECTION_COPY.topDish.src}
                alt={SECTION_COPY.topDish.alt}
                loading="lazy"
                data-rotating-dish
                className="h-full w-full object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.55)] will-change-transform"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Review Cards: Mobile 1-Row Swipe Carousel / Desktop 2-Row Endless Opposite Marquee */}
      <div className="mt-16 md:mt-20">
        {/* Mobile: single horizontal swipe row */}
        <div
          aria-label="Guest reviews"
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:hidden"
        >
          {REVIEWS.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>

        {/* Tablet & Desktop: single endless scrolling row, pausing on hover */}
        <div className="hidden md:block">
          <div className="marquee-row overflow-hidden py-2">
            <div className="animate-marquee-left flex w-max gap-5 will-change-transform">
              {[...singleTrackHalf, ...singleTrackHalf].map((review, idx) => (
                <ReviewCard key={`r1-${review.id}-${idx}`} review={review} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
