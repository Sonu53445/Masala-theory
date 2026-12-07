"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChefHat,
  Copy,
  Headphones,
  MapPin,
  MessageCircle,
  Plus,
  RotateCcw,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { getDishPrice, MENU_ITEMS, ORDER_SETTINGS } from "@/data/menu";
import { SITE_CONFIG } from "@/data/site";
import { useCart } from "@/context/CartContext";
import VegMark from "./VegMark";
import type {
  CartSnapshotItem,
  ChatMessage,
  SupportAction,
  SupportTicket,
  SupportTopic,
} from "@/lib/chat-types";

type WidgetTab = "ai" | "support";

const SUPPORT_TOPICS: SupportTopic[] = [
  "Order Help",
  "Table Reservation",
  "Allergies & Spice",
  "Catering & Events",
  "Feedback",
];

const CRAVING_CHIPS = [
  { label: "🌶️ Spicy Picks", prompt: "What are your spiciest & boldest dishes?" },
  { label: "🥬 Veg Feast", prompt: "Build me a pure vegetarian meal with starter, main, and dessert." },
  { label: "🍽️ Under ₹800", prompt: "Suggest a delicious meal combo under ₹800 total." },
  { label: "🥘 Pair my Bag", prompt: "What sides, naan, or desserts pair best with my current bag?" },
  { label: "📍 Hours & Info", prompt: "Where is Masala Theory located and what are your hours?" },
];

const TICKET_STORAGE_KEY = "masala-theory-support-tickets-v1";
let messageSeq = 0;

function createChatMessage(
  partial: Omit<ChatMessage, "id" | "createdAt"> & { idPrefix?: string }
): ChatMessage {
  messageSeq += 1;
  const { idPrefix = partial.role, ...rest } = partial;
  return {
    ...rest,
    id: `${idPrefix}-${messageSeq}`,
    createdAt: new Date().toISOString(),
  };
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome-aroma",
    role: "assistant",
    text: "Namaste! I'm Aroma, your Masala Theory kitchen concierge powered by Google Gemini. Tell me your spice mood, budget, or dietary preference — or switch to Chat Support anytime for our host desk.",
    suggestedDishIds: ["butter-chicken", "paneer-tikka"],
    quickReplies: ["Veg feast under ₹800", "Chef's spicy picks", "How do I book a table?"],
    supportAction: "none",
    createdAt: new Date().toISOString(),
  };
}

