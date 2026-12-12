export const SITE_CONFIG = {
  name: "ByteFixer",
  domain: "bytefixer.online",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bytefixer.online",
  tagline: "Fast Fixes for Everyday Tech Problems",
  description:
    "Simple, step-by-step tech & software troubleshooting guides for phone, PC, and everyday apps. Fix your tech problem in 10 seconds.",
  author: {
    name: "ByteFixer Team",
    bio: "Tech writers and troubleshooters sharing clear, step-by-step guides for phone, laptop, and everyday software issues worldwide.",
  },
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61576030033066",
  },
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const FOOTER_LEGAL_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Terms", href: "/terms" },
] as const;
