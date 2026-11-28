import { Resend } from "resend";
import { SITE_CONFIG } from "@/lib/site-config";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export async function sendNewCommentNotification({
  postSlug,
  name,
  content,
}: {
  postSlug: string;
  name: string;
  content: string;
}) {
  const resend = getResendClient();
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!resend || !adminEmail) return;

  try {
    await resend.emails.send({
      from: `${SITE_CONFIG.name} <onboarding@resend.dev>`,
      to: adminEmail,
      subject: `[New Comment] ${postSlug} — ${name}`,
      text: `A new comment was submitted:\n\nArticle: ${SITE_CONFIG.url}/blog/${postSlug}\nName: ${name}\nComment:\n${content}\n\nModerate in /admin: ${SITE_CONFIG.url}/admin`,
    });
  } catch {
    // Do not fail comment submission if email fails
  }
}

export async function sendAdminReplyNotification({
  toEmail,
  postSlug,
  replyContent,
}: {
  toEmail: string;
  postSlug: string;
  replyContent: string;
}) {
  const resend = getResendClient();
  if (!resend || !toEmail) return;

  try {
    await resend.emails.send({
      from: `${SITE_CONFIG.name} <onboarding@resend.dev>`,
      to: toEmail,
      subject: `New reply to your comment on ${SITE_CONFIG.name}`,
      text: `Hello!\n\nThe ${SITE_CONFIG.name} author replied to your comment:\n\n"${replyContent}"\n\nView article: ${SITE_CONFIG.url}/blog/${postSlug}`,
    });
  } catch {
    // Non-blocking notification
  }
}

export async function sendContactEmail({
  name,
  email,
  message,
}: {
  name: string;
  email: string;
  message: string;
}) {
  const resend = getResendClient();
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!resend || !adminEmail) return false;

  try {
    await resend.emails.send({
      from: `${SITE_CONFIG.name} Contact <onboarding@resend.dev>`,
      to: adminEmail,
      replyTo: email,
      subject: `[Contact Form] Message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });
    return true;
  } catch {
    return false;
  }
}

