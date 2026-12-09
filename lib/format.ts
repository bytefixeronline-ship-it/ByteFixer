const KNOWN_TAG_LABELS: Record<string, string> = {
  android: "Android",
  whatsapp: "WhatsApp",
  "google-drive": "Google Drive",
  "windows-11": "Windows 11",
  "pc-speed": "PC Speed",
  iphone: "iPhone",
};

/**
 * Converts a tag slug or raw tag into a clean display label.
 */
export function formatTagLabel(tagOrSlug: string): string {
  const normalized = tagOrSlug
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");

  if (!normalized) return "Tech Guide";
  if (KNOWN_TAG_LABELS[normalized]) {
    return KNOWN_TAG_LABELS[normalized];
  }

  return normalized
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Formats an ISO/YYYY-MM-DD date string as "Dec 9, 2026".
 */
export function formatPublishedDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Formats an ISO/YYYY-MM-DD date string as "Dec 2026".
 */
export function formatUpdatedMonthYear(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Returns true only when `updated` is strictly later than `published`.
 */
export function isUpdatedAfterPublished(
  published: string,
  updated?: string
): boolean {
  if (!updated) return false;
  const pubTime = new Date(published).getTime();
  const updTime = new Date(updated).getTime();
  if (Number.isNaN(pubTime) || Number.isNaN(updTime)) return false;
  return updTime > pubTime;
}

