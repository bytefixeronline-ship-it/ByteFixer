import { NextResponse } from "next/server";
import { contactSchema, sanitizeText } from "@/lib/validators";
import { getClientIp, verifyTurnstile } from "@/lib/security";
import { sendContactEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please fill in all fields" },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, ip);
    if (!turnstileOk) {
      return NextResponse.json(
        { error: "Security verification failed." },
        { status: 400 }
      );
    }

    const sent = await sendContactEmail({
      name: sanitizeText(parsed.data.name),
      email: parsed.data.email,
      message: sanitizeText(parsed.data.message),
    });

    if (!sent && process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "Failed to send email. Please try again later." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Message received! We will get back to you soon.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

