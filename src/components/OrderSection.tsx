"use client";

import { FormEvent, useState } from "react";
import { MessageCircle, ShoppingBag } from "lucide-react";
import { ORDER_SETTINGS } from "@/data/menu";
import { useCart } from "@/context/CartContext";

type FulfillmentType = "Delivery" | "Takeaway" | "Dine-in";

const FULFILLMENT_OPTIONS: FulfillmentType[] = ["Delivery", "Takeaway", "Dine-in"];

export default function OrderSection() {
  const {
    items,
    subtotal,
    taxAmount,
    deliveryFee,
    setIsCartOpen,
  } = useCart();

  const [fulfillment, setFulfillment] = useState<FulfillmentType>("Delivery");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressOrTable, setAddressOrTable] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const effectiveDeliveryFee = fulfillment === "Delivery" ? deliveryFee : 0;
  const finalTotal = subtotal + taxAmount + effectiveDeliveryFee;

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);

    if (items.length === 0) {
      setError("Your order bag is empty. Add at least one dish from the menu.");
      return;
    }

    const cleanName = name.trim();
    const cleanPhone = phone.replace(/[^\d+]/g, "");
    const cleanLocation = addressOrTable.trim();

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (cleanPhone.length < 8) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (fulfillment === "Delivery" && cleanLocation.length < 6) {
      setError("Please enter your complete delivery address.");
      return;
    }
    if (fulfillment === "Dine-in" && cleanLocation.length < 1) {
      setError("Please enter your table number.");
      return;
    }

    const itemLines = items
      .map((item, i) => {
        const portionLabel = item.portion
          ? ` (${item.portion === "half" ? "Half Plate" : "Full Plate"})`
          : "";
        const extrasLabel =
          item.extras.length > 0
            ? ` (+ ${item.extras.map((ex) => ex.name).join(", ")})`
            : "";
        return `${i + 1}. ${item.quantity}x ${item.name}${portionLabel}${extrasLabel} — ₹${
          item.unitPriceInr * item.quantity
        }`;
      })
      .join("\n");

    const locationLine =
      fulfillment === "Delivery"
        ? `Address: ${cleanLocation}`
        : fulfillment === "Dine-in"
        ? `Table No: ${cleanLocation}`
        : "Mode: Self Takeaway";

    const whatsappText = [
      `New ${fulfillment} Order — Masala Theory`,
      `Name: ${cleanName}`,
      `Phone: ${phone.trim()}`,
      locationLine,
      "",
      "Items:",
      itemLines,
      "",
      `Subtotal: ₹${subtotal}`,
      `Taxes (${ORDER_SETTINGS.taxPercent}%): ₹${taxAmount}`,
      `Delivery Fee: ₹${effectiveDeliveryFee}`,
      `Total: ₹${finalTotal}`,
    ].join("\n");

    const digits = ORDER_SETTINGS.whatsappNumber.replace(/\D/g, "");
    const targetNumber = digits || "91XXXXXXXXXX";
    const waUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent(
      whatsappText
    )}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
    setStatus(
      digits
        ? "Opening WhatsApp with your complete order..."
        : "WhatsApp order formatted! Update ORDER_SETTINGS.whatsappNumber in src/data/menu.ts before launch."
    );
  };

  return (
    <section
      id="order"
      aria-labelledby="order-heading"
      className="relative z-20 bg-cream-soft/85 px-4 py-16 sm:px-6 sm:py-20 md:px-8 md:py-28"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
            Direct WhatsApp Ordering
          </p>
          <h2
            id="order-heading"
            className="mt-3 font-display text-3xl text-espresso sm:text-5xl"
          >
            Complete your order
          </h2>
          <p className="mt-3 text-base text-espresso/75">
            Choose Delivery, Takeaway, or Dine-in and send your order directly on WhatsApp.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: Fulfillment & Customer Details Form */}
          <form
            onSubmit={handlePlaceOrder}
            noValidate
            className="soft-card rounded-3xl border border-espresso/10 bg-cream p-6 sm:p-8 lg:col-span-7"
          >
            <fieldset>
              <legend className="text-sm font-semibold text-espresso">
                Order Type
              </legend>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {FULFILLMENT_OPTIONS.map((mode) => {
                  const active = mode === fulfillment;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setFulfillment(mode);
                        setError(null);
                      }}
                      className={`rounded-2xl border px-3 py-3 text-xs font-semibold transition-all sm:text-sm ${
                        active
                          ? "border-terracotta bg-terracotta text-cream shadow-sm"
                          : "border-espresso/15 bg-cream-soft text-espresso hover:border-terracotta/50"
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="order-name"
                  className="block text-sm font-semibold text-espresso"
                >
                  Name
                </label>
                <input
                  id="order-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 w-full rounded-2xl border border-espresso/20 bg-cream-soft px-4 py-3 text-base text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-sm font-semibold text-espresso"
                >
                  Phone
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="mt-1.5 w-full rounded-2xl border border-espresso/20 bg-cream-soft px-4 py-3 text-base text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
                />
              </div>
            </div>

            {fulfillment !== "Takeaway" && (
              <div className="mt-4">
                <label
                  htmlFor="order-location"
                  className="block text-sm font-semibold text-espresso"
                >
                  {fulfillment === "Delivery" ? "Delivery Address" : "Table Number"}
                </label>
                <input
                  id="order-location"
                  type="text"
                  required
                  value={addressOrTable}
                  onChange={(e) => setAddressOrTable(e.target.value)}
                  placeholder={
                    fulfillment === "Delivery"
                      ? "Flat / street / landmark"
                      : "e.g. Table 4"
                  }
                  className="mt-1.5 w-full rounded-2xl border border-espresso/20 bg-cream-soft px-4 py-3 text-base text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="mt-5 rounded-xl bg-red-100 px-4 py-2.5 text-sm font-medium text-red-900"
              >
                {error}
              </p>
            )}

            {status && (
              <p
                role="status"
                className="mt-5 rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-medium text-emerald-950"
              >
                {status}
              </p>
            )}

            <button
              type="submit"
              className="mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-espresso px-7 py-4 text-base font-semibold text-cream shadow-md transition-colors hover:bg-terracotta"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>Place Order · ₹{finalTotal}</span>
            </button>
          </form>

          {/* Right: Order Summary */}
          <div className="soft-card flex flex-col justify-between rounded-3xl border border-espresso/10 bg-cream p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-espresso/10 pb-4">
                <h3 className="font-display text-xl text-espresso">Order Summary</h3>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta hover:underline"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Bag</span>
                </button>
              </div>

              {items.length === 0 ? (
                <p className="mt-6 text-sm text-espresso/65">
                  No dishes in your bag yet. Pick dishes from{" "}
                  <a href="#menu" className="font-semibold text-terracotta underline">
                    the menu
                  </a>{" "}
                  above.
                </p>
              ) : (
                <ul className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <li
                      key={item.lineKey}
                      className="flex items-start justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-espresso">
                          {item.quantity}× {item.name}
                          {item.portion && (
                            <span className="ml-1.5 text-xs font-medium text-terracotta">
                              ({item.portion === "half" ? "Half Plate" : "Full Plate"})
                            </span>
                          )}
                        </p>
                        {item.extras.length > 0 && (
                          <p className="text-xs text-espresso/65">
                            + {item.extras.map((e) => e.name).join(", ")}
                          </p>
                        )}
                      </div>
                      <span className="font-semibold text-espresso">
                        ₹{item.unitPriceInr * item.quantity}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <dl className="mt-6 space-y-2.5 border-t border-espresso/10 pt-4 text-sm">
              <div className="flex justify-between text-espresso/75">
                <dt>Subtotal</dt>
                <dd>₹{subtotal}</dd>
              </div>
              <div className="flex justify-between text-espresso/75">
                <dt>Taxes ({ORDER_SETTINGS.taxPercent}%)</dt>
                <dd>₹{taxAmount}</dd>
              </div>
              <div className="flex justify-between text-espresso/75">
                <dt>Delivery Fee</dt>
                <dd>₹{effectiveDeliveryFee}</dd>
              </div>
              <div className="flex justify-between border-t border-espresso/10 pt-3 font-display text-xl text-espresso">
                <dt>Total</dt>
                <dd className="text-terracotta">₹{finalTotal}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
