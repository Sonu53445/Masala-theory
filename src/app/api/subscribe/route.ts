import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // Optional webhook forwarder once an email service (Resend/Mailchimp/Brevo/Formspree) is configured
    const webhookUrl = process.env.OFFERS_WEBHOOK_URL;
    if (webhookUrl) {
      const upstream = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "masala-theory-offers" }),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          { message: "Email service rejected the request." },
          { status: 502 }
        );
      }
      return NextResponse.json({
        message: "You are on the list for Masala Theory offers.",
      });
    }

    return NextResponse.json({
      message:
        "Email validated (placeholder mode). Let us know which email service to connect.",
    });
  } catch {
    return NextResponse.json(
      { message: "Invalid request payload." },
      { status: 400 }
    );
  }
}
