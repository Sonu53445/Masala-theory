"use client";

import { FormEvent, useMemo, useState } from "react";
import { Calendar, Clock, MessageCircle, Users } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function BookingSection() {
  const todayIso = useMemo(() => getTodayIso(), []);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState("19:30");
  const [guests, setGuests] = useState("2");
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const trimmedName = name.trim();
    const cleanPhone = phone.replace(/[^\d+]/g, "");
    const guestNum = Number(guests);

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (cleanPhone.length < 8) {
      setError("Please enter a valid contact phone number.");
      return;
    }
    if (!date || date < todayIso) {
      setError("Please choose today or a future date.");
      return;
    }
    if (!time) {
      setError("Please select a preferred dining time.");
      return;
    }
    if (!Number.isInteger(guestNum) || guestNum < 1 || guestNum > 30) {
      setError("Please enter a guest count between 1 and 30.");
      return;
    }

    const messageText = `Hello ${SITE_CONFIG.name}, I would like to book a table:\nName: ${trimmedName}\nPhone: ${phone.trim()}\nDate: ${date}\nTime: ${time}\nGuests: ${guestNum}`;
    const whatsappDigits = SITE_CONFIG.whatsappNumber.replace(/\D/g, "");

    if (!whatsappDigits) {
      setStatusMessage(
        `Booking details validated (${trimmedName}, ${date} at ${time}, ${guestNum} guests). Add your WhatsApp number in src/data/site.ts to launch WhatsApp directly.`
      );
      return;
    }

    const url = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(messageText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setStatusMessage("Opening WhatsApp with your reservation details...");
  };

  return (
    <section
      id="book"
      aria-labelledby="booking-heading"
      className="relative z-20 bg-cream-soft/80 px-4 py-16 sm:px-6 sm:py-20 md:px-8 md:py-28"
    >
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
            Reservations
          </p>
          <h2
            id="booking-heading"
            className="mt-3 font-display text-3xl text-espresso sm:text-4xl md:text-5xl"
          >
            Book a table
          </h2>
          <p className="mt-3 text-base text-espresso/75">
            Reserve your spot and send your table details straight to our WhatsApp desk.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="soft-card mt-10 rounded-3xl border border-espresso/10 bg-cream p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="book-name" className="block text-sm font-semibold text-espresso">
                Your Name
              </label>
              <input
                id="book-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="mt-2 w-full rounded-2xl border border-espresso/20 bg-cream-soft px-4 py-3 text-base text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="book-phone" className="block text-sm font-semibold text-espresso">
                Phone Number
              </label>
              <input
                id="book-phone"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="mt-2 w-full rounded-2xl border border-espresso/20 bg-cream-soft px-4 py-3 text-base text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="book-date" className="flex items-center gap-1.5 text-sm font-semibold text-espresso">
                <Calendar className="h-4 w-4 text-terracotta" aria-hidden="true" />
                <span>Date</span>
              </label>
              <input
                id="book-date"
                name="date"
                type="date"
                required
                min={todayIso}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-espresso/20 bg-cream-soft px-4 py-3 text-base text-espresso focus:border-terracotta focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="book-time" className="flex items-center gap-1.5 text-sm font-semibold text-espresso">
                <Clock className="h-4 w-4 text-terracotta" aria-hidden="true" />
                <span>Time</span>
              </label>
              <input
                id="book-time"
                name="time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-espresso/20 bg-cream-soft px-4 py-3 text-base text-espresso focus:border-terracotta focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="book-guests" className="flex items-center gap-1.5 text-sm font-semibold text-espresso">
                <Users className="h-4 w-4 text-terracotta" aria-hidden="true" />
                <span>Number of Guests</span>
              </label>
              <input
                id="book-guests"
                name="guests"
                type="number"
                required
                min={1}
                max={30}
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-espresso/20 bg-cream-soft px-4 py-3 text-base text-espresso focus:border-terracotta focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-red-100 px-4 py-2.5 text-sm font-medium text-red-900">
              {error}
            </p>
          )}

          {statusMessage && (
            <p role="status" className="mt-5 rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-medium text-emerald-950">
              {statusMessage}
            </p>
          )}

          <button
            type="submit"
            className="mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-terracotta px-7 py-4 text-base font-semibold text-cream shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracotta-dark"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>Book on WhatsApp</span>
          </button>
        </form>
      </div>
    </section>
  );
}
