"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  PanInfo,
  useReducedMotion,
} from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import {
  DishExtra,
  DishPortion,
  getDishPrice,
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuCategory,
} from "@/data/menu";
import { useCart } from "@/context/CartContext";
import VegMark from "./VegMark";

type SheetMode = "closed" | "ingredients" | "extras";

export default function MenuSection() {
  const [activeTab, setActiveTab] = useState<MenuCategory>("mains");
  const [dishIndex, setDishIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [portion, setPortion] = useState<DishPortion>("full");
  const [sheetMode, setSheetMode] = useState<SheetMode>("closed");
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const plateRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const { addItem } = useCart();
  const reduceMotion = useReducedMotion();

  const dishes = useMemo(
    () => MENU_ITEMS.filter((item) => item.category === activeTab),
    [activeTab]
  );
  const safeIndex = Math.min(dishIndex, Math.max(0, dishes.length - 1));
  const activeDish = dishes[safeIndex];

  const stepDish = useCallback(
    (delta: number) => {
      const count = dishes.length;
      if (count <= 1) return;
      setDirection(delta > 0 ? 1 : -1);
      setDishIndex((prev) => (prev + delta + count) % count);
      setPortion("full");
      setSheetMode("closed");
      setSelectedExtraIds([]);
    },
    [dishes]
  );

  const handleTabChange = (cat: MenuCategory) => {
    setActiveTab(cat);
    setDirection(1);
    setDishIndex(0);
    setPortion("full");
    setSheetMode("closed");
    setSelectedExtraIds([]);
  };

  // Keyboard navigation inside showcase
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const el = sectionRef.current;
      if (!el || !el.contains(document.activeElement)) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepDish(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepDish(1);
      } else if (e.key === "Escape" && sheetMode !== "closed") {
        setSheetMode("closed");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepDish, sheetMode]);

  const handlePlateDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y < -55 && Math.abs(info.offset.y) > Math.abs(info.offset.x)) {
      setSheetMode("ingredients");
      return;
    }
    if (info.offset.x < -50 || info.velocity.x < -300) {
      stepDish(1);
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      stepDish(-1);
    }
  };

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedExtras: DishExtra[] = activeDish.extras.filter((e) =>
    selectedExtraIds.includes(e.id)
  );
  const activePortion: DishPortion = activeDish.supportsHalf ? portion : "full";
  const activeBasePrice = getDishPrice(activeDish, activePortion);
  const halfPrice = getDishPrice(activeDish, "half");
  const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.priceInr, 0);
  const configuredTotal = activeBasePrice + extrasTotal;

  const handleAddBaseDish = () => {
    const rect = plateRef.current?.getBoundingClientRect() ?? null;
    addItem(activeDish, [], rect, activePortion);
  };

  const handleConfirmWithExtras = () => {
    const rect = plateRef.current?.getBoundingClientRect() ?? null;
    addItem(activeDish, selectedExtras, rect, activePortion);
    setSelectedExtraIds([]);
    setSheetMode("closed");
  };

  const isSheetOpen = sheetMode !== "closed";

  return (
    <section
      id="menu"
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby="menu-heading"
      className="relative z-20 overflow-hidden bg-cream px-4 py-14 focus:outline-none sm:px-6 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading + Category Tabs */}
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
            Interactive Kitchen Menu
          </p>
          <h2
            id="menu-heading"
            className="mt-2 font-display text-3xl text-espresso sm:text-5xl"
          >
            What&apos;s on our plate
          </h2>

          <div
            role="tablist"
            aria-label="Menu categories"
            className="mt-6 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-espresso/12 bg-cream-soft p-1.5 shadow-xs"
          >
            {MENU_CATEGORIES.map((category) => {
              const isActive = category.id === activeTab;
              return (
                <button
                  key={category.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => handleTabChange(category.id)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 sm:px-6 sm:text-base ${
                    isActive
                      ? "bg-terracotta text-cream shadow-sm"
                      : "text-espresso/80 hover:bg-cream-deep/60 hover:text-espresso"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Showcase Area: Mobile full-app card / Desktop 2-column split */}
        <div className="relative mt-8 grid items-center gap-8 rounded-[34px] border border-espresso/10 bg-cream-soft/85 p-4 shadow-[0_24px_64px_rgba(43,23,16,0.08)] sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
          {/* LEFT / TOP: Rotating Top-View Dish Stage */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-6">
            <div
              className={`relative flex w-full items-center justify-center overflow-hidden transition-all duration-500 ${
                isSheetOpen
                  ? "h-[200px] sm:h-[260px] lg:h-[430px]"
                  : "h-[290px] sm:h-[360px] lg:h-[430px]"
              }`}
            >
              {/* Blurred faded copy behind active plate */}
              <AnimatePresence mode="wait">
                <motion.img
                  key={`blur-${activeDish.id}`}
                  src={activeDish.image}
                  alt=""
                  aria-hidden="true"
                  initial={reduceMotion ? { opacity: 0.25 } : { opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 0.28, scale: 1.28 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="pointer-events-none absolute h-64 w-64 select-none object-contain blur-2xl sm:h-80 sm:w-80"
                />
              </AnimatePresence>

              {/* Prev / Next Arrows */}
              <button
                type="button"
                onClick={() => stepDish(-1)}
                aria-label="Previous dish"
                className="absolute left-1 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 bg-cream/90 text-espresso shadow-sm backdrop-blur-sm transition-colors hover:border-terracotta hover:text-terracotta sm:left-2"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Active Spring Plate (Swipe / Drag left-right or swipe up) */}
              <div
                ref={plateRef}
                className={`relative z-20 flex items-center justify-center transition-transform duration-500 ${
                  isSheetOpen
                    ? "-translate-y-6 scale-75 sm:-translate-y-10 sm:scale-90 lg:translate-y-0 lg:scale-100"
                    : "translate-y-0 scale-100"
                }`}
              >
                <AnimatePresence mode="popLayout" custom={direction}>
                  <motion.div
                    key={activeDish.id}
                    custom={direction}
                    drag={reduceMotion ? false : true}
                    dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                    dragElastic={0.22}
                    onDragEnd={handlePlateDragEnd}
                    initial={
                      reduceMotion
                        ? { opacity: 0 }
                        : {
                            x: direction * 210,
                            rotate: direction * 36,
                            scale: 0.82,
                            opacity: 0,
                          }
                    }
                    animate={{
                      x: 0,
                      rotate: 0,
                      scale: 1,
                      opacity: 1,
                    }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : {
                            x: direction * -210,
                            rotate: direction * -36,
                            scale: 0.82,
                            opacity: 0,
                          }
                    }
                    transition={
                      reduceMotion
                        ? { duration: 0.2 }
                        : { type: "spring", stiffness: 205, damping: 22 }
                    }
                    whileDrag={{ scale: 1.04, cursor: "grabbing" }}
                    className="cursor-grab touch-pan-y select-none"
                  >
                    <img
                      src={activeDish.image}
                      alt={activeDish.alt}
                      draggable={false}
                      className="h-52 w-52 object-contain drop-shadow-[0_24px_38px_rgba(43,23,16,0.24)] sm:h-72 sm:w-72 lg:h-[340px] lg:w-[340px]"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => stepDish(1)}
                aria-label="Next dish"
                className="absolute right-1 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 bg-cream/90 text-espresso shadow-sm backdrop-blur-sm transition-colors hover:border-terracotta hover:text-terracotta sm:right-2"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Dish Dots Selector */}
            <div className="mt-2 flex items-center gap-2" role="group" aria-label="Dishes in category">
              {dishes.map((d, idx) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDirection(idx > safeIndex ? 1 : -1);
                    setDishIndex(idx);
                    setPortion("full");
                    setSheetMode("closed");
                    setSelectedExtraIds([]);
                  }}
                  aria-label={`Select ${d.name}`}
                  aria-current={idx === safeIndex ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === safeIndex
                      ? "w-7 bg-terracotta"
                      : "w-2.5 bg-espresso/20 hover:bg-espresso/40"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* RIGHT / BOTTOM: Details, Ingredients Sheet & Extras Flow */}
          <div className="relative min-h-[340px] lg:col-span-6 lg:min-h-[430px]">
            {/* Base Dish Info Panel */}
            <AnimatePresence mode="wait">
              {sheetMode === "closed" && (
                <motion.div
                  key={`details-${activeDish.id}`}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.28 }}
                  className="flex h-full flex-col justify-center text-center lg:text-left"
                >
                  <div className="flex items-center justify-center gap-2.5 lg:justify-start">
                    <VegMark isVeg={activeDish.isVeg} />
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
                      {activeDish.category}
                    </span>
                    {activeDish.badge && (
                      <span className="rounded-full bg-terracotta/12 px-2.5 py-0.5 text-[11px] font-semibold text-terracotta">
                        {activeDish.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-3xl text-espresso sm:text-4xl">
                    {activeDish.name}
                  </h3>

                  <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-espresso/75 lg:mx-0">
                    {activeDish.description}
                  </p>

                  {activeDish.supportsHalf && (
                    <div
                      role="group"
                      aria-label="Choose portion size"
                      className="mt-5 grid w-full max-w-xs grid-cols-2 gap-1.5 self-center rounded-full border border-espresso/15 bg-cream p-1 sm:inline-flex sm:w-auto sm:max-w-none lg:self-start"
                    >
                      <button
                        type="button"
                        onClick={() => setPortion("full")}
                        aria-pressed={activePortion === "full"}
                        className={`min-h-[40px] rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                          activePortion === "full"
                            ? "bg-terracotta text-cream shadow-xs"
                            : "text-espresso/75 hover:text-espresso"
                        }`}
                      >
                        Full · ₹{activeDish.priceInr}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPortion("half")}
                        aria-pressed={activePortion === "half"}
                        className={`min-h-[40px] rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                          activePortion === "half"
                            ? "bg-terracotta text-cream shadow-xs"
                            : "text-espresso/75 hover:text-espresso"
                        }`}
                      >
                        Half · ₹{halfPrice}
                      </button>
                    </div>
                  )}

                  <p className="mt-4 font-display text-3xl text-terracotta sm:text-4xl">
                    ₹{activeBasePrice}
                  </p>

                  <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                    <motion.button
                      type="button"
                      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                      onClick={handleAddBaseDish}
                      className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-espresso px-7 py-4 text-base font-semibold text-cream shadow-md transition-colors hover:bg-espresso-soft sm:w-auto"
                    >
                      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => setSheetMode("ingredients")}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-espresso/15 bg-cream px-5 py-3.5 text-sm font-semibold text-espresso transition-colors hover:border-terracotta hover:text-terracotta sm:w-auto"
                    >
                      <ChevronUp className="h-4 w-4 text-terracotta" aria-hidden="true" />
                      <span>Swipe up to see ingredients</span>
                    </button>
                  </div>

                  <p className="mt-4 text-xs text-espresso/55">
                    Tip: Drag or swipe the plate left/right to switch dishes.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sliding Rounded Panel: Ingredients -> Extras */}
            <AnimatePresence>
              {isSheetOpen && (
                <motion.div
                  key="sheet-panel"
                  initial={reduceMotion ? { opacity: 0 } : { y: 48, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { y: 48, opacity: 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0.2 }
                      : { type: "spring", stiffness: 250, damping: 26 }
                  }
                  className="rounded-3xl border border-espresso/12 bg-cream p-5 shadow-xl sm:p-7"
                >
                  {/* Sheet Handle & Header */}
                  <div className="flex items-center justify-between gap-3 border-b border-espresso/10 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <VegMark isVeg={activeDish.isVeg} />
                      <div>
                        <h3 className="font-display text-lg text-espresso sm:text-xl">
                          {activeDish.name}
                          {activeDish.supportsHalf && (
                            <span className="ml-2 font-sans text-xs font-semibold text-terracotta">
                              ({activePortion === "half" ? "Half Plate" : "Full Plate"})
                            </span>
                          )}
                        </h3>
                        <p className="text-xs font-medium text-espresso/65">
                          {sheetMode === "ingredients"
                            ? "Fresh ingredients in this plate"
                            : "Customize with sides & extras"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSheetMode("closed");
                        setSelectedExtraIds([]);
                      }}
                      aria-label="Close ingredients panel"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-espresso/15 bg-cream-soft text-espresso hover:border-terracotta hover:text-terracotta"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Crossfade between Ingredients List and Extras List */}
                  <AnimatePresence mode="wait">
                    {sheetMode === "ingredients" ? (
                      <motion.div
                        key={`ing-${activeDish.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mt-4"
                      >
                        <motion.ul
                          initial="hidden"
                          animate="show"
                          variants={{
                            hidden: {},
                            show: {
                              transition: {
                                staggerChildren: reduceMotion ? 0 : 0.08,
                              },
                            },
                          }}
                          className="space-y-3"
                        >
                          {activeDish.ingredients.map((ing) => (
                            <motion.li
                              key={ing.id}
                              variants={{
                                hidden: reduceMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, y: 14 },
                                show: { opacity: 1, y: 0 },
                              }}
                              transition={{ duration: 0.28 }}
                              className="flex items-center justify-between gap-3 rounded-2xl bg-cream-soft px-3.5 py-2.5"
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={ing.image}
                                  alt={ing.name}
                                  className="h-10 w-10 shrink-0 rounded-full object-contain"
                                />
                                <span className="text-sm font-medium text-espresso">
                                  {ing.name}
                                </span>
                              </div>
                              <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-terracotta">
                                {ing.quantity}
                              </span>
                            </motion.li>
                          ))}
                        </motion.ul>

                        <button
                          type="button"
                          onClick={() => setSheetMode("extras")}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-terracotta/60 bg-terracotta/[0.05] px-5 py-3.5 text-sm font-semibold text-terracotta transition-colors hover:bg-terracotta/12"
                        >
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                          <span>Add Extras</span>
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`ext-${activeDish.id}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.22 }}
                        className="mt-4"
                      >
                        <ul className="space-y-3">
                          {activeDish.extras.map((extra) => {
                            const selected = selectedExtraIds.includes(extra.id);
                            return (
                              <li
                                key={extra.id}
                                className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors ${
                                  selected
                                    ? "border-terracotta/50 bg-terracotta/[0.07]"
                                    : "border-transparent bg-cream-soft"
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <img
                                    src={extra.image}
                                    alt={extra.name}
                                    className="h-10 w-10 shrink-0 rounded-full object-contain"
                                  />
                                  <div>
                                    <p className="text-sm font-semibold text-espresso">
                                      {extra.name}
                                    </p>
                                    <p className="text-xs font-semibold text-terracotta">
                                      +₹{extra.priceInr}
                                    </p>
                                  </div>
                                </div>

                                <motion.button
                                  type="button"
                                  onClick={() => toggleExtra(extra.id)}
                                  animate={
                                    !reduceMotion && selected
                                      ? { scale: [1, 1.28, 1] }
                                      : { scale: 1 }
                                  }
                                  transition={{ duration: 0.25 }}
                                  aria-label={
                                    selected
                                      ? `Remove ${extra.name}`
                                      : `Add ${extra.name}`
                                  }
                                  aria-pressed={selected}
                                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                                    selected
                                      ? "border-terracotta bg-terracotta text-cream"
                                      : "border-espresso/20 bg-cream text-espresso hover:border-terracotta hover:text-terracotta"
                                  }`}
                                >
                                  {selected ? (
                                    <Check className="h-4 w-4" />
                                  ) : (
                                    <Plus className="h-4 w-4" />
                                  )}
                                </motion.button>
                              </li>
                            );
                          })}
                        </ul>

                        <motion.div
                          initial={reduceMotion ? { opacity: 0 } : { y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ duration: 0.25, delay: 0.05 }}
                          className="mt-5 flex items-center gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => setSheetMode("ingredients")}
                            className="rounded-full border border-espresso/15 px-4 py-3.5 text-sm font-semibold text-espresso hover:border-terracotta"
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            onClick={handleConfirmWithExtras}
                            className="flex-1 rounded-full bg-espresso px-6 py-3.5 text-sm font-semibold text-cream shadow-md transition-colors hover:bg-terracotta"
                          >
                            Confirm · ₹{configuredTotal}
                          </button>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
