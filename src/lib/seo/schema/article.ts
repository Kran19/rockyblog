import { getCanonicalUrl } from "@/lib/seo"
import { PublicAuthorInput, resolveArticleAuthor } from "./author"
import {
  BRAND_INFO,
  ORGANIZATION_ID,
  SCHEMA_CONTEXT,
  SchemaNode,
  WEBSITE_ID,
  cleanText,
  compactObject,
  resolveAbsoluteUrl,
  stripHtml,
  toIsoDateString,
} from "./types"

export type ArticleSchemaType = "Article" | "BlogPosting" | "NewsArticle"

export interface ArticleCategoryInput {
  name?: string | null
  slug?: string | null
}

export interface ArticleTagInput {
  name?: string | null
  slug?: string | null
}

export interface BlogPostingInput {
  title?: string | null
  slug?: string | null
  status?: string | null
  excerpt?: string | null
  content?: string | null
  featuredImage?: string | null
  metaTitle?: string | null
  metaDescription?: string | null
  focusKeyword?: string | null
  createdAt?: Date | string | null
  updatedAt?: Date | string | null
  author?: PublicAuthorInput | null
  /** Optional list of all displayed authors on the article page */
  authors?: Array<PublicAuthorInput | null | undefined> | null
  categories?: ArticleCategoryInput[] | null
  tags?: ArticleTagInput[] | null
  /** Explicit guard to prevent schema generation for fabricated/fallback posts */
  isFallback?: boolean
}

export type ArticleInput = BlogPostingInput

export interface BlogPostingSchemaOptions {
  /**
   * Optional explicit Schema.org type override.
   * When omitted in buildArticleWithAuthor, resolved dynamically from actual content/categories:
   * - General informational article -> "Article"
   * - Blog post -> "BlogPosting"
   * - Genuine news report -> "NewsArticle"
   */
  articleType?: ArticleSchemaType
  inLanguage?: string | null
  includeContext?: boolean
  /**
   * Set true only when a server-rendered template supplies the visible article body
   * (e.g. a dedicated DB-backed template route whose prose is rendered in React).
   */
  allowTemplateContent?: boolean
  /** Optional BreadcrumbList @id to link on the article's WebPage node */
  breadcrumbId?: string
}

export interface BlogPostingBuildResult {
  articleType: ArticleSchemaType
  articleNode: SchemaNode
  webPageNode: SchemaNode
  /** Primary resolved Person node (first identifiable individual author, or null) */
  authorNode: SchemaNode | null
  /** All resolved Person nodes for every identifiable individual author */
  authorNodes: SchemaNode[]
  canonicalUrl: string
}

const NEWS_CATEGORY_SLUGS = new Set([
  "news",
  "market-news",
  "breaking-news",
  "financial-news",
  "stock-news",
  "crypto-news",
  "press-release",
  "press-releases",
])

const GENERAL_ARTICLE_SLUGS = new Set([
  "guide",
  "guides",
  "trading-guides",
  "education",
  "educational",
  "tutorial",
  "tutorials",
  "how-to",
  "glossary",
  "reference",
  "resources",
  "explainer",
  "explainers",
  "informational",
  "knowledge-base",
  "learn",
  "fashion",
  "lifestyle",
])

const GENERAL_ARTICLE_NAME_PATTERNS: RegExp[] = [
  /\b(guide|guides|tutorial|tutorials|education|educational|glossary|reference|explainer|how-to|knowledge\s*base)\b/i,
]

const NEWS_NAME_PATTERNS: RegExp[] = [
  /\b(news|breaking\s*news|press\s*release)\b/i,
]

/**
 * Dynamically determines the single appropriate Schema.org article type from actual DB metadata:
 * - "NewsArticle": only when explicitly categorized/tagged as news
 * - "Article": general informational articles, guides, tutorials, or reference content
 * - "BlogPosting": default for individual blog posts
 */
