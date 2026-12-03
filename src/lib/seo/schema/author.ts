import {
  ORGANIZATION_ID,
  SCHEMA_CONTEXT,
  SITE_CANONICAL_URL,
  SchemaNode,
  cleanText,
  compactObject,
  resolveAbsoluteUrl,
  toSafeSlug,
} from "./types"

/**
 * Only public-safe author fields are accepted.
 * Private fields (email, passwordHash, permissions, role, status) are intentionally excluded.
 */
export interface PublicAuthorInput {
  name?: string | null
  slug?: string | null
  image?: string | null
  bio?: string | null
  designation?: string | null
  socialLinks?: unknown
}

export interface AuthorSchemaOptions {
  /** Only provide if a live, indexable author profile page exists. */
  profileUrl?: string | null
  includeContext?: boolean
}

const ORGANIZATIONAL_AUTHOR_PATTERNS: RegExp[] = [
  /^stock\s*-?\s*247(\s+(team|market\s*team|editorial|editorial\s*team|staff|desk|research|research\s*team|news\s*desk|admin))?$/i,
  /^(editorial|market|research|content|news)\s*(team|staff|desk)$/i,
  /^(admin|administrator|staff|editor|team|guest|anonymous|unknown)$/i,
]

/**
 * Returns true if the author name represents an organizational/editorial entity
 * or generic system account rather than an identifiable individual person.
 */
export function isOrganizationalAuthorName(name: string): boolean {
  const normalized = name.replace(/\s+/g, " ").trim()
  if (!normalized) return true
  return ORGANIZATIONAL_AUTHOR_PATTERNS.some((pattern) => pattern.test(normalized))
}

function extractVerifiedSocialUrls(socialLinks: unknown): {
  sameAs: string[]
  website?: string
} {
  const urls: string[] = []
  let website: string | undefined

  const addCandidate = (value: unknown, isWebsite = false) => {
    if (typeof value !== "string") return
    const resolved = resolveAbsoluteUrl(value)
    if (!resolved || !resolved.startsWith("https://")) return
    // Exclude external referral/gambling redirect links from author identity
    try {
      const parsed = new URL(resolved)
      if (parsed.hostname.includes("rocky11.club")) return
    } catch {
      return
    }
    if (isWebsite && !website) {
      website = resolved
    }
    if (!urls.includes(resolved)) {
      urls.push(resolved)
    }
  }

  if (Array.isArray(socialLinks)) {
    for (const item of socialLinks) {
      addCandidate(item)
    }
  } else if (socialLinks && typeof socialLinks === "object") {
    for (const [key, value] of Object.entries(socialLinks as Record<string, unknown>)) {
      addCandidate(value, key.toLowerCase() === "website")
    }
  }

  return { sameAs: urls, website }
}

/**
 * Computes a stable, non-sensitive @id for an identifiable individual author.
 * Does not expose internal database CUIDs or email addresses.
 */
export function getAuthorSchemaId(author: Pick<PublicAuthorInput, "name" | "slug">): string | null {
  const slugSource = cleanText(author.slug) || cleanText(author.name)
  if (!slugSource) return null
  const safeSlug = toSafeSlug(slugSource)
  if (!safeSlug) return null
  return `${SITE_CANONICAL_URL}#person-${safeSlug}`
}

/**
 * Builds a Schema.org Person entity for an identifiable individual author.
 * Returns null if author is missing, unnamed, or represents the Stock247 organization/team
 * (preventing fabricated Person entities).
 */
export function buildAuthorSchema(
  author: PublicAuthorInput | null | undefined,
  options: AuthorSchemaOptions = {}
): SchemaNode | null {
  if (!author) return null

  const name = cleanText(author.name)
  if (!name || isOrganizationalAuthorName(name)) {
    return null
  }

  const authorId = getAuthorSchemaId(author)
  if (!authorId) return null

  const image = resolveAbsoluteUrl(author.image)
  const description = cleanText(author.bio)
  const jobTitle = cleanText(author.designation)
  const { sameAs, website } = extractVerifiedSocialUrls(author.socialLinks)
  const url = resolveAbsoluteUrl(options.profileUrl) || website

  return compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": "Person",
    "@id": authorId,
    name,
    url,
    image,
    description,
    jobTitle,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    worksFor: { "@id": ORGANIZATION_ID },
  })
}

export interface ResolvedArticleAuthor {
  /** Typed @id reference to embed in BlogPosting.author */
  authorRef: { "@type": "Person" | "Organization"; "@id": string }
  /** Person entity to include in the page @graph (null when Organization is the author) */
  personNode: SchemaNode | null
}

/**
 * Resolves an article's author to either a real Person entity (with @id reference)
 * or the Stock247 Organization entity when no identifiable individual author exists.
 */
export function resolveArticleAuthor(
  author: PublicAuthorInput | null | undefined,
  options: Omit<AuthorSchemaOptions, "includeContext"> = {}
): ResolvedArticleAuthor {
  const personNode = buildAuthorSchema(author, { ...options, includeContext: false })
  if (personNode && personNode["@id"]) {
    return {
      authorRef: { "@type": "Person", "@id": personNode["@id"] },
      personNode,
    }
  }

  return {
    authorRef: { "@type": "Organization", "@id": ORGANIZATION_ID },
    personNode: null,
  }
}
