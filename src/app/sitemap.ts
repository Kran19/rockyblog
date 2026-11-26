import { MetadataRoute } from "next"
import { prisma } from "@/lib/prisma"
import { getCanonicalUrl } from "@/lib/seo"

export const dynamic = "force-dynamic"
export const revalidate = 3600 // Revalidate sitemap every hour for fresh updates

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const currentDate = new Date()

  // Static core routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: getCanonicalUrl("/"),
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: getCanonicalUrl("/blog"),
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: getCanonicalUrl("/categories"),
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: getCanonicalUrl("/about"),
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: getCanonicalUrl("/contact"),
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: getCanonicalUrl("/privacy"),
      lastModified: currentDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: getCanonicalUrl("/terms"),
      lastModified: currentDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ]

  try {
    // Dynamic published blog posts
    const posts = await prisma.post.findMany({
      where: { status: "PUBLISHED", inSitemap: true },
      select: { slug: true, updatedAt: true, createdAt: true },
      orderBy: { updatedAt: "desc" },
    })

    const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
      url: getCanonicalUrl(`/blog/${post.slug}`),
      lastModified: post.updatedAt || post.createdAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }))

    // Dynamic categories
    const categories = await prisma.category.findMany({
      select: { slug: true },
    })

    const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
      url: getCanonicalUrl(`/categories/${cat.slug}`),
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.7,
    }))

    return [...staticRoutes, ...postRoutes, ...categoryRoutes]
  } catch (error) {
    console.error("Sitemap generation error:", error)
    return staticRoutes
  }
}