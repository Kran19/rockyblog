import { getCanonicalUrl } from "@/lib/seo"
import { PublicAuthorInput, resolveArticleAuthor } from "./author"
import {
  BRAND_INFO,
  ORGANIZATION_ID,
  SCHEMA_CONTEXT,
  SchemaNode,
  cleanText,
  compactObject,
  resolveAbsoluteUrl,
  stripHtml,
  toIsoDateString,
} from "./types"

export interface ArticleCategoryInput {
  name?: string | null
  slug?: string | null
}

export interface ArticleTagInput {
  name?: string | null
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
  categories?: ArticleCategoryInput[] | null
  tags?: ArticleTagInput[] | null
  /** Explicit guard to prevent schema generation for fabricated/fallback posts */
  isFallback?: boolean
}

export interface BlogPostingSchemaOptions {
  /** Use "NewsArticle" ONLY for articles that genuinely qualify as news content. */
  articleType?: "BlogPosting" | "NewsArticle"
  inLanguage?: string | null
  includeContext?: boolean
}

export interface BlogPostingBuildResult {
  articleNode: SchemaNode
  authorNode: SchemaNode | null
  canonicalUrl: string
}

function buildDescription(post: BlogPostingInput): string | undefined {
  const fromMeta = cleanText(post.metaDescription)
  if (fromMeta) return fromMeta

  const fromExcerpt = cleanText(post.excerpt)
  if (fromExcerpt) return fromExcerpt

  const plainContent = stripHtml(post.content)
  if (!plainContent) return undefined
  if (plainContent.length <= 160) return plainContent
  return `${plainContent.slice(0, 157).trimEnd()}...`
}

function buildKeywords(post: BlogPostingInput): string[] | undefined {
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

/**
 * Builds a dynamic Schema.org BlogPosting (or NewsArticle) entity for a published database article.
 *
 * Returns null if:
 * - Post is missing or marked as fallback
 * - Post status is not strictly "PUBLISHED"
 * - Required headline or slug is missing
 *
 * Never fabricates timestamps, fake authors, or promotional external URLs.
 */
export function buildBlogPostingSchema(
  post: BlogPostingInput | null | undefined,
  options: BlogPostingSchemaOptions = {}
): SchemaNode | null {
  const built = buildBlogPostingWithAuthor(post, options)
  return built ? built.articleNode : null
}

/**
 * Returns both the BlogPosting node and the resolved Person node (if an identifiable individual author exists)
 * so pages can compose a single deduplicated JSON-LD @graph.
 */
export function buildBlogPostingWithAuthor(
  post: BlogPostingInput | null | undefined,
  options: BlogPostingSchemaOptions = {}
): BlogPostingBuildResult | null {
  if (!post || post.isFallback) return null
  if (post.status !== "PUBLISHED") return null

  const slug = cleanText(post.slug)
  const headline = cleanText(post.title)
  if (!slug || !headline) return null

  const canonicalUrl = getCanonicalUrl(`/blog/${slug}`)
  const articleId = `${canonicalUrl}#article`
  const description = buildDescription(post)

  const featuredImageUrl = resolveAbsoluteUrl(post.featuredImage)
  const image = featuredImageUrl ? [featuredImageUrl] : undefined

  const datePublished = toIsoDateString(post.createdAt)
  const dateModified = toIsoDateString(post.updatedAt)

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
  const wordCount = computeWordCount(post.content)
  const { authorRef, personNode } = resolveArticleAuthor(post.author)

  const articleNode = compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": options.articleType || "BlogPosting",
    "@id": articleId,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline,
    description,
    image,
    author: authorRef,
    publisher: { "@id": ORGANIZATION_ID },
    datePublished,
    dateModified,
    url: canonicalUrl,
    articleSection,
    keywords,
    wordCount,
    inLanguage: cleanText(options.inLanguage) || BRAND_INFO.inLanguage,
  })

  return {
    articleNode,
    authorNode: personNode,
    canonicalUrl,
  }
}
