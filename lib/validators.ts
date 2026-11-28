import { z } from "zod";

/**
 * Strips HTML tags and normalizes whitespace to prevent XSS in stored text.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>?/gm, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

/**
 * Counts URLs in text so spam comments with > 2 links can be blocked.
 */
export function countUrls(text: string): number {
  const matches = text.match(/(https?:\/\/|www\.)[^\s]+/gi);
  return matches ? matches.length : 0;
}

export const commentSchema = z.object({
  postSlug: z.string().min(1).max(150),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  content: z
    .string()
    .trim()
    .min(3, "Comment must be at least 3 characters")
    .max(1000, "Comment must be under 1000 characters"),
  parentId: z.string().uuid().optional().nullable(),
  turnstileToken: z.string().optional().default(""),
  website: z.string().max(0, "Spam detected").optional().default(""),
});

export const helpfulVoteSchema = z.object({
  slug: z.string().min(1).max(150),
  vote: z.enum(["yes", "no"]),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  turnstileToken: z.string().optional().default(""),
  website: z.string().max(0).optional().default(""),
});

export const topicRequestSchema = z.object({
  name: z.string().trim().max(60).optional().default(""),
  topic: z
    .string()
    .trim()
    .min(5, "Topic must be at least 5 characters")
    .max(500, "Topic must be under 500 characters"),
  turnstileToken: z.string().optional().default(""),
  website: z.string().max(0).optional().default(""),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email address"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000),
  turnstileToken: z.string().optional().default(""),
  website: z.string().max(0).optional().default(""),
});
