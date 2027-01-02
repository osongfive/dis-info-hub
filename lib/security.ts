/**
 * Basic text sanitization to prevent common injection characters
 */
export function sanitizeText(input: string, maxLength: number = 1000): string {
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/[<>{}]/g, "");
}

/**
 * Standardized HTML sanitization configuration for the project.
 * Used for AI-generated content and admin descriptions.
 *
 * isomorphic-dompurify is lazy-loaded (require inside the function body)
 * because its top-level require("jsdom") triggers ERR_REQUIRE_ESM at module
 * evaluation time on Vercel: jsdom@28 → html-encoding-sniffer → @exodus/bytes
 * is ESM-only and cannot be require()'d in CommonJS.  Routes that only need
 * isUrlSafe / sanitizeText (e.g. /api/process-doc) must never pull in jsdom.
 */
export function sanitizeHtml(html: string): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- see above
  const DOMPurify = require("isomorphic-dompurify");
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p", "strong", "em", "ul", "ol", "li", "br", "span", "a", 
      "h1", "h2", "h3", "h4", "blockquote", "code", "pre",
      "table", "thead", "tbody", "tr", "th", "td"
    ],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
    FORBID_TAGS: ["script", "iframe", "object", "embed", "form", "input"],
    FORBID_ATTR: ["onerror", "onclick", "onload", "onmouseover"],
  });
}

/**
 * SSRF Protection: Validates that a URL is safe to fetch from the server side.
 * Blocks localhost and private IP ranges.
 */
export function isUrlSafe(urlStr: string): boolean {
  try {
    const url = new URL(urlStr);
    if (url.protocol !== "https:") return false;

    const hostname = url.hostname.toLowerCase();

    // Block localhost and private IP ranges
    const privatePatterns = [
      /^localhost$/,
      /^127\./,
      /^10\./,
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
      /^192\.168\./,
      /^169\.254\./, // Link-local / Cloud metadata
      /^0\./,
      /^::1$/,
      /^fc00:/,
      /^fe80:/,
    ];

    return !privatePatterns.some((pattern) => pattern.test(hostname));
  } catch {
    return false;
  }
}

/**
 * Escapes user input before it is placed inside email HTML.
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Returns a same-origin path for a caller-supplied redirect target, or the
 * fallback. Parsing (rather than a prefix check) also rejects "javascript:",
 * "/\\evil.com" and "/.//evil.com".
 */
export function safeRedirectPath(value: string | null, origin: string, fallback: string): string {
  if (!value) return fallback;
  try {
    const url = new URL(value, origin);
    if (url.origin !== origin || url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
