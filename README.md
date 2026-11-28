# ByteFixer (`bytefixer.online`)

Production-ready, SEO-optimized **How-To Tech & Software Problem Solving** blog built for Indian mobile-first users in **Hinglish (Hindi + English)**.

## Tech Stack
- **Framework:** Next.js 16 (App Router, TypeScript, Turbopack)
- **Styling:** Tailwind CSS v4 (Light-only clean design system)
- **Content:** Markdown/MDX files in `/content/posts` (`gray-matter`, `remark`/`rehype`, `rehype-pretty-code` + `shiki`)
- **Search:** Pagefind static search (`postbuild`) with automatic local dev fallback
- **Database:** Supabase PostgreSQL (comments, helpful votes, newsletter subscribers, topic requests) with RLS
- **Security:** Cloudflare Turnstile, Zod validation, XSS sanitization, IP-hashed rate limiting, `httpOnly` HMAC admin session, CSP & security headers
- **Email:** Resend (comment alerts, author reply notifications, contact form)

---

## 1. Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your keys:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `NEXT_PUBLIC_SITE_URL` (`https://bytefixer.online` in production, `http://localhost:3000` locally)
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`
   - `RESEND_API_KEY`, `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`, `SESSION_SECRET` (random 32+ char string)
   - `NEXT_PUBLIC_ANALYTICS_ID` (optional: GA `G-...` or Plausible domain)

3. **Setup Supabase Database:**
   Open your Supabase project's **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).

4. **Run Development Server:**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`. Admin panel is at `http://localhost:3000/admin`.

5. **Production Build & Pagefind Search Index:**
   ```bash
   npm run build
   npm run start
   ```

---

## 2. How to Add a New Article

Create a new `.mdx` or `.md` file inside `/content/posts/`, for example `/content/posts/my-new-fix.mdx`:

```yaml
---
title: "Laptop Wi-Fi Connected But No Internet? 5 Easy Fixes"
slug: "laptop-wifi-no-internet-fix"
description: "150-160 character SEO meta description explaining the problem and solution."
category: "Windows Fixes" # Android Tips | iPhone Tips | Windows Fixes | WhatsApp & Social Apps | AI Tools | Excel & Office
tags:
  - windows-11
  - wifi
date: "2026-11-28"
updated: "2026-11-28"
author: "ByteFixer Team"
image: "/images/posts/windows-laptop-slow.svg"
imageAlt: "Descriptive alt text for the cover image"
quickAnswer: "10-second summary of the fastest fix shown at the top of the article."
featured: false
draft: false
faq:
  - question: "Common question?"
    answer: "Clear Hinglish answer."
---
```

You can also use GitHub-style callouts inside your article body:
- `> [!TIP]` — Green Pro Tip box
- `> [!WARNING]` — Amber Warning box
- `> [!NOTE]` — Blue Note box

Set `draft: true` while writing; draft posts are automatically excluded from public pages, sitemap, and RSS feed.

---

## 3. Deploy to Vercel & Connect Domain

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** (`vercel.com/new`).
3. Add all environment variables from `.env.example` in **Vercel Project Settings > Environment Variables**.
4. Deploy — Vercel automatically runs `npm run build` (which triggers `postbuild` to generate the Pagefind search index).
5. **Connect Custom Domain (`bytefixer.online`):**
   - Go to **Vercel Project > Settings > Domains** and add `bytefixer.online` and `www.bytefixer.online`.
   - Add the DNS records (`A` record `@ -> 76.76.21.21` and `CNAME www -> cname.vercel-dns.com`) in your domain registrar (e.g., Cloudflare, GoDaddy, Namecheap).
   - Once SSL is active, ensure `NEXT_PUBLIC_SITE_URL=https://bytefixer.online` is set and redeploy.
