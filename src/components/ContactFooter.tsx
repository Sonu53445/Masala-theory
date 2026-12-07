import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  Clock,
  ExternalLink,
  Flame,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { MENU_ITEMS } from "@/data/menu";
import { SITE_CONFIG } from "@/data/site";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Menu", href: "#menu" },
  { label: "Reviews", href: "#reviews" },
  { label: "Our Story", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Order Online", href: "#order" },
  { label: "Book a Table", href: "#book" },
];

const FEATURED_DISH_IDS = [
  "paneer-tikka",
  "butter-chicken",
  "dal-makhani",
  "biryani",
  "rasmalai",
];

function isConfigured(value: string | undefined): value is string {
  return Boolean(value && value.trim().length > 0 && !value.trim().startsWith("["));
}

export default function ContactFooter() {
  const featuredDishes = FEATURED_DISH_IDS.map((id) =>
    MENU_ITEMS.find((item) => item.id === id)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const socialLinks = [
    { label: "Instagram", href: SITE_CONFIG.socialLinks.instagram },
    { label: "Facebook", href: SITE_CONFIG.socialLinks.facebook },
  ];

  const deliveryLinks = [
    { label: "Zomato", href: SITE_CONFIG.socialLinks.zomato },
    { label: "Swiggy", href: SITE_CONFIG.socialLinks.swiggy },
  ];

  const hasAddress = isConfigured(SITE_CONFIG.cityAndAddress);
  const hasPhone = isConfigured(SITE_CONFIG.phoneDisplay);
  const hasEmail = isConfigured(SITE_CONFIG.email);
  const hasFssai = isConfigured(SITE_CONFIG.fssaiNumber);

  return (
    <footer
      id="contact"
      className="relative z-20 overflow-hidden bg-espresso px-4 pb-24 pt-16 text-cream sm:px-6 sm:pt-20 md:px-8 md:pb-12 md:pt-28"
    >
      {/* Subtle warm radial glow matching the dark espresso sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-80 w-[760px] -translate-x-1/2 rounded-full bg-terracotta/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl">
        {/* Top Statement CTA Row */}
        <div className="flex flex-col justify-between gap-8 border-b border-cream/15 pb-12 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#E6B15C]">
              <Flame className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
              <span>{SITE_CONFIG.name} · {SITE_CONFIG.subtitle}</span>
            </p>
            <h2 className="mt-4 font-display text-3xl leading-[1.08] text-cream sm:text-5xl lg:text-6xl">
              Whole spices, slow embers, modern Indian warmth.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#book"
              className="inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-3.5 text-sm font-semibold text-cream shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-terracotta-dark"
            >
              <span>Book a Table</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#order"
              className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/5 px-6 py-3.5 text-sm font-semibold text-cream transition-colors hover:border-[#E6B15C] hover:text-[#E6B15C]"
            >
              <span>Order Now</span>
            </a>
          </div>
        </div>

        {/* Multi-Column Big Footer Directory */}
        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand & Kitchen Story */}
          <div className="sm:col-span-2 lg:col-span-4">
            <p className="font-display text-2xl text-[#E6B15C]">
              {SITE_CONFIG.name}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/75">
              {SITE_CONFIG.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3.5 py-1.5 text-xs font-medium text-cream/90">
                <Clock className="h-3.5 w-3.5 text-[#E6B15C]" aria-hidden="true" />
                <span>{SITE_CONFIG.hours}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3.5 py-1.5 text-xs font-medium text-cream/90">
                <UtensilsCrossed className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                <span>{SITE_CONFIG.foodType}</span>
              </span>
            </div>

            {hasAddress && (
              <div className="mt-6 flex items-start gap-2.5 text-sm text-cream/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                <span>{SITE_CONFIG.cityAndAddress}</span>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6B15C]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-cream/75 transition-colors hover:text-[#E6B15C]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* House Signatures */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6B15C]">
              House Classics
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {featuredDishes.map((dish) => (
                <li key={dish.id}>
                  <a
                    href="#menu"
                    className="flex items-center justify-between gap-3 rounded-xl border border-transparent py-0.5 text-cream/80 transition-colors hover:text-[#E6B15C]"
                  >
                    <span>{dish.name}</span>
                    <span className="font-semibold text-terracotta">
                      ₹{dish.priceInr}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact, Delivery & Social */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6B15C]">
              Connect &amp; Order
            </h3>

            <div className="mt-4 space-y-3 text-sm text-cream/80">
              {hasPhone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                  <span>{SITE_CONFIG.phoneDisplay}</span>
                </div>
              )}
              {hasEmail && (
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                  <span>{SITE_CONFIG.email}</span>
                </div>
              )}
              {!hasPhone && !hasEmail && (
                <p className="text-xs leading-relaxed text-cream/70">
                  Direct WhatsApp table reservations and instant takeaway/delivery orders available daily ({SITE_CONFIG.hours}).
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {deliveryLinks.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3.5 py-1.5 text-xs font-semibold text-cream transition-colors hover:bg-terracotta-dark"
                  >
                    <span>Order on {item.label}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    key={item.label}
                    className="inline-flex items-center rounded-full border border-terracotta/40 bg-terracotta/15 px-3.5 py-1.5 text-xs font-medium text-cream/85"
                  >
                    {item.label} · Direct
                  </span>
                )
              )}

              {socialLinks.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 px-3.5 py-1.5 text-xs font-semibold text-cream transition-colors hover:border-[#E6B15C] hover:text-[#E6B15C]"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    key={item.label}
                    className="inline-flex items-center rounded-full border border-cream/15 px-3.5 py-1.5 text-xs font-medium text-cream/65"
                  >
                    {item.label}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        {/* Oversized Editorial Big-Footer Wordmark */}
        <div
          aria-hidden="true"
          className="mt-14 select-none overflow-hidden border-t border-cream/12 pt-8 text-center md:mt-20 md:pt-10"
        >
          <p className="whitespace-nowrap font-display text-[clamp(1.85rem,8.4vw,7.4rem)] leading-[0.95] tracking-tight text-cream/[0.14]">
            {SITE_CONFIG.name.toUpperCase()}
          </p>
        </div>

        {/* Bottom Legal, Licensing & Back-to-Top Row */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-cream/15 pt-7 text-xs text-cream/70 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© {new Date().getFullYear()} {SITE_CONFIG.name}</span>
            {hasFssai && (
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-terracotta" aria-hidden="true" />
                <span>FSSAI: {SITE_CONFIG.fssaiNumber}</span>
              </span>
            )}
            <span>{SITE_CONFIG.foodType}</span>
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/privacy-policy"
              className="font-semibold text-cream underline-offset-4 hover:text-terracotta hover:underline"
            >
              Privacy Policy
            </Link>
            <a
              href="#home"
              className="inline-flex items-center gap-1 font-semibold text-[#E6B15C] transition-colors hover:text-cream"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
