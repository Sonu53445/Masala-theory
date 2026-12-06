"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface SpiceSprite {
  src: string;
  className: string;
  speedY: number;
  rotate: number;
  size: number;
}

const SPICE_SPRITES: SpiceSprite[] = [
  {
    src: "/spices/chilli.png",
    className: "top-[18%] left-[3%] hidden md:block opacity-75",
    speedY: -130,
    rotate: 22,
    size: 92,
  },
  {
    src: "/spices/star-anise.png",
    className: "top-[24%] right-[4%] opacity-70",
    speedY: -90,
    rotate: -35,
    size: 84,
  },
  {
    src: "/spices/coriander.png",
    className: "top-[38%] left-[5%] opacity-70",
    speedY: -150,
    rotate: 18,
    size: 96,
  },
  {
    src: "/spices/onion.png",
    className: "top-[47%] right-[3%] hidden sm:block opacity-65",
    speedY: -115,
    rotate: -24,
    size: 108,
  },
  {
    src: "/spices/cardamom.png",
    className: "top-[61%] left-[4%] hidden md:block opacity-75",
    speedY: -110,
    rotate: 28,
    size: 82,
  },
  {
    src: "/spices/utensil.png",
    className: "top-[74%] right-[5%] hidden lg:block opacity-60",
    speedY: -145,
    rotate: -18,
    size: 112,
  },
  {
    src: "/spices/chilli.png",
    className: "top-[86%] left-[6%] opacity-65",
    speedY: -95,
    rotate: -25,
    size: 80,
  },
];

export default function ParallaxSpices() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const items = gsap.utils.toArray<HTMLElement>("[data-spice-float]");
        items.forEach((el) => {
          const speed = Number(el.dataset.speed ?? -100);
          const rot = Number(el.dataset.rotate ?? 15);
          gsap.to(el, {
            y: speed,
            rotation: rot,
            ease: "none",
            scrollTrigger: {
              trigger: document.body,
              start: "top top",
              end: "bottom bottom",
              scrub: 1.2,
            },
          });
        });
      }, containerRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      {SPICE_SPRITES.map((sprite, idx) => (
        <img
          key={`${sprite.src}-${idx}`}
          src={sprite.src}
          alt=""
          width={sprite.size}
          height={sprite.size}
          data-spice-float
          data-speed={sprite.speedY}
          data-rotate={sprite.rotate}
          loading="lazy"
          className={`absolute will-change-transform drop-shadow-md ${sprite.className}`}
          style={{ width: sprite.size, height: sprite.size }}
        />
      ))}
    </div>
  );
}
