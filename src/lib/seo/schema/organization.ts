import {
  BRAND_INFO,
  LOGO_ID,
  ORGANIZATION_ID,
  SCHEMA_CONTEXT,
  SchemaNode,
  cleanText,
  compactObject,
  resolveAbsoluteUrl,
} from "./types"

export interface OrganizationSchemaOptions {
  name?: string | null
  alternateName?: string | null
  description?: string | null
  logoUrl?: string | null
  sameAs?: string[] | null
  includeContext?: boolean
}

/**
 * Builds the canonical Schema.org Organization entity for Stock247.
 * Uses only verified brand, logo, and support contact details.
 * Never fabricates addresses, registration numbers, or unverified social links.
 */
export function buildOrganizationSchema(
  options: OrganizationSchemaOptions = {}
): SchemaNode {
  const name = cleanText(options.name) || BRAND_INFO.name
  const rawAlternate = cleanText(options.alternateName) || BRAND_INFO.alternateName
  const alternateName =
    rawAlternate && rawAlternate.toLowerCase() !== name.toLowerCase()
      ? rawAlternate
      : undefined
  const description = cleanText(options.description) || BRAND_INFO.defaultDescription
  const resolvedLogoUrl = resolveAbsoluteUrl(options.logoUrl) || BRAND_INFO.logoUrl

  const verifiedSameAs = Array.isArray(options.sameAs)
    ? Array.from(
        new Set(
          options.sameAs
            .map((url) => resolveAbsoluteUrl(url))
            .filter((url): url is string => Boolean(url && url.startsWith("https://")))
        )
      )
    : undefined

  const logoObject: SchemaNode = compactObject({
    "@type": "ImageObject",
    "@id": LOGO_ID,
    url: resolvedLogoUrl,
    contentUrl: resolvedLogoUrl,
    width: resolvedLogoUrl === BRAND_INFO.logoUrl ? BRAND_INFO.logoWidth : undefined,
    height: resolvedLogoUrl === BRAND_INFO.logoUrl ? BRAND_INFO.logoHeight : undefined,
    caption: name,
  })

  const contactPoint = compactObject({
    "@type": "ContactPoint",
    contactType: "customer support",
    email: BRAND_INFO.supportEmail,
    url: BRAND_INFO.contactUrl,
    availableLanguage: ["English"],
  })

  return compactObject<SchemaNode>({
    "@context": options.includeContext === false ? undefined : SCHEMA_CONTEXT,
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name,
    alternateName,
    url: BRAND_INFO.url,
    description,
    logo: logoObject,
    image: { "@id": LOGO_ID },
    contactPoint: [contactPoint],
    sameAs: verifiedSameAs && verifiedSameAs.length > 0 ? verifiedSameAs : undefined,
  })
}