export default function MasalaChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<WidgetTab>("ai");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [addedDishMap, setAddedDishMap] = useState<Record<string, boolean>>({});

  // Support desk state
  const [topic, setTopic] = useState<SupportTopic>("Order Help");
  const [supportName, setSupportName] = useState("");
  const [supportContact, setSupportContact] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [attachTranscript, setAttachTranscript] = useState(true);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketsHydrated, setTicketsHydrated] = useState(false);
  const [copiedTicketId, setCopiedTicketId] = useState<string | null>(null);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const reduceMotion = useReducedMotion();
  const { items: cartItems, subtotal: cartSubtotal, addItem, setIsCartOpen } = useCart();

  const dishById = useMemo(
    () => new Map(MENU_ITEMS.map((dish) => [dish.id, dish])),
    []
  );

  // Restore saved support tickets without synchronous setState in effect
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(TICKET_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SupportTicket[];
          if (Array.isArray(parsed)) {
            setTickets(parsed);
          }
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        setTicketsHydrated(true);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!ticketsHydrated) return;
    try {
      localStorage.setItem(TICKET_STORAGE_KEY, JSON.stringify(tickets.slice(0, 5)));
    } catch {
      // Ignore quota errors
    }
  }, [tickets, ticketsHydrated]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeTab !== "ai") return;
    const frame = requestAnimationFrame(() => {
      scrollEndRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "end",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [messages, isSending, isOpen, activeTab, reduceMotion]);

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
    if (window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  const handleActionClick = (action: SupportAction) => {
    if (action === "book_table") {
      scrollToSection("#book");
    } else if (action === "directions") {
      scrollToSection("#contact");
    } else if (action === "open_cart") {
      setIsCartOpen(true);
    } else if (action === "human_support") {
      setActiveTab("support");
    }
  };

  const handleAddRecommendedDish = (dishId: string) => {
    const dish = dishById.get(dishId);
    if (!dish) return;
    addItem(dish, [], null, "full");
    setAddedDishMap((prev) => ({ ...prev, [dishId]: true }));
    window.setTimeout(() => {
      setAddedDishMap((prev) => ({ ...prev, [dishId]: false }));
    }, 1600);
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMsg = createChatMessage({
      idPrefix: "user",
      role: "user",
      text: trimmed,
    });

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    const cartSnapshot: CartSnapshotItem[] = cartItems.map((item) => ({
      name: item.name,
      portion: item.portion,
      quantity: item.quantity,
      unitPriceInr: item.unitPriceInr,
      extras: item.extras.map((e) => e.name),
    }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          cartItems: cartSnapshot,
          cartSubtotal,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        suggestedDishIds?: string[];
        quickReplies?: string[];
        supportAction?: SupportAction;
        isFallback?: boolean;
        message?: string;
      };

      const replyText =
        data.reply ||
        data.message ||
        "I had a tiny hiccup in the kitchen — please try again or switch to Chat Support.";

      const assistantMsg = createChatMessage({
        idPrefix: "assistant",
        role: "assistant",
        text: replyText,
        suggestedDishIds: data.suggestedDishIds ?? [],
        quickReplies: data.quickReplies ?? [],
        supportAction: data.supportAction ?? "none",
        isFallback: Boolean(data.isFallback),
      });

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        createChatMessage({
          idPrefix: "err",
          role: "assistant",
          text: "I could not reach the kitchen server right now. You can browse dishes on the page or switch to Chat Support to message our desk.",
          quickReplies: ["Open Chat Support"],
          supportAction: "human_support",
          isFallback: true,
        }),
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleResetChat = () => {
    setMessages([createWelcomeMessage()]);
    setInput("");
    inputRef.current?.focus();
  };

  const buildTranscriptSummary = (): string => {
    const userAndReply = messages
      .filter((m) => m.id !== "welcome-aroma")
      .slice(-6)
      .map((m) => `${m.role === "user" ? "Guest" : "Aroma AI"}: ${m.text}`)
      .join("\n");
    return userAndReply;
  };

  const handleSupportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSupportError(null);

    const cleanName = supportName.trim();
    const cleanContact = supportContact.trim();
    const cleanMsg = supportMessage.trim();

    if (cleanName.length < 2) {
      setSupportError("Please enter your name.");
      return;
    }
    if (cleanContact.length < 5) {
      setSupportError("Please enter your phone number or email.");
      return;
    }
    if (cleanMsg.length < 5) {
      setSupportError("Please share a short note on how we can help.");
      return;
    }

    setSupportLoading(true);
    try {
      const transcriptSummary = attachTranscript ? buildTranscriptSummary() : "";
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          name: cleanName,
          contact: cleanContact,
          message: cleanMsg,
          transcriptSummary,
        }),
      });
      const data = (await res.json()) as SupportTicket & { message?: string };
      if (!res.ok) {
        setSupportError(data.message || "Could not submit support request.");
        return;
      }

      setTickets((prev) => [data, ...prev]);
      setSupportMessage("");
    } catch {
      setSupportError("Network error submitting your request. Please try again.");
    } finally {
      setSupportLoading(false);
    }
  };

  const handleTicketWhatsAppOrCopy = async (t: SupportTicket) => {
    const formatted = [
      `Masala Theory Support Ticket (${t.ticketId})`,
      `Topic: ${t.topic}`,
      `Guest: ${t.name} (${t.contact})`,
      `Message: ${t.message}`,
      t.transcriptSummary ? `\nChat Context:\n${t.transcriptSummary}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const rawDigits = (
      SITE_CONFIG.whatsappNumber || ORDER_SETTINGS.whatsappNumber
    ).replace(/\D/g, "");

    if (rawDigits.length >= 10) {
      window.open(
        `https://wa.me/${rawDigits}?text=${encodeURIComponent(formatted)}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedTicketId(t.ticketId);
      window.setTimeout(() => setCopiedTicketId(null), 2000);
    } catch {
      // Clipboard blocked in some non-HTTPS contexts
    }
  };

  const hasConfiguredWhatsApp =
    (SITE_CONFIG.whatsappNumber || ORDER_SETTINGS.whatsappNumber).replace(/\D/g, "")
      .length >= 10;

  const hasConversationHistory = messages.some((m) => m.role === "user");

  return (
    <>
      {/* Floating Chat Launcher Button (bottom-left, balanced opposite Bag button) */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="masala-chat-dialog"
        aria-label={
          isOpen
            ? "Close Masala Concierge and chat support"
            : "Open Masala Concierge AI and live chat support"
        }
        className="group fixed bottom-20 left-4 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-[#E6B15C]/40 bg-espresso px-3.5 text-cream shadow-[0_14px_34px_rgba(43,23,16,0.36)] transition-transform duration-200 hover:scale-105 sm:h-14 sm:gap-2.5 sm:px-5 md:bottom-6 md:left-6"
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-terracotta text-cream sm:h-8 sm:w-8">
          <Sparkles className="h-4 w-4 text-[#F4D08A]" aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-espresso bg-emerald-400"
          />
        </span>
        <span className="text-left leading-tight">
          <span className="block text-xs font-semibold sm:text-sm">
            <span className="sm:hidden">Ask AI</span>
            <span className="hidden sm:inline">Chef AI · Support</span>
          </span>
          <span className="hidden text-[10px] font-medium text-[#E6B15C] sm:block">
            Menu &amp; Live Desk
          </span>
        </span>
      </button>

      {/* Floating Chat & Support Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            id="masala-chat-dialog"
            role="dialog"
            aria-label="Masala Theory AI Concierge and Chat Support"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }
            }
            transition={
              reduceMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 310, damping: 28 }
            }
            className="fixed inset-x-3 bottom-34 z-[55] flex max-h-[calc(100dvh-10rem)] flex-col overflow-hidden rounded-[28px] border border-espresso/15 bg-cream text-espresso shadow-[0_24px_70px_rgba(43,23,16,0.34)] sm:inset-x-auto sm:bottom-36 sm:left-6 sm:w-[410px] md:bottom-22 md:h-[560px] md:max-h-[calc(100vh-7.5rem)]"
          >
            {/* Header */}
            <div className="bg-espresso px-4 pb-3 pt-4 text-cream">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#E6B15C]/40 bg-terracotta/90 text-cream shadow-inner">
                    <ChefHat className="h-5 w-5 text-[#F4D08A]" aria-hidden="true" />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-espresso bg-emerald-400"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-lg leading-none text-cream">
                        Aroma
                      </h2>
                      <span className="rounded-full border border-[#E6B15C]/40 bg-[#E6B15C]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F4D08A]">
                        Gemini AI
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-cream/75">
                      Masala Theory Concierge &amp; Chat Support
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {activeTab === "ai" && (
                    <button
                      type="button"
                      onClick={handleResetChat}
                      aria-label="Start new AI conversation"
                      title="New conversation"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cream/15 text-cream/80 transition-colors hover:border-[#E6B15C] hover:text-[#E6B15C]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      launcherRef.current?.focus();
                    }}
                    aria-label="Close chat panel"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cream/15 text-cream/80 transition-colors hover:border-terracotta hover:bg-terracotta hover:text-cream"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Tab Switcher: AI Concierge vs Chat Support */}
              <div
                role="tablist"
                aria-label="Assistant mode"
                className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-cream/10 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "ai"}
                  onClick={() => setActiveTab("ai")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    activeTab === "ai"
                      ? "bg-terracotta text-cream shadow-xs"
                      : "text-cream/75 hover:text-cream"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>AI Concierge</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "support"}
                  onClick={() => setActiveTab("support")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    activeTab === "support"
                      ? "bg-terracotta text-cream shadow-xs"
                      : "text-cream/75 hover:text-cream"
                  }`}
                >
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Chat Support</span>
                  {tickets.length > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E6B15C] px-1 text-[10px] font-bold text-espresso">
                      {tickets.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {activeTab === "ai" ? (
              <>
                {/* Craving / Mood Quick Prompts */}
                <div
                  data-lenis-prevent
                  className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-espresso/10 bg-cream-soft px-3.5 py-2.5"
                >
                  {CRAVING_CHIPS.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      disabled={isSending}
                      onClick={() => void sendMessage(chip.prompt)}
                      className="shrink-0 rounded-full border border-espresso/12 bg-cream px-3 py-1 text-[11px] font-semibold text-espresso transition-colors hover:border-terracotta hover:bg-terracotta/10 hover:text-terracotta disabled:opacity-50"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* Conversation Thread */}
                <div
                  data-lenis-prevent
                  aria-live="polite"
                  className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
                >
                  {messages.map((msg, idx) => {
                    const isUser = msg.role === "user";
                    const isLastAssistant =
                      !isUser && idx === messages.length - 1 && !isSending;

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs ${
                            isUser
                              ? "rounded-br-sm bg-terracotta text-cream"
                              : "rounded-bl-sm border border-espresso/10 bg-cream-soft text-espresso"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.text}</p>

                          {/* Interactive Suggested Dish Cards */}
                          {!isUser &&
                            msg.suggestedDishIds &&
                            msg.suggestedDishIds.length > 0 && (
                              <div className="mt-3 space-y-2 border-t border-espresso/10 pt-2.5">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta">
                                  Recommended Plates
                                </p>
                                {msg.suggestedDishIds.map((dishId) => {
                                  const dish = dishById.get(dishId);
                                  if (!dish) return null;
                                  const added = Boolean(addedDishMap[dish.id]);
                                  return (
                                    <div
                                      key={dish.id}
                                      className="flex items-center justify-between gap-2.5 rounded-2xl border border-espresso/10 bg-cream p-2"
                                    >
                                      <div className="flex min-w-0 items-center gap-2">
                                        <img
                                          src={dish.image}
                                          alt={dish.name}
                                          className="h-10 w-10 shrink-0 rounded-full object-contain"
                                        />
                                        <div className="min-w-0">
                                          <div className="flex items-center gap-1.5">
                                            <VegMark isVeg={dish.isVeg} />
                                            <span className="truncate text-xs font-semibold text-espresso">
                                              {dish.name}
                                            </span>
                                          </div>
                                          <p className="text-[11px] font-semibold text-terracotta">
                                            ₹{dish.priceInr}
                                            {dish.supportsHalf && (
                                              <span className="ml-1 font-normal text-espresso/60">
                                                (Half ₹{getDishPrice(dish, "half")})
                                              </span>
                                            )}
                                          </p>
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAddRecommendedDish(dish.id)
                                        }
                                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                                          added
                                            ? "bg-emerald-700 text-cream"
                                            : "bg-espresso text-cream hover:bg-terracotta"
                                        }`}
                                      >
                                        {added ? (
                                          <>
                                            <Check className="h-3 w-3" />
                                            <span>Added</span>
                                          </>
                                        ) : (
                                          <>
                                            <Plus className="h-3 w-3" />
                                            <span>Add</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                          {/* Action Trigger */}
                          {!isUser &&
                            msg.supportAction &&
                            msg.supportAction !== "none" && (
                              <div className="mt-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleActionClick(msg.supportAction!)
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-3 py-1.5 text-[11px] font-semibold text-cream transition-colors hover:bg-terracotta"
                                >
                                  {msg.supportAction === "book_table" && (
                                    <>
                                      <ArrowUpRight className="h-3.5 w-3.5 text-[#E6B15C]" />
                                      <span>Book a Table</span>
                                    </>
                                  )}
                                  {msg.supportAction === "open_cart" && (
                                    <>
                                      <ShoppingBag className="h-3.5 w-3.5 text-[#E6B15C]" />
                                      <span>Open My Order Bag</span>
                                    </>
                                  )}
                                  {msg.supportAction === "directions" && (
                                    <>
                                      <MapPin className="h-3.5 w-3.5 text-[#E6B15C]" />
                                      <span>Location &amp; Hours</span>
                                    </>
                                  )}
                                  {msg.supportAction === "human_support" && (
                                    <>
                                      <Headphones className="h-3.5 w-3.5 text-[#E6B15C]" />
                                      <span>Open Live Chat Support</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                        </div>

                        {/* Quick Replies for the latest AI bubble */}
                        {isLastAssistant &&
                          msg.quickReplies &&
                          msg.quickReplies.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {msg.quickReplies.map((replyPrompt) => (
                                <button
                                  key={replyPrompt}
                                  type="button"
                                  onClick={() => void sendMessage(replyPrompt)}
                                  className="rounded-full border border-terracotta/30 bg-cream-soft px-2.5 py-1 text-[11px] font-medium text-terracotta transition-colors hover:bg-terracotta hover:text-cream"
                                >
                                  {replyPrompt}
                                </button>
                              ))}
                            </div>
                          )}
                      </div>
                    );
                  })}

                  {isSending && (
                    <div className="flex items-start">
                      <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-espresso/10 bg-cream-soft px-3.5 py-2.5 text-xs font-medium text-espresso/75">
                        <span className="flex gap-1" aria-hidden="true">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-terracotta [animation-delay:0ms]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-terracotta [animation-delay:150ms]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-terracotta [animation-delay:300ms]" />
                        </span>
                        <span>Aroma is simmering a reply...</span>
                      </div>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>

                {/* Chat Composer */}
                <form
                  onSubmit={handleChatSubmit}
                  className="border-t border-espresso/10 bg-cream-soft p-3"
                >
                  <div className="flex items-center gap-2">
                    <label htmlFor="masala-chat-input" className="sr-only">
                      Ask Aroma about dishes, spice levels, or bookings
                    </label>
                    <input
                      ref={inputRef}
                      id="masala-chat-input"
                      type="text"
                      maxLength={600}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask about spice, dishes, combos..."
                      className="min-w-0 flex-1 rounded-full border border-espresso/20 bg-cream px-4 py-2.5 text-sm text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSending || input.trim().length === 0}
                      aria-label="Send message"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terracotta text-cream shadow-xs transition-colors hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-espresso/60">
                    <span>Ask for combos, allergies, or directions</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("support")}
                      className="font-semibold text-terracotta hover:underline"
                    >
                      Need human help?
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* Chat Support Desk Tab */
              <div
                data-lenis-prevent
                className="flex-1 space-y-4 overflow-y-auto p-4"
              >
                <div className="rounded-2xl border border-espresso/10 bg-cream-soft p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span>Masala Theory Host Desk</span>
                    </span>
                    <span className="rounded-full bg-terracotta/12 px-2.5 py-0.5 text-[10px] font-semibold text-terracotta">
                      {SITE_CONFIG.hours}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-espresso/75">
                    Reach our team directly for active order assistance, allergy notes,
                    group tables, or private catering.
                  </p>
                </div>

                {/* Active Support Tickets Thread */}
                {tickets.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-terracotta">
                      Your Support Tickets
                    </p>
                    {tickets.map((t) => (
                      <div
                        key={t.ticketId}
                        className="rounded-2xl border border-emerald-800/20 bg-emerald-50/80 p-3.5 text-xs text-espresso"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm text-emerald-950">
                            {t.ticketId} · {t.topic}
                          </span>
                          <span className="rounded-full bg-emerald-800 px-2 py-0.5 text-[10px] font-semibold text-cream">
                            Logged
                          </span>
                        </div>
                        <p className="mt-1.5 text-espresso/85">{t.message}</p>
                        <p className="mt-1.5 text-[11px] text-emerald-900">
                          {t.statusNote}
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleTicketWhatsAppOrCopy(t)}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-espresso px-3 py-1.5 text-[11px] font-semibold text-cream transition-colors hover:bg-terracotta"
                        >
                          {hasConfiguredWhatsApp ? (
                            <>
                              <MessageCircle className="h-3.5 w-3.5 text-[#E6B15C]" />
                              <span>Escalate on WhatsApp</span>
                            </>
                          ) : copiedTicketId === t.ticketId ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span>Ticket Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#E6B15C]" />
                              <span>Copy Ticket Details</span>
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Support Intake Form */}
                <form
                  onSubmit={handleSupportSubmit}
                  noValidate
                  className="space-y-3 rounded-2xl border border-espresso/10 bg-cream-soft p-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-espresso">Topic</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {SUPPORT_TOPICS.map((item) => {
                        const selected = item === topic;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setTopic(item)}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              selected
                                ? "border-terracotta bg-terracotta text-cream"
                                : "border-espresso/15 bg-cream text-espresso/80 hover:border-terracotta/50"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="support-name"
                      className="block text-xs font-semibold text-espresso"
                    >
                      Your Name
                    </label>
                    <input
                      id="support-name"
                      type="text"
                      required
                      value={supportName}
                      onChange={(e) => setSupportName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="mt-1 w-full rounded-xl border border-espresso/20 bg-cream px-3 py-2 text-sm text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="support-contact"
                      className="block text-xs font-semibold text-espresso"
                    >
                      Phone or Email
                    </label>
                    <input
                      id="support-contact"
                      type="text"
                      required
                      value={supportContact}
                      onChange={(e) => setSupportContact(e.target.value)}
                      placeholder="+91 98XXX XXXXX or you@example.com"
                      className="mt-1 w-full rounded-xl border border-espresso/20 bg-cream px-3 py-2 text-sm text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="support-message"
                      className="block text-xs font-semibold text-espresso"
                    >
                      Message for our Support Desk
                    </label>
                    <textarea
                      id="support-message"
                      rows={3}
                      required
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      placeholder="Share your order, table request, or allergy details..."
                      className="mt-1 w-full resize-none rounded-xl border border-espresso/20 bg-cream px-3 py-2 text-sm text-espresso placeholder:text-espresso/45 focus:border-terracotta focus:outline-none"
                    />
                  </div>

                  {hasConversationHistory && (
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-espresso/80">
                      <input
                        type="checkbox"
                        checked={attachTranscript}
                        onChange={(e) => setAttachTranscript(e.target.checked)}
                        className="h-3.5 w-3.5 accent-terracotta"
                      />
                      <span>Attach my Aroma AI chat summary</span>
                    </label>
                  )}

                  {supportError && (
                    <p
                      role="alert"
                      className="rounded-xl bg-red-100 px-3 py-2 text-xs font-medium text-red-900"
                    >
                      {supportError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={supportLoading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-xs font-semibold text-cream shadow-xs transition-colors hover:bg-terracotta disabled:opacity-60"
                  >
                    <Headphones className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {supportLoading
                        ? "Sending to Host Desk..."
                        : "Send to Support Desk"}
                    </span>
                  </button>
                </form>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