export function resolveArticleSchemaType(
  post: Pick<ArticleInput, "slug" | "categories" | "tags">,
  explicitType?: ArticleSchemaType
): ArticleSchemaType {
  if (explicitType) return explicitType

  const slugs: string[] = []
  const names: string[] = []

  if (Array.isArray(post.categories)) {
    for (const cat of post.categories) {
      const s = cleanText(cat?.slug)?.toLowerCase()
      const n = cleanText(cat?.name)
      if (s) slugs.push(s)
      if (n) names.push(n)
    }
  }
  if (Array.isArray(post.tags)) {
    for (const tag of post.tags) {
      const s = cleanText(tag?.slug)?.toLowerCase()
      const n = cleanText(tag?.name)
      if (s) slugs.push(s)
      if (n) names.push(n)
    }
  }

  if (
    slugs.some((s) => NEWS_CATEGORY_SLUGS.has(s)) ||
    names.some((n) => NEWS_NAME_PATTERNS.some((re) => re.test(n)))
  ) {
    return "NewsArticle"
  }

  const postSlug = cleanText(post.slug)?.toLowerCase()
  if (
    postSlug === "clothing-brands" ||
    slugs.some((s) => GENERAL_ARTICLE_SLUGS.has(s)) ||
    names.some((n) => GENERAL_ARTICLE_NAME_PATTERNS.some((re) => re.test(n)))
  ) {
    return "Article"
  }

  return "BlogPosting"
}

function buildDescription(post: ArticleInput): string | undefined {
  const fromMeta = cleanText(post.metaDescription)
  if (fromMeta) return fromMeta

  const fromExcerpt = cleanText(post.excerpt)
  if (fromExcerpt) return fromExcerpt

  const plainContent = stripHtml(post.content)
  if (!plainContent) return undefined
  if (plainContent.length <= 160) return plainContent
  return `${plainContent.slice(0, 157).trimEnd()}...`
}

function buildKeywords(post: ArticleInput): string[] | undefined {
  const seen = new Set<string>()
  const keywords: string[] = []

  const addKeyword = (value?: string | null) => {
    const cleaned = cleanText(value)
    if (!cleaned) return
    const key = cleaned.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      keywords.push(cleaned)
    }
  }

  if (Array.isArray(post.tags)) {
    for (const tag of post.tags) {
      addKeyword(tag?.name)
    }
  }
  addKeyword(post.focusKeyword)

  return keywords.length > 0 ? keywords : undefined
}

function computeWordCount(content?: string | null): number | undefined {
  const plain = stripHtml(content)
  if (!plain) return undefined
  const words = plain.split(/\s+/).filter(Boolean)
  return words.length > 0 ? words.length : undefined
}

function resolveAllAuthors(post: ArticleInput): {
  authorValue:
    | { "@type": "Person" | "Organization"; "@id": string }
    | Array<{ "@type": "Person"; "@id": string }>
  personNodes: SchemaNode[]
} {
  const candidates: Array<PublicAuthorInput | null | undefined> = []
  if (Array.isArray(post.authors) && post.authors.length > 0) {
    candidates.push(...post.authors)
  } else if (post.author) {
    candidates.push(post.author)
  }

  const seenPersonIds = new Set<string>()
  const personRefs: Array<{ "@type": "Person"; "@id": string }> = []
  const personNodes: SchemaNode[] = []

  for (const candidate of candidates) {
    const resolved = resolveArticleAuthor(candidate)
    if (resolved.personNode && resolved.personNode["@id"]) {
      const id = resolved.personNode["@id"]
      if (!seenPersonIds.has(id)) {
        seenPersonIds.add(id)
        personRefs.push({ "@type": "Person", "@id": id })
        personNodes.push(resolved.personNode)
      }
    }
  }

  if (personRefs.length === 1) {
    return { authorValue: personRefs[0], personNodes }
  }
  if (personRefs.length > 1) {
    return { authorValue: personRefs, personNodes }
  }

  return {
    authorValue: { "@type": "Organization", "@id": ORGANIZATION_ID },
    personNodes: [],
  }
}

