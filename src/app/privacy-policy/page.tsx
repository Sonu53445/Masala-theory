import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

export const metadata = {
  title: `Privacy Policy — ${SITE_CONFIG.name}`,
  description: `How ${SITE_CONFIG.name} handles table reservation details and email subscriptions.`,
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-cream px-5 py-16 text-espresso md:px-8 md:py-24">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-espresso/15 bg-cream-soft px-4 py-2 text-sm font-semibold text-espresso transition-colors hover:border-terracotta hover:text-terracotta"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {SITE_CONFIG.name}</span>
        </Link>

        <h1 className="mt-8 font-display text-4xl text-espresso sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-espresso/70">
          Applies to {SITE_CONFIG.name} ({SITE_CONFIG.cityAndAddress})
        </p>

        <div className="mt-10 space-y-8 rounded-3xl border border-espresso/10 bg-cream-soft p-7 leading-relaxed text-espresso/85 sm:p-10">
          <section>
            <h2 className="font-display text-xl text-espresso">
              1. Table Reservations
            </h2>
            <p className="mt-2 text-base">
              Details entered in the table booking form (your name, phone number,
              preferred date, time, and guest count) are formatted locally in your
              browser to open a WhatsApp conversation with our reservation desk. We
              do not store booking form submissions on a third-party tracking
              database.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-espresso">
              2. Offers &amp; Seasonal Updates
            </h2>
            <p className="mt-2 text-base">
              If you choose to submit your email address in the offers signup form,
              it is used solely to share seasonal menu updates and dining offers.
              You may request removal at any time by contacting{" "}
              <span className="font-semibold text-espresso">{SITE_CONFIG.email}</span>.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-espresso">
              3. Embedded Maps &amp; External Links
            </h2>
            <p className="mt-2 text-base">
              Links to WhatsApp, Google Maps, social channels, or delivery partners
              (Zomato and Swiggy) lead to external platforms governed by their own
              privacy policies.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-espresso">
              4. Contact
            </h2>
            <p className="mt-2 text-base">
              For privacy questions or data removal requests, please reach out at{" "}
              <span className="font-semibold text-espresso">{SITE_CONFIG.email}</span>{" "}
              or {SITE_CONFIG.phoneDisplay}.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
