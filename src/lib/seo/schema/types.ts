import { SITE_URL, getCanonicalUrl } from "@/lib/seo"

export const SCHEMA_CONTEXT = "https://schema.org" as const
export const SITE_CANONICAL_URL = getCanonicalUrl("/")
export const ORGANIZATION_ID = `${SITE_CANONICAL_URL}#organization`
export const WEBSITE_ID = `${SITE_CANONICAL_URL}#website`
export const LOGO_ID = `${SITE_CANONICAL_URL}#logo`

export const BRAND_INFO = {
  name: "Stock247",
  alternateName: "stock-247.com",
  url: SITE_CANONICAL_URL,
  logoUrl: `${SITE_URL}/icon.png`,
  logoWidth: 1024,
  logoHeight: 1024,
  defaultDescription:
    "Stock247 provides stock market analysis, options trading strategies, technical guides, and market insights.",
  supportEmail: "support@stock-247.com",
  contactUrl: getCanonicalUrl("/contact"),
  inLanguage: "en",
} as const

export type JsonLdValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | JsonLdObject
  | JsonLdValue[]

export interface JsonLdObject {
  [key: string]: JsonLdValue
}

export interface SchemaNode extends JsonLdObject {
  "@context"?: typeof SCHEMA_CONTEXT
  "@type": string | string[]
  "@id"?: string
}

export interface SchemaGraph extends JsonLdObject {
  "@context": typeof SCHEMA_CONTEXT
  "@graph": SchemaNode[]
}

export interface IdReference extends JsonLdObject {
  "@id": string
}

/**
 * Strips HTML tags and normalizes whitespace into clean plain text.
 */
export function stripHtml(input?: string | null): string {
  if (!input) return ""
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Trims a string and returns undefined if empty.
 */
export function cleanText(input?: string | null): string | undefined {
  if (typeof input !== "string") return undefined
  const trimmed = input.replace(/\s+/g, " ").trim()
  return trimmed.length > 0 ? trimmed : undefined
}

/**
 * Resolves a relative path or absolute http(s) URL into a valid absolute URL.
 * Rejects javascript:, data:, mailto:, and malformed strings.
 */
export function resolveAbsoluteUrl(input?: string | null): string | undefined {
  const raw = cleanText(input)
  if (!raw) return undefined

  if (raw.startsWith("/")) {
    // Reject protocol-relative URLs like //evil.com
    if (raw.startsWith("//")) return undefined
    const normalized = raw.replace(/\/{2,}/g, "/")
    return `${SITE_URL}${normalized}`
  }

  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return undefined
    }
    return parsed.toString()
  } catch {
    return undefined
  }
}

/**
 * Converts a Date or date string to ISO-8601 format.
 * Never fabricates a current timestamp for missing or invalid dates.
 */
export function toIsoDateString(value?: Date | string | null): string | undefined {
  if (value === null || value === undefined) return undefined
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString()
}

/**
 * Converts a name or slug into a URL-safe stable fragment identifier.
 */
export function toSafeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/**
 * Removes undefined/null/empty-array entries from an object shallowly.
 */
export function compactObject<T extends JsonLdObject>(obj: T): T {
  const result: JsonLdObject = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null) continue
    if (typeof value === "string" && value.trim() === "") continue
    if (Array.isArray(value) && value.length === 0) continue
    result[key] = value
  }
  return result as T
}

/**
 * Safely serializes JSON-LD for embedding inside a <script type="application/ld+json"> tag.
 * Escapes `<` and Unicode line/paragraph separators to prevent script-tag breakout / XSS.
 */
export function serializeSchema(
  schema: SchemaGraph | SchemaNode | null | undefined
): string | null {
  if (!schema) return null
  return JSON.stringify(schema)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029")
}
