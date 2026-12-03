import { getCanonicalUrl } from "@/lib/seo"
import {
  BRAND_INFO,
  ORGANIZATION_ID,
  SCHEMA_CONTEXT,
  SchemaNode,
  WEBSITE_ID,
  cleanText,
  compactObject,
  toIsoDateString,
} from "./types"

export type WebPageType =
  | "WebPage"
  | "AboutPage"
  | "ContactPage"
  | "CollectionPage"

export interface WebPageSchemaOptions {
  type?: WebPageType
  path: string
  name: string
  description?: string | null
  breadcrumbId?: string
  aboutId?: string
  mainEntityId?: string
  mainEntity?: SchemaNode
  datePublished?: Date | string | null
  dateModified?: Date | string | null
  inLanguage?: string | null
  includeContext?: boolean
}

export interface CollectionListItemInput {
  name?: string | null
  path?: string | null
  description?: string | null
}

/**
 * Builds a Schema.org WebPage (or specialized subtype: AboutPage, ContactPage, CollectionPage).
 */
export function buildWebPageSchema(options: WebPageSchemaOptions): SchemaNode | null {
  const name = cleanText(options.name)
  const path = cleanText(options.path)
  if (!name || !path) return null

  const canonicalUrl = getCanonicalUrl(path)
  const pageId = `${canonicalUrl}#webpage`

  return compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": options.type || "WebPage",
    "@id": pageId,
    url: canonicalUrl,
    name,
    description: cleanText(options.description),
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    about: options.aboutId ? { "@id": options.aboutId } : undefined,
    mainEntity: options.mainEntity
      ? options.mainEntity
      : options.mainEntityId
        ? { "@id": options.mainEntityId }
        : undefined,
    breadcrumb: options.breadcrumbId ? { "@id": options.breadcrumbId } : undefined,
    datePublished: toIsoDateString(options.datePublished),
    dateModified: toIsoDateString(options.dateModified),
    inLanguage: cleanText(options.inLanguage) || BRAND_INFO.inLanguage,
  })
}

/**
 * Builds an ItemList entity for CollectionPage / Blog listing pages.
 * Only accepts internal canonical paths so external redirect URLs are never injected into structured data.
 */
export function buildItemListEntity(
  items: CollectionListItemInput[] | null | undefined,
  listId: string
): SchemaNode | undefined {
  if (!Array.isArray(items) || items.length === 0) return undefined

  const seenUrls = new Set<string>()
  const listItems: SchemaNode[] = []

  for (const item of items) {
    const name = cleanText(item?.name)
    const rawPath = cleanText(item?.path)
    if (!name || !rawPath || !rawPath.startsWith("/") || rawPath.startsWith("//")) {
      continue
    }
    const url = getCanonicalUrl(rawPath)
    if (seenUrls.has(url)) continue
    seenUrls.add(url)

    listItems.push(
      compactObject<SchemaNode>({
        "@type": "ListItem",
        position: listItems.length + 1,
        name,
        url,
      })
    )
  }

  if (listItems.length === 0) return undefined

  return {
    "@type": "ItemList",
    "@id": listId,
    numberOfItems: listItems.length,
    itemListElement: listItems,
  }
}

export interface BlogListingSchemaOptions {
  name: string
  description?: string | null
  breadcrumbId?: string
  posts?: Array<{ title?: string | null; slug?: string | null; status?: string | null }>
  includeContext?: boolean
}

/**
 * Builds CollectionPage + Blog entities for the /blog listing page.
 */
export function buildBlogListingSchema(
  options: BlogListingSchemaOptions
): { collectionPage: SchemaNode; blogNode: SchemaNode } | null {
  const canonicalUrl = getCanonicalUrl("/blog")
  const blogId = `${canonicalUrl}#blog`
  const name = cleanText(options.name)
  if (!name) return null

  const publishedPostItems: CollectionListItemInput[] = (options.posts || [])
    .filter((post) => !post.status || post.status === "PUBLISHED")
    .filter((post) => Boolean(cleanText(post.slug) && cleanText(post.title)))
    .map((post) => ({
      name: cleanText(post.title)!,
      path: `/blog/${cleanText(post.slug)!}`,
    }))

  const itemList = buildItemListEntity(publishedPostItems, `${canonicalUrl}#itemlist`)

  const blogNode = compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": "Blog",
    "@id": blogId,
    url: canonicalUrl,
    name,
    description: cleanText(options.description),
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: BRAND_INFO.inLanguage,
  })

  const collectionPage = buildWebPageSchema({
    type: "CollectionPage",
    path: "/blog",
    name,
    description: options.description,
    breadcrumbId: options.breadcrumbId,
    mainEntity: itemList,
    aboutId: blogId,
    includeContext: options.includeContext,
  })

  if (!collectionPage) return null
  return { collectionPage, blogNode }
}

export interface CollectionPageSchemaOptions {
  path: string
  name: string
  description?: string | null
  breadcrumbId?: string
  items?: CollectionListItemInput[]
  includeContext?: boolean
}

/**
 * Builds a CollectionPage entity (for /categories and /categories/[slug]).
 */
export function buildCollectionPageSchema(
  options: CollectionPageSchemaOptions
): SchemaNode | null {
  const canonicalUrl = getCanonicalUrl(options.path)
  const itemList = buildItemListEntity(options.items, `${canonicalUrl}#itemlist`)

  return buildWebPageSchema({
    type: "CollectionPage",
    path: options.path,
    name: options.name,
    description: options.description,
    breadcrumbId: options.breadcrumbId,
    mainEntity: itemList,
    includeContext: options.includeContext,
  })
}

export function buildAboutPageSchema(options: {
  name: string
  description?: string | null
  breadcrumbId?: string
  includeContext?: boolean
}): SchemaNode | null {
  return buildWebPageSchema({
    type: "AboutPage",
    path: "/about",
    name: options.name,
    description: options.description,
    breadcrumbId: options.breadcrumbId,
    aboutId: ORGANIZATION_ID,
    mainEntityId: ORGANIZATION_ID,
    includeContext: options.includeContext,
  })
}

export function buildContactPageSchema(options: {
  name: string
  description?: string | null
  breadcrumbId?: string
  includeContext?: boolean
}): SchemaNode | null {
  return buildWebPageSchema({
    type: "ContactPage",
    path: "/contact",
    name: options.name,
    description: options.description,
    breadcrumbId: options.breadcrumbId,
    mainEntityId: ORGANIZATION_ID,
    includeContext: options.includeContext,
  })
}
