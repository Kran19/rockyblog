import { SITE_URL, getCanonicalUrl } from "@/lib/seo"
import {
  SCHEMA_CONTEXT,
  SITE_CANONICAL_URL,
  SchemaNode,
  cleanText,
  compactObject,
} from "./types"

export interface BreadcrumbInputItem {
  name: string
  /** Relative site path (e.g. "/blog") or canonical stock-247.com URL */
  path: string
}

export interface BreadcrumbSchemaOptions {
  /** Optional page canonical URL used to form a unique @id (defaults to last breadcrumb item URL) */
  pageUrl?: string
  includeContext?: boolean
}

function normalizeInternalBreadcrumbUrl(input: string): string | null {
  const raw = cleanText(input)
  if (!raw) return null

  // Relative internal path
  if (raw.startsWith("/")) {
    if (raw.startsWith("//")) return null
    return getCanonicalUrl(raw)
  }

  // Absolute URL must strictly belong to SITE_URL (never external URLs)
  try {
    const parsed = new URL(raw)
    const siteParsed = new URL(SITE_URL)
    if (parsed.origin !== siteParsed.origin) {
      return null
    }
    return getCanonicalUrl(parsed.pathname)
  } catch {
    return null
  }
}

/**
 * Builds a Schema.org BreadcrumbList entity.
 *
 * Guarantees:
 * - Homepage ("https://stock-247.com/") is always position 1
 * - All item URLs are canonical internal URLs (external URLs are rejected)
 * - Duplicate entries by URL are removed
 * - Positions are strictly sequential (1, 2, 3, ...)
 */
export function buildBreadcrumbSchema(
  items: BreadcrumbInputItem[],
  options: BreadcrumbSchemaOptions = {}
): SchemaNode | null {
  if (!Array.isArray(items) || items.length === 0) return null

  const normalized: Array<{ name: string; item: string }> = []
  const seenUrls = new Set<string>()

  // Always ensure Homepage is position 1
  const firstNormalizedUrl = items[0] ? normalizeInternalBreadcrumbUrl(items[0].path) : null
  if (firstNormalizedUrl !== SITE_CANONICAL_URL) {
    normalized.push({ name: "Home", item: SITE_CANONICAL_URL })
    seenUrls.add(SITE_CANONICAL_URL)
  }

  for (const entry of items) {
    if (!entry) continue
    const name = cleanText(entry.name)
    const itemUrl = normalizeInternalBreadcrumbUrl(entry.path)
    if (!name || !itemUrl) continue
    if (seenUrls.has(itemUrl)) continue

    seenUrls.add(itemUrl)
    normalized.push({ name, item: itemUrl })
  }

  if (normalized.length === 0) return null

  const lastUrl = normalized[normalized.length - 1].item
  const resolvedPageUrl = options.pageUrl
    ? normalizeInternalBreadcrumbUrl(options.pageUrl) || lastUrl
    : lastUrl

  return compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": "BreadcrumbList",
    "@id": `${resolvedPageUrl}#breadcrumb`,
    itemListElement: normalized.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  })
}
