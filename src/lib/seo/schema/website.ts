import {
  BRAND_INFO,
  ORGANIZATION_ID,
  SCHEMA_CONTEXT,
  SchemaNode,
  WEBSITE_ID,
  cleanText,
  compactObject,
} from "./types"

export interface WebsiteSchemaOptions {
  name?: string | null
  alternateName?: string | null
  description?: string | null
  inLanguage?: string | null
  includeContext?: boolean
}

/**
 * Builds the canonical Schema.org WebSite entity for Stock247.
 * Links publisher to the canonical Organization @id.
 * Intentionally omits SearchAction because the website does not have a public internal search route.
 */
export function buildWebsiteSchema(options: WebsiteSchemaOptions = {}): SchemaNode {
  const name = cleanText(options.name) || BRAND_INFO.name
  const rawAlternate = cleanText(options.alternateName) || BRAND_INFO.alternateName
  const alternateName =
    rawAlternate && rawAlternate.toLowerCase() !== name.toLowerCase()
      ? rawAlternate
      : undefined
  const description = cleanText(options.description) || BRAND_INFO.defaultDescription
  const inLanguage = cleanText(options.inLanguage) || BRAND_INFO.inLanguage

  return compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: BRAND_INFO.url,
    name,
    alternateName,
    description,
    publisher: { "@id": ORGANIZATION_ID },
    inLanguage,
  })
}
