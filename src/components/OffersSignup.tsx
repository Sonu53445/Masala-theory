"use client";

import { FormEvent, useState } from "react";
import { Mail } from "lucide-react";

export default function OffersSignup() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFeedback({ type: "err", text: "Please enter a valid email address." });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.message || "Unable to subscribe right now.",
        });
      } else {
        setFeedback({
          type: "ok",
          text:
            data.message ||
            "Thanks! Email capture is ready — connect your chosen newsletter provider in /api/subscribe.",
        });
        setEmail("");
      }
    } catch {
      setFeedback({ type: "err", text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="offers-heading"
      className="relative z-20 px-5 py-20 md:px-8"
    >
      <div className="mx-auto max-w-4xl rounded-3xl border border-espresso/10 bg-cream-deep/60 px-6 py-12 text-center shadow-sm sm:px-12">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
          Seasonal Menus & Supper Clubs
        </p>
        <h2
          id="offers-heading"
          className="mt-3 font-display text-3xl text-espresso sm:text-4xl"
        >
          Stay in the loop for festive offers
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-espresso/75 sm:text-base">
          Receive tasting menu previews and festival table releases. No spam, unsubscribe anytime.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="offers-email" className="sr-only">
            Email address
          </label>
          <div className="relative flex-1">
            <Mail
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso/50"
              aria-hidden="true"
            />
            <input
              id="offers-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-full border border-espresso/20 bg-cream py-3.5 pl-11 pr-5 text-base text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-terracotta disabled:opacity-60"
          >
            {loading ? "Saving..." : "Join List"}
          </button>
        </form>

        {feedback && (
          <p
            role={feedback.type === "err" ? "alert" : "status"}
            className={`mt-4 text-sm font-medium ${
              feedback.type === "err" ? "text-red-800" : "text-emerald-900"
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </section>
  );
}
