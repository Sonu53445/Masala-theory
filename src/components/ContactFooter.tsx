import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

export default function ContactFooter() {
  const mapSrc = SITE_CONFIG.googleMapEmbedUrl
    ? SITE_CONFIG.googleMapEmbedUrl
    : SITE_CONFIG.googleMapQuery
    ? `https://www.google.com/maps?q=${encodeURIComponent(SITE_CONFIG.googleMapQuery)}&output=embed`
    : "";

  const deliveryLinks = [
    { label: "Zomato", href: SITE_CONFIG.socialLinks.zomato },
    { label: "Swiggy", href: SITE_CONFIG.socialLinks.swiggy },
  ];

  const socialLinks = [
    { label: "Instagram", href: SITE_CONFIG.socialLinks.instagram },
    { label: "Facebook", href: SITE_CONFIG.socialLinks.facebook },
  ];

  return (
    <footer
      id="contact"
      className="relative z-20 bg-espresso px-4 pb-24 pt-16 text-cream sm:px-6 md:px-8 md:pb-12 md:pt-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
              Visit & Order
            </p>
            <h2 className="mt-3 font-display text-3xl text-cream sm:text-4xl">
              Find Masala Theory
            </h2>

            <dl className="mt-8 space-y-5 text-sm sm:text-base">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-cream">Address</dt>
                  <dd className="mt-0.5 text-cream/80">{SITE_CONFIG.cityAndAddress}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-cream">Hours</dt>
                  <dd className="mt-0.5 text-cream/80">{SITE_CONFIG.hours}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-cream">Phone / WhatsApp</dt>
                  <dd className="mt-0.5 text-cream/80">{SITE_CONFIG.phoneDisplay}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-cream">Email</dt>
                  <dd className="mt-0.5 text-cream/80">{SITE_CONFIG.email}</dd>
                </div>
              </div>
            </dl>

            {/* Social & Delivery Links */}
            <div className="mt-8 flex flex-wrap gap-3">
              {socialLinks.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 px-4 py-2 text-xs font-semibold text-cream transition-colors hover:border-terracotta hover:bg-terracotta"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    key={item.label}
                    className="inline-flex items-center rounded-full border border-cream/15 px-4 py-2 text-xs font-medium text-cream/65"
                  >
                    {item.label} (link pending)
                  </span>
                )
              )}

              {deliveryLinks.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-4 py-2 text-xs font-semibold text-cream transition-colors hover:bg-terracotta-dark"
                  >
                    <span>Order on {item.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    key={item.label}
                    className="inline-flex items-center rounded-full border border-terracotta/40 bg-terracotta/15 px-4 py-2 text-xs font-medium text-cream/85"
                  >
                    {item.label} (link pending)
                  </span>
                )
              )}
            </div>
          </div>

          {/* Google Map Embed or Clean Placeholder */}
          <div className="lg:col-span-7">
            <div className="h-72 w-full overflow-hidden rounded-3xl border border-cream/15 bg-cream/5 sm:h-80 lg:h-full lg:min-h-[320px]">
              {mapSrc ? (
                <iframe
                  title={`${SITE_CONFIG.name} location map`}
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                  <MapPin className="h-10 w-10 text-terracotta" aria-hidden="true" />
                  <p className="mt-4 font-display text-xl text-cream">
                    Google Map Embed Slot
                  </p>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-cream/75">
                    Add your verified address or Google Maps embed URL in{" "}
                    <code className="rounded bg-cream/10 px-1.5 py-0.5 text-cream">
                      src/data/site.ts
                    </code>{" "}
                    to render an interactive map here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Legal & Licensing Row */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-cream/15 pt-8 text-xs text-cream/70 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© {new Date().getFullYear()} {SITE_CONFIG.name}</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-terracotta" aria-hidden="true" />
              <span>FSSAI: {SITE_CONFIG.fssaiNumber}</span>
            </span>
            <span>{SITE_CONFIG.foodType}</span>
          </div>

          <Link
            href="/privacy-policy"
            className="font-semibold text-cream underline-offset-4 hover:text-terracotta hover:underline"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
