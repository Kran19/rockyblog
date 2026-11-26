/**
 * Canonical Site SEO Configuration
 * Primary domain: https://aviatorgameguide.com
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  "https://aviatorgameguide.com"
).replace(/\/+$/, "")

/**
 * Returns an absolute HTTPS canonical URL for any given pathname.
 *
 * Rules:
 * 1. Always returns absolute HTTPS URL using the authoritative domain.
 * 2. Homepage is strictly self-referencing with a trailing slash: "https://aviatorgameguide.com/"
 * 3. Subpages adhere to website URL convention without trailing slash: e.g. "https://aviatorgameguide.com/blog"
 * 4. Strips query parameters (such as UTM tags, tracking, search params) and hashes to prevent duplicate canonicals.
 * 5. Normalizes duplicate slashes.
 */
export function getCanonicalUrl(path = "/"): string {
  if (!path || path === "/" || path === "") {
    return `${SITE_URL}/`
  }

  // Strip query parameters and hash fragments
  const cleanPath = path.split("?")[0].split("#")[0]
  if (!cleanPath || cleanPath === "/" || cleanPath === "") {
    return `${SITE_URL}/`
  }

  // Ensure leading slash and remove any trailing slash for subpaths
  const normalizedPath = (cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`).replace(/\/+$/, "")
  return `${SITE_URL}${normalizedPath}`
}
