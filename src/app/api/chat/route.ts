import { NextResponse } from "next/server";
import { MENU_ITEMS, ORDER_SETTINGS, SIGNATURE_SHOWCASE, getDishPrice } from "@/data/menu";
import { SITE_CONFIG } from "@/data/site";
import type { CartSnapshotItem, SupportAction } from "@/lib/chat-types";

interface IncomingMessage {
  role?: string;
  text?: string;
}

interface ChatRequestBody {
  messages?: IncomingMessage[];
  cartItems?: CartSnapshotItem[];
  cartSubtotal?: number;
}

interface GeminiStructuredPayload {
  reply?: string;
  suggestedDishIds?: string[];
  quickReplies?: string[];
  supportAction?: SupportAction;
}

const VALID_DISH_IDS = MENU_ITEMS.map((item) => item.id);
const VALID_DISH_ID_SET = new Set(VALID_DISH_IDS);
const VALID_ACTIONS = new Set<SupportAction>([
  "none",
  "book_table",
  "open_cart",
  "human_support",
  "directions",
]);

const MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-3.5-flash",
];

function buildMenuCatalogText(): string {
  return MENU_ITEMS.map((dish) => {
    const halfText = dish.supportsHalf
      ? `, Half ₹${getDishPrice(dish, "half")}`
      : "";
    const ingText = dish.ingredients.map((i) => `${i.name} (${i.quantity})`).join(", ");
    const extrasText = dish.extras.map((e) => `${e.name} (+₹${e.priceInr})`).join(", ");
    return [
      `- id: "${dish.id}" | ${dish.name} (${dish.category}, ${dish.isVeg ? "Veg" : "Non-Veg"})`,
      `  Price: Full ₹${dish.priceInr}${halfText}${dish.badge ? ` | Badge: ${dish.badge}` : ""}`,
      `  Description: ${dish.description}`,
      `  Ingredients: ${ingText}`,
      `  Extras: ${extrasText}`,
    ].join("\n");
  }).join("\n");
}

function buildSystemInstruction(
  cartItems: CartSnapshotItem[],
  cartSubtotal: number
): string {
  const cartSummary =
    cartItems.length > 0
      ? cartItems
          .map(
            (item) =>
              `${item.quantity}x ${item.name}${item.portion ? ` (${item.portion})` : ""}${
                item.extras.length ? ` [+ ${item.extras.join(", ")}]` : ""
              } = ₹${item.unitPriceInr * item.quantity}`
          )
          .join("; ") + ` (Current bag subtotal: ₹${cartSubtotal})`
      : "Bag is currently empty.";

  return `You are "Aroma", the warm, witty, and knowledgeable culinary concierge & dining assistant for ${SITE_CONFIG.name} (${SITE_CONFIG.subtitle}).

RESTAURANT FACTS (use ONLY these verified facts, never invent dishes, prices, or claims):
- Name: ${SITE_CONFIG.name}
- Tagline: "${SITE_CONFIG.description}"
- Story: ${SITE_CONFIG.story.detail}
- Location: ${SITE_CONFIG.cityAndAddress}
- Hours: ${SITE_CONFIG.hours}
- Kitchen type: ${SITE_CONFIG.foodType}
- Ordering modes: Delivery, Takeaway, or Dine-in (via direct WhatsApp order checkout on the Order section). Tax: ${ORDER_SETTINGS.taxPercent}%, Delivery fee: ₹${ORDER_SETTINGS.deliveryFeeInr}.
- Table reservations: Guests can book directly in the "Book a table" section on the page.
- Live human support: Guests can switch to the "Chat Support" tab inside this chat widget for order issues, special allergy requests, large group bookings, or catering inquiries.
- Signature showcase spread: ${SIGNATURE_SHOWCASE.centerDish.name} (${SIGNATURE_SHOWCASE.centerDish.description}).

FULL MENU CATALOG (exact prices in INR):
${buildMenuCatalogText()}

GUEST'S CURRENT BAG:
${cartSummary}

PERSONALITY & RESPONSE RULES:
1. Be warm, appetizing, concise (2-4 sentences unless building a multi-course feast or budget breakdown), and genuinely helpful.
2. Only recommend dishes from the FULL MENU CATALOG above using exact names and INR prices. Never invent menu items.
3. Whenever you recommend specific dishes from the menu, include their exact "id" values in suggestedDishIds (up to 3 most relevant dishes) so interactive "Add to Bag" cards appear for the guest.
4. Provide 2-3 short, natural follow-up prompts in quickReplies (each under 38 characters).
5. Set supportAction thoughtfully:
   - "book_table" if they ask to reserve/book a table
   - "open_cart" if they ask to review their bag/checkout
   - "directions" if they ask for location, address, map, or directions
   - "human_support" if they have a complaint, refund/order issue, severe allergy/custom catering request, or ask for a human agent
   - "none" otherwise
6. Always output valid JSON matching the requested schema.`;
}

