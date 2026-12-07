import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/data/site";
import type { SupportTopic } from "@/lib/chat-types";

interface SupportRequestBody {
  topic?: SupportTopic;
  name?: string;
  contact?: string;
  message?: string;
  transcriptSummary?: string;
}

const ALLOWED_TOPICS = new Set<SupportTopic>([
  "Order Help",
  "Table Reservation",
  "Allergies & Spice",
  "Catering & Events",
  "Feedback",
]);

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SupportRequestBody;
    const topic: SupportTopic =
      body.topic && ALLOWED_TOPICS.has(body.topic) ? body.topic : "Order Help";
    const name = (body.name || "").trim();
    const contact = (body.contact || "").trim();
    const message = (body.message || "").trim();
    const transcriptSummary = (body.transcriptSummary || "").trim().slice(0, 1500);

    if (name.length < 2) {
      return NextResponse.json(
        { message: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (contact.length < 5) {
      return NextResponse.json(
        { message: "Please provide a valid phone number or email address." },
        { status: 400 }
      );
    }
    if (message.length < 5) {
      return NextResponse.json(
        { message: "Please tell us a little more about how we can help." },
        { status: 400 }
      );
    }

    const ticketNumber = Math.floor(1000 + Math.random() * 9000);
    const ticketId = `MT-${ticketNumber}`;
    const createdAt = new Date().toISOString();

    const webhookUrl = process.env.SUPPORT_WEBHOOK_URL;
    if (webhookUrl) {
      const upstream = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId,
          topic,
          name,
          contact,
          message,
          transcriptSummary,
          restaurant: SITE_CONFIG.name,
          createdAt,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        return NextResponse.json(
          { message: "Support desk webhook returned an error. Please try WhatsApp below." },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      ticketId,
      topic,
      name,
      contact,
      message,
      transcriptSummary: transcriptSummary || undefined,
      createdAt,
      statusNote: `Ticket ${ticketId} logged with the ${SITE_CONFIG.name} desk (${SITE_CONFIG.hours}).`,
    });
  } catch {
    return NextResponse.json(
      { message: "Invalid support request payload." },
      { status: 400 }
    );
  }
}