/**
 * Core dynamic builder producing ONE primary article entity ("Article", "BlogPosting", or "NewsArticle"),
 * its connected WebPage node, and all resolved Person author nodes.
 *
 * Returns null if:
 * - Post is missing or marked as fallback
 * - Post status is not strictly "PUBLISHED"
 * - Headline, slug, or visible content is empty
 *
 * Guarantees no duplicate Article + BlogPosting entities for the same article.
 */
export function buildArticleWithAuthor(
  post: ArticleInput | null | undefined,
  options: BlogPostingSchemaOptions = {}
): BlogPostingBuildResult | null {
  if (!post || post.isFallback) return null
  if (post.status !== "PUBLISHED") return null

  const slug = cleanText(post.slug)
  const headline = cleanText(post.title)
  if (!slug || !headline) return null

  const wordCount = computeWordCount(post.content)
  if (!wordCount && !options.allowTemplateContent) {
    return null
  }

  const articleType = resolveArticleSchemaType(post, options.articleType)
  const canonicalUrl = getCanonicalUrl(`/blog/${slug}`)
  const articleId = `${canonicalUrl}#article`
  const description = buildDescription(post)

  const featuredImageUrl = resolveAbsoluteUrl(post.featuredImage)
  const image = featuredImageUrl ? [featuredImageUrl] : undefined

  const datePublished = toIsoDateString(post.createdAt)
  const dateModified = toIsoDateString(post.updatedAt)
  const inLanguage = cleanText(options.inLanguage) || BRAND_INFO.inLanguage

  const categoryNames = Array.isArray(post.categories)
    ? Array.from(
        new Set(
          post.categories
            .map((cat) => cleanText(cat?.name))
            .filter((name): name is string => Boolean(name))
        )
      )
    : []

  const articleSection =
    categoryNames.length === 1
      ? categoryNames[0]
      : categoryNames.length > 1
        ? categoryNames
        : undefined

  const keywords = buildKeywords(post)
  const { authorValue, personNodes } = resolveAllAuthors(post)

  const articleNode = compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": articleType,
    "@id": articleId,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    isPartOf: { "@id": WEBSITE_ID },
    headline,
    description,
    image,
    author: authorValue,
    publisher: { "@id": ORGANIZATION_ID },
    datePublished,
    dateModified,
    url: canonicalUrl,
    articleSection,
    keywords,
    wordCount,
    inLanguage,
  })

  const webPageNode = compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": "WebPage",
    "@id": canonicalUrl,
    url: canonicalUrl,
    name: headline,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntity: { "@id": articleId },
    breadcrumb: options.breadcrumbId ? { "@id": options.breadcrumbId } : undefined,
    datePublished,
    dateModified,
    inLanguage,
  })

  return {
    articleType,
    articleNode,
    webPageNode,
    authorNode: personNodes[0] || null,
    authorNodes: personNodes,
    canonicalUrl,
  }
}

/**
 * Builds a Schema.org Article entity for a general informational article.
 */
export function buildArticleSchema(
  post: ArticleInput | null | undefined,
  options: Omit<BlogPostingSchemaOptions, "articleType"> = {}
): SchemaNode | null {
  const built = buildArticleWithAuthor(post, {
    ...options,
    articleType: "Article",
  })
  return built ? built.articleNode : null
}

/**
 * Builds a Schema.org BlogPosting (or explicit override) entity for an individual published blog post.
 */
export function buildBlogPostingSchema(
  post: BlogPostingInput | null | undefined,
  options: BlogPostingSchemaOptions = {}
): SchemaNode | null {
  const built = buildArticleWithAuthor(post, {
    ...options,
    articleType: options.articleType || "BlogPosting",
  })
  return built ? built.articleNode : null
}

/**
 * Builds a BlogPosting (or explicit override) together with its connected WebPage and Author nodes.
 */
export function buildBlogPostingWithAuthor(
  post: BlogPostingInput | null | undefined,
  options: BlogPostingSchemaOptions = {}
): BlogPostingBuildResult | null {
  return buildArticleWithAuthor(post, {
    ...options,
    articleType: options.articleType || "BlogPosting",
  })
}