function toGeminiContents(messages: IncomingMessage[]) {
  const sanitized = messages
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      text: (m.text || "").trim().slice(0, 1200),
    }))
    .filter((m) => m.text.length > 0)
    .slice(-14);

  // Gemini requires conversation history to start with a user turn and alternate roles
  const firstUserIdx = sanitized.findIndex((m) => m.role === "user");
  if (firstUserIdx === -1) return [];

  const sliced = sanitized.slice(firstUserIdx);
  const alternating: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

  for (const msg of sliced) {
    const prev = alternating[alternating.length - 1];
    if (prev && prev.role === msg.role) {
      prev.parts[0].text += `\n${msg.text}`;
    } else {
      alternating.push({
        role: msg.role as "user" | "model",
        parts: [{ text: msg.text }],
      });
    }
  }

  return alternating;
}

function parseGeminiResponse(rawText: string): GeminiStructuredPayload {
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as GeminiStructuredPayload;
    if (parsed && typeof parsed.reply === "string" && parsed.reply.trim()) {
      return parsed;
    }
  } catch {
    // Fall back to plain text response below
  }

  return {
    reply:
      rawText.trim() ||
      "I am right here to help you explore our menu, plan a feast, or connect you with our support desk.",
    suggestedDishIds: [],
    quickReplies: ["Chef's favorites", "Veg recommendations", "Book a table"],
    supportAction: "none",
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const cartItems = Array.isArray(body.cartItems) ? body.cartItems.slice(0, 20) : [];
    const cartSubtotal =
      typeof body.cartSubtotal === "number" && Number.isFinite(body.cartSubtotal)
        ? Math.max(0, Math.round(body.cartSubtotal))
        : 0;

    const contents = toGeminiContents(messages);
    if (contents.length === 0) {
      return NextResponse.json(
        { message: "Please type a message so Aroma can help." },
        { status: 400 }
      );
    }

    const apiKey = (
      process.env.GOOGLE_API_KEY ||
      process.env.GEMINI_API_KEY ||
      ""
    ).trim();

    if (!apiKey) {
      return NextResponse.json({
        reply:
          "Our AI kitchen concierge is temporarily offline, but you can browse dishes above or switch to the Chat Support tab to reach our host desk directly.",
        suggestedDishIds: ["butter-chicken", "paneer-tikka"],
        quickReplies: ["Open Chat Support", "Show Map"],
        supportAction: "human_support" satisfies SupportAction,
        isFallback: true,
      });
    }

    const systemInstruction = buildSystemInstruction(cartItems, cartSubtotal);

    const requestPayload = {
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents,
      generationConfig: {
        temperature: 0.72,
        maxOutputTokens: 550,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            reply: { type: "STRING" },
            suggestedDishIds: {
              type: "ARRAY",
              items: { type: "STRING", enum: VALID_DISH_IDS },
            },
            quickReplies: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
            supportAction: {
              type: "STRING",
              enum: [
                "none",
                "book_table",
                "open_cart",
                "human_support",
                "directions",
              ],
            },
          },
          required: [
            "reply",
            "suggestedDishIds",
            "quickReplies",
            "supportAction",
          ],
        },
      },
    };

    let lastStatus = 502;

    for (const model of MODEL_CANDIDATES) {
      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(requestPayload),
          signal: AbortSignal.timeout(15000),
        }
      );

      if (!upstream.ok) {
        lastStatus = upstream.status;
        // Retry next model on model availability or transient rate-limit errors
        if (upstream.status === 404 || upstream.status === 429 || upstream.status >= 500) {
          continue;
        }
        break;
      }

      const data = (await upstream.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };

      const rawText =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() || "";

      if (!rawText) {
        continue;
      }

      const parsed = parseGeminiResponse(rawText);

      const safeDishes = Array.isArray(parsed.suggestedDishIds)
        ? Array.from(
            new Set(
              parsed.suggestedDishIds.filter((id) => VALID_DISH_ID_SET.has(id))
            )
          ).slice(0, 3)
        : [];

      const safeQuickReplies = Array.isArray(parsed.quickReplies)
        ? parsed.quickReplies
            .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
            .map((q) => q.trim().slice(0, 42))
            .slice(0, 3)
        : [];

      const safeAction: SupportAction =
        parsed.supportAction && VALID_ACTIONS.has(parsed.supportAction)
          ? parsed.supportAction
          : "none";

      return NextResponse.json({
        reply: (parsed.reply || "").trim(),
        suggestedDishIds: safeDishes,
        quickReplies: safeQuickReplies,
        supportAction: safeAction,
        modelUsed: model,
      });
    }

    return NextResponse.json(
      {
        reply:
          "Our kitchen AI is a little busy right now! You can still tap any dish on the menu, or switch to Chat Support for direct assistance from our host team.",
        suggestedDishIds: ["butter-chicken", "paneer-tikka", "gulab-jamun"],
        quickReplies: ["Open Chat Support", "Book a table"],
        supportAction: "human_support" satisfies SupportAction,
        isFallback: true,
        upstreamStatus: lastStatus,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid chat request payload." },
      { status: 400 }
    );
  }
}
