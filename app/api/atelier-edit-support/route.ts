import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_ATTACHMENT_SIZE = 2 * 1024 * 1024;

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: Request) {
  try {
    const contentLength = Number(
      request.headers.get("content-length") || "0"
    );

    if (contentLength > 3 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Request is too large." },
        { status: 413 }
      );
    }

    const form = await request.formData();

    // Simple bot trap.
    if (clean(form.get("website"))) {
      return NextResponse.json({ ok: true });
    }


    const secret = process.env.TURNSTILE_SECRET_KEY;
    const token = clean(form.get("cf-turnstile-response"));

    if (!secret) {
      return NextResponse.json(
        { message: "Support security is unavailable." },
        { status: 503 }
      );
    }

    if (!token || token.length > 2048) {
      return NextResponse.json(
        { message: "Please complete the security check." },
        { status: 400 }
      );
    }

    const verification = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret,
          response: token,
        }),
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      }
    );

    const result = await verification.json();

    if (
      !verification.ok ||
      result.success !== true ||
      result.action !== "atelier_support" ||
      !["mehdilabssis.com", "www.mehdilabssis.com"].includes(result.hostname)
    ) {
      return NextResponse.json(
        { message: "Security verification failed. Please try again." },
        { status: 403 }
      );
    }

    const name = clean(form.get("name"));
    const email = clean(form.get("email"));
    const storeUrl = clean(form.get("storeUrl"));
    const themeVersion = clean(form.get("themeVersion"));
    const subject = clean(form.get("subject"));
    const description = clean(form.get("description"));

    if (
      !name ||
      !email ||
      !storeUrl ||
      !themeVersion ||
      !subject ||
      !description
    ) {
      return NextResponse.json(
        { message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const supportEmail = process.env.ATELIER_EDIT_SUPPORT_EMAIL;
    const fromEmail =
      process.env.ATELIER_EDIT_SUPPORT_FROM || process.env.LOOK_JOURNAL_SUPPORT_FROM ||
      "Atelier Edit Support <onboarding@resend.dev>";

    if (!resendApiKey || !supportEmail) {
      return NextResponse.json(
        {
          message:
            "Support email is not configured yet. Please try again later.",
        },
        { status: 503 }
      );
    }

    const attachment = form.get("attachment");
    const attachments: Array<{ filename: string; content: string }> = [];

    if (attachment instanceof File && attachment.size > 0) {
      if (attachment.size > MAX_ATTACHMENT_SIZE) {
        return NextResponse.json(
          { message: "Attachment must be 2 MB or smaller." },
          { status: 400 }
        );
      }

      const bytes = Buffer.from(await attachment.arrayBuffer());

      attachments.push({
        filename: attachment.name || "attachment",
        content: bytes.toString("base64"),
      });
    }

    const html = `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
        <h2>Atelier Edit support request</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Store URL:</strong> ${escapeHtml(storeUrl)}</p>
        <p><strong>Theme version:</strong> ${escapeHtml(themeVersion)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <hr />
        <p><strong>Description</strong></p>
        <p>${escapeHtml(description).replaceAll("\n", "<br />")}</p>
      </div>
    `;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [supportEmail],
        reply_to: email,
        subject: `[Atelier Edit] ${subject}`,
        html,
        attachments: attachments.length ? attachments : undefined,
      }),
    });

    if (!resendResponse.ok) {
      const details = await resendResponse.text();
      console.error("Atelier Edit support email error:", details);

      return NextResponse.json(
        { message: "Unable to send the request. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Atelier Edit support route error:", error);

    return NextResponse.json(
      { message: "Unable to send the request. Please try again." },
      { status: 500 }
    );
  }
}
