import { Metadata } from "next"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ClothingBrandsContent } from "@/components/blog/ClothingBrandsContent"
import { TimedRedirectBanner } from "@/components/blog/TimedRedirectBanner"
import { PlayNowBanner } from "@/components/blog/PlayNowBanner"
import { FullScreenBlogPopup } from "@/components/blog/FullScreenBlogPopup"
import { SafeImage } from "@/components/ui/SafeImage"
import { MetaPixel } from "@/components/analytics/MetaPixel"
import { getCanonicalUrl, SITE_URL } from "@/lib/seo"
import { sanitizeDarkTextColorsForDisplay } from "@/lib/editor-color"
import { JsonLd } from "@/components/seo/JsonLd"
import {
  buildArticleWithAuthor,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildSchemaGraph,
  buildWebsiteSchema,
} from "@/lib/seo/schema"
import Link from "next/link"
import { Calendar, Clock } from "lucide-react"

export const dynamic = "force-dynamic"

interface BlogPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params
  let post: any = null
  try {
    post = await prisma.post.findUnique({
      where: { slug },
    })
    if (!post) {
      post = await prisma.post.findFirst({
        where: {
          OR: [
            { slug: { startsWith: slug } },
            { slug: { contains: slug } },
          ],
        },
      })
    }
  } catch (err) {
    console.warn("Database unreachable during metadata generation for blog page.", err)
  }

  if (!post || post.status !== "PUBLISHED") {
    return {
      title: "Article Not Found",
      robots: {
        index: false,
        follow: false,
      },
    }
  }

  const title = post.metaTitle || post.title
  const description = post.metaDescription || post.excerpt || "Read our latest stock market and trading insights on Stock247."
  const canonicalUrl = getCanonicalUrl(`/blog/${post.slug}`)
  const bannerImage = post.featuredImage || `${SITE_URL}/images/default-blog-banner.svg`

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
      images: [{ url: bannerImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [bannerImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

export default async function DynamicBlogPage({ params }: BlogPageProps) {
  const { slug } = await params
  let post: any = null
  let isFallbackPost = false

  const postInclude = {
    categories: {
      select: {
        id: true,
        name: true,
        slug: true,
      },
    },
    tags: {
      select: {
        id: true,
        name: true,
        slug: true,
      },
    },
    author: {
      select: {
        name: true,
        slug: true,
        image: true,
        bio: true,
        designation: true,
        socialLinks: true,
      },
    },
  }

  try {
    post = await prisma.post.findUnique({
      where: { slug },
      include: postInclude,
    })
    if (!post) {
      post = await prisma.post.findFirst({
        where: {
          OR: [
            { slug: { startsWith: slug } },
            { slug: { contains: slug } },
          ],
        },
        include: postInclude,
      })
    }
  } catch (err) {
    console.warn("Database unreachable during build time for blog page.", err)
  }

  if (!post) {
    if (slug === "best-linen-shirts-for-men" || process.env.NODE_ENV !== "production") {
      isFallbackPost = true
      post = {
        id: "post_linen_shirts",
        title: "Best Linen Shirts for Men: Ultimate Summer Fit & Fabric Guide",
        slug: "best-linen-shirts-for-men",
        excerpt: "Discover the best linen shirts for men with tips on GSM, weave, fit, colors, styling, occasions, and easy care for summer.",
        content: `<h2>Why Choose Linen Shirts for Men?</h2>
<p>Summer wardrobes live and die by one fabric: linen. If you are searching for the best linen shirts for men, this guide breaks down everything — fabric weight, weave, fit, styling and care — so you buy a shirt that actually earns its place in your closet.</p>
<h2>1. Check the Fabric Weight (GSM)</h2>
<p>Linen is measured in GSM (grams per square metre). 120–150 GSM offers the highest breathability for hot summer climates, while 150–200 GSM maintains structured shape.</p>
<h3>Which linen shirt fit is best for summer?</h3>
<p>A relaxed or regular fit with slightly dropped shoulders allows optimal air circulation, keeping you cooler than restrictive slim cuts.</p>`,
        featuredImage: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=1200",
        playImage: "/games/avt_aviator.webp",
        status: "PUBLISHED",
        popupEnabled: true,
        redirectEnabled: false,
        redirectUrl: "https://rocky11.club/?refercode=SEO&register",
        redirectDelay: 3,
        createdAt: new Date(),
        updatedAt: new Date(),
        categories: [{ id: "cat1", name: "Fashion & Lifestyle", slug: "fashion" }],
      }
    } else {
      notFound()
    }
  }

  // Build dynamic JSON-LD structured data ONLY for real published database articles
  // Automatically selects ONE primary schema type (Article, BlogPosting, or NewsArticle)
  // and connects Organization, WebSite, WebPage, Author(s), and BreadcrumbList via @id.
  const primaryCategory = post.categories?.[0]
  const isPublishedRealPost = !isFallbackPost && post.status === "PUBLISHED"

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    ...(primaryCategory?.name && primaryCategory?.slug
      ? [{ name: primaryCategory.name, path: `/categories/${primaryCategory.slug}` }]
      : []),
    { name: post.title, path: `/blog/${post.slug}` },
  ]

  const canonicalArticleUrl = getCanonicalUrl(`/blog/${post.slug}`)
  const breadcrumbSchema = isPublishedRealPost
    ? buildBreadcrumbSchema(breadcrumbItems, { pageUrl: canonicalArticleUrl })
    : null

  const builtArticle = isPublishedRealPost
    ? buildArticleWithAuthor(
        {
          ...post,
          isFallback: isFallbackPost,
        },
        {
          allowTemplateContent: post.slug === "clothing-brands",
          breadcrumbId: breadcrumbSchema?.["@id"],
        }
      )
    : null

  const articleSchema = builtArticle
    ? buildSchemaGraph([
        buildOrganizationSchema(),
        buildWebsiteSchema(),
        builtArticle.webPageNode,
        ...builtArticle.authorNodes,
        builtArticle.articleNode,
        breadcrumbSchema,
      ])
    : null

  // If special clothing-brands SEO template
  if (post.slug === "clothing-brands") {
    return (
      <>
        <JsonLd data={articleSchema} />
        <MetaPixel pixelId={(post as any).metaPixelId} />
        {post.popupEnabled !== false && (
          <FullScreenBlogPopup
            postId={post.id}
            slug={post.slug}
            title={post.title}
            image={post.playImage || post.featuredImage}
            redirectUrl={post.redirectUrl}
          />
        )}
        <ClothingBrandsContent
          post={{
            ...post,
            author: post.author || { name: null, image: null, designation: null, bio: null },
          }}
        />
        <TimedRedirectBanner
          redirectEnabled={post.redirectEnabled}
          redirectUrl={post.redirectUrl}
          redirectDelay={(post as any).redirectDelay}
          postId={post.id}
          slug={post.slug}
        />
      </>
    )
  }

  return (
    <article className="min-h-screen w-full overflow-x-clip bg-background text-foreground py-8 sm:py-12 px-4 sm:px-6 lg:px-8 relative">
      <JsonLd data={articleSchema} />
      <MetaPixel pixelId={(post as any).metaPixelId} />
      {post.popupEnabled !== false && (
        <FullScreenBlogPopup
          postId={post.id}
          slug={post.slug}
          title={post.title}
          image={post.playImage}
          redirectUrl={post.redirectUrl}
        />
      )}

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-4xl mx-auto mb-8 flex items-center text-xs font-medium text-muted-foreground space-x-2"
      >
        <Link href="/" className="hover:text-primary transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/blog" className="hover:text-primary transition-colors">
          Blog
        </Link>
        {primaryCategory?.name && primaryCategory?.slug && (
          <>
            <span>/</span>
            <Link
              href={`/categories/${primaryCategory.slug}`}
              className="hover:text-primary transition-colors whitespace-nowrap"
            >
              {primaryCategory.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-foreground truncate">{post.title}</span>
      </nav>

      {/* Article Header */}
      <header className="max-w-4xl mx-auto mb-10">
        {post.categories?.[0] && (
          <span className="inline-block px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase rounded-full mb-4">
            {post.categories[0].name}
          </span>
        )}

        <h1 className="text-2xl xs:text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 sm:mb-6 leading-tight">
          {post.title}
        </h1>

        <div className="flex items-center space-x-6 text-xs text-muted-foreground border-y border-border/50 py-3">
          <span className="flex items-center space-x-1.5">
            <Calendar className="w-4 h-4 text-primary" />
            <span>{new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <Clock className="w-4 h-4 text-primary" />
            <span>5 Min Read</span>
          </span>
        </div>
      </header>

      {/* Featured Banner - Exact Natural Aspect Ratio (Zero Blank Space & Zero Cropping) */}
      <div className="max-w-4xl mx-auto mb-8 relative w-full rounded-2xl overflow-hidden border border-border/50 shadow-xl bg-slate-950">
        <SafeImage
          src={post.featuredImage}
          fallbackSrc="/images/default-blog-banner.svg"
          alt={post.featuredImageAlt || post.title}
          width={1200}
          height={630}
          priority
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 896px"
          className="w-full h-auto block"
        />
      </div>

      {/* Play Now CTA Callout Banner */}
      <div className="max-w-4xl mx-auto mb-8">
        <PlayNowBanner
          postId={post.id}
          slug={post.slug}
          title={post.title}
          image={post.playImage || post.featuredImage}
          redirectUrl={post.redirectUrl}
        />
      </div>

      {/* Article Content Body */}
      <main className="w-full min-w-0 max-w-4xl mx-auto prose dark:prose-invert prose-emerald lg:prose-lg leading-relaxed text-foreground/90 break-words">
        <div dangerouslySetInnerHTML={{ __html: sanitizeDarkTextColorsForDisplay(post.content || "") }} />
      </main>

      {/* Timed Client Redirect Toast */}
      <TimedRedirectBanner
        redirectEnabled={post.redirectEnabled}
        redirectUrl={post.redirectUrl}
        redirectDelay={(post as any).redirectDelay}
        postId={post.id}
        slug={post.slug}
      />
    </article>
  )
}
