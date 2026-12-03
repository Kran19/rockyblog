import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import { SITE_URL, getCanonicalUrl } from "../src/lib/seo"
import {
  ORGANIZATION_ID,
  SCHEMA_CONTEXT,
  SITE_CANONICAL_URL,
  WEBSITE_ID,
  buildAboutPageSchema,
  buildArticleSchema,
  buildArticleWithAuthor,
  buildAuthorSchema,
  buildBlogListingSchema,
  buildBlogPostingSchema,
  buildBlogPostingWithAuthor,
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
  buildContactPageSchema,
  buildOrganizationSchema,
  buildSchemaGraph,
  buildWebPageSchema,
  buildWebsiteSchema,
  resolveArticleSchemaType,
  serializeSchema,
} from "../src/lib/seo/schema"

test("Canonical URL normalization enforces HTTPS, trailing slash rules, and strips query/hash", () => {
  assert.equal(SITE_URL, "https://stock-247.com")
  assert.equal(getCanonicalUrl("/"), "https://stock-247.com/")
  assert.equal(getCanonicalUrl(""), "https://stock-247.com/")
  assert.equal(getCanonicalUrl("/blog"), "https://stock-247.com/blog")
  assert.equal(getCanonicalUrl("/blog/"), "https://stock-247.com/blog")
  assert.equal(
    getCanonicalUrl("/blog/my-post/?utm_source=google&ref=123#section"),
    "https://stock-247.com/blog/my-post"
  )
  assert.equal(getCanonicalUrl("categories/stock-analysis/"), "https://stock-247.com/categories/stock-analysis")
})

test("Homepage generates Organization and WebSite schema in a single valid @graph", () => {
  const org = buildOrganizationSchema()
  const website = buildWebsiteSchema()
  const graph = buildSchemaGraph([org, website])

  assert.ok(graph, "Homepage graph should not be null")
  assert.equal(graph["@context"], SCHEMA_CONTEXT)
  assert.equal(graph["@graph"].length, 2)

  const orgNode = graph["@graph"].find((n) => n["@type"] === "Organization")
  const siteNode = graph["@graph"].find((n) => n["@type"] === "WebSite")

  assert.ok(orgNode, "Organization node must exist")
  assert.equal(orgNode["@id"], ORGANIZATION_ID)
  assert.equal(orgNode.name, "Stock247")
  assert.equal(orgNode.url, SITE_CANONICAL_URL)
  assert.equal((orgNode.logo as Record<string, unknown>).url, "https://stock-247.com/icon.png")
  assert.equal(orgNode.address, undefined, "Must not invent an address")
  assert.equal(orgNode.sameAs, undefined, "Must not invent unverified social URLs")
  assert.equal(orgNode["@context"], undefined, "Child nodes must not duplicate @context")

  assert.ok(siteNode, "WebSite node must exist")
  assert.equal(siteNode["@id"], WEBSITE_ID)
  assert.equal(siteNode.url, SITE_CANONICAL_URL)
  assert.equal(siteNode.name, "Stock247")
  assert.equal(siteNode.inLanguage, "en")
  assert.deepEqual(siteNode.publisher, { "@id": ORGANIZATION_ID })
  assert.equal(siteNode.potentialAction, undefined, "Must not create fake SearchAction")

  // Round-trip JSON parsing validation
  const serialized = serializeSchema(graph)
  assert.ok(serialized)
  const parsed = JSON.parse(serialized)
  assert.equal(parsed["@graph"].length, 2)
})

test("Published article generates complete BlogPosting + Person author + BreadcrumbList schema", () => {
  const createdAt = new Date("2026-08-10T10:00:00.000Z")
  const updatedAt = new Date("2026-08-12T15:30:00.000Z")

  const built = buildBlogPostingWithAuthor({
    title: "Options Gamma Squeeze Explained",
    slug: "options-gamma-squeeze-explained",
    status: "PUBLISHED",
    excerpt: "Learn how options gamma squeezes work in equity markets.",
    content: "<p>Institutional options hedging drives rapid gamma flows.</p>",
    featuredImage: "/media/gamma-chart.png",
    focusKeyword: "gamma squeeze",
    createdAt,
    updatedAt,
    author: {
      name: "Aarav Mehta",
      slug: "aarav-mehta",
      image: "/uploads/aarav.png",
      bio: "Senior derivatives analyst covering US equity options.",
      designation: "Derivatives Analyst",
      socialLinks: {
        linkedin: "https://www.linkedin.com/in/aarav-mehta",
        website: "https://aaravmehta.example.com",
        spam: "https://rocky11.club/?refercode=SEO",
        invalid: "javascript:alert(1)",
      },
      // Simulate accidental private fields on input object — must NEVER leak!
      email: "private@stock-247.com",
      passwordHash: "$2b$10$secret",
    } as Record<string, unknown>,
    categories: [{ name: "Options & Futures", slug: "options-trading" }],
    tags: [{ name: "Options" }, { name: "Gamma Squeeze" }],
  })

  assert.ok(built, "Published article must generate schema")
  assert.ok(built.authorNode, "Identifiable individual author must generate Person node")

  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: "Options & Futures", path: "/categories/options-trading" },
    { name: "Options Gamma Squeeze Explained", path: "/blog/options-gamma-squeeze-explained" },
  ])

  const graph = buildSchemaGraph([
    buildOrganizationSchema(),
    built.authorNode,
    built.articleNode,
    breadcrumb,
  ])

  assert.ok(graph)
  const serialized = serializeSchema(graph)!
  const parsed = JSON.parse(serialized)

  // Verify zero private data exposure
  assert.ok(!serialized.includes("private@stock-247.com"), "Email must never appear in schema")
  assert.ok(!serialized.includes("$2b$10$secret"), "Password hash must never appear in schema")
  assert.ok(!serialized.includes("rocky11.club"), "External referral links must never appear in schema")
  assert.ok(!serialized.includes("/author/"), "Disabled /author/ 404 URLs must not be emitted")

  const article = parsed["@graph"].find((n: Record<string, unknown>) => n["@type"] === "BlogPosting")
  const person = parsed["@graph"].find((n: Record<string, unknown>) => n["@type"] === "Person")
  const crumb = parsed["@graph"].find((n: Record<string, unknown>) => n["@type"] === "BreadcrumbList")

  assert.equal(article["@id"], "https://stock-247.com/blog/options-gamma-squeeze-explained#article")
  assert.equal(article.url, "https://stock-247.com/blog/options-gamma-squeeze-explained")
  assert.deepEqual(article.mainEntityOfPage, {
    "@type": "WebPage",
    "@id": "https://stock-247.com/blog/options-gamma-squeeze-explained",
  })
  assert.deepEqual(article.image, ["https://stock-247.com/media/gamma-chart.png"])
  assert.equal(article.datePublished, createdAt.toISOString())
  assert.equal(article.dateModified, updatedAt.toISOString())
  assert.equal(article.articleSection, "Options & Futures")
  assert.deepEqual(article.keywords, ["Options", "Gamma Squeeze"])
  assert.deepEqual(article.publisher, { "@id": ORGANIZATION_ID })
  assert.deepEqual(article.author, {
    "@type": "Person",
    "@id": "https://stock-247.com/#person-aarav-mehta",
  })
  assert.equal(article.inLanguage, "en")

  assert.equal(person["@id"], "https://stock-247.com/#person-aarav-mehta")
  assert.equal(person.name, "Aarav Mehta")
  assert.equal(person.image, "https://stock-247.com/uploads/aarav.png")
  assert.equal(person.url, "https://aaravmehta.example.com/")
  assert.deepEqual(person.sameAs, [
    "https://www.linkedin.com/in/aarav-mehta",
    "https://aaravmehta.example.com/",
  ])

  // Verify BreadcrumbList positions: Home(1) -> Blog(2) -> Category(3) -> Article(4)
  assert.equal(crumb.itemListElement.length, 4)
  assert.deepEqual(
    crumb.itemListElement.map((i: Record<string, unknown>) => ({
      pos: i.position,
      name: i.name,
      item: i.item,
    })),
    [
      { pos: 1, name: "Home", item: "https://stock-247.com/" },
      { pos: 2, name: "Blog", item: "https://stock-247.com/blog" },
      { pos: 3, name: "Options & Futures", item: "https://stock-247.com/categories/options-trading" },
      {
        pos: 4,
        name: "Options Gamma Squeeze Explained",
        item: "https://stock-247.com/blog/options-gamma-squeeze-explained",
      },
    ]
  )
})

test("Organizational/editorial authors fall back to Organization rather than fabricating Person", () => {
  assert.equal(buildAuthorSchema({ name: "Stock247 Market Team" }), null)
  assert.equal(buildAuthorSchema({ name: "Stock247" }), null)
  assert.equal(buildAuthorSchema({ name: "Admin" }), null)
  assert.equal(buildAuthorSchema({ name: "   " }), null)
  assert.equal(buildAuthorSchema(null), null)

  const built = buildBlogPostingWithAuthor({
    title: "Market Recap",
    slug: "market-recap",
    status: "PUBLISHED",
    content: "<p>Daily market breadth and sector rotation recap.</p>",
    author: { name: "Stock247 Market Team" },
    createdAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
  })

  assert.ok(built)
  assert.equal(built.authorNode, null, "Must not generate fake Person entity")
  assert.deepEqual(built.articleNode.author, {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
  })
})

test("Unpublished, rejected, pending, deleted, empty-content, or fallback articles NEVER generate Article/BlogPosting schema", () => {
  const basePost = {
    title: "Test Post",
    slug: "test-post",
    content: "<p>Real body content.</p>",
    createdAt: new Date("2026-08-01T00:00:00.000Z"),
    updatedAt: new Date("2026-08-01T00:00:00.000Z"),
  }

  assert.equal(buildBlogPostingSchema({ ...basePost, status: "DRAFT" }), null)
  assert.equal(buildBlogPostingSchema({ ...basePost, status: "PENDING_APPROVAL" }), null)
  assert.equal(buildBlogPostingSchema({ ...basePost, status: "REJECTED" }), null)
  assert.equal(buildBlogPostingSchema({ ...basePost, status: undefined }), null)
  assert.equal(buildBlogPostingSchema({ ...basePost, status: "PUBLISHED", isFallback: true }), null)
  assert.equal(buildArticleSchema({ ...basePost, status: "PUBLISHED", content: "" }), null)
  assert.equal(buildArticleSchema({ ...basePost, status: "PUBLISHED", content: "<p>   </p>" }), null)
  assert.equal(buildBlogPostingSchema(null), null)
  assert.equal(buildBlogPostingSchema(undefined), null)
})

test("Invalid or missing article fields do NOT fabricate timestamps, images, or schema", () => {
  assert.equal(
    buildBlogPostingSchema({ title: "", slug: "valid-slug", status: "PUBLISHED", content: "<p>Body</p>" }),
    null
  )
  assert.equal(
    buildBlogPostingSchema({ title: "Valid Title", slug: "", status: "PUBLISHED", content: "<p>Body</p>" }),
    null
  )

  const minimal = buildBlogPostingSchema({
    title: "Minimal Valid Post",
    slug: "minimal-valid-post",
    status: "PUBLISHED",
    content: "<p>Minimal real body content.</p>",
    createdAt: "not-a-valid-date",
    updatedAt: null,
    featuredImage: "javascript:alert(1)",
  })

  assert.ok(minimal)
  assert.equal(minimal.datePublished, undefined, "Must not substitute current timestamp for invalid date")
  assert.equal(minimal.dateModified, undefined, "Must not fabricate dateModified when missing")
  assert.equal(minimal.image, undefined, "Must not fabricate placeholder image or allow javascript: URLs")
})

test("BreadcrumbList enforces Home at position 1, rejects external URLs, and deduplicates entries", () => {
  const crumb = buildBreadcrumbSchema([
    { name: "Blog", path: "/blog" },
    { name: "External Spam", path: "https://rocky11.club/?refercode=SEO" },
    { name: "Duplicate Blog", path: "/blog/" },
    { name: "Article", path: "/blog/sample?utm_source=x" },
  ])

  assert.ok(crumb)
  const list = crumb.itemListElement as Array<Record<string, unknown>>
  assert.equal(list.length, 3)
  assert.deepEqual(
    list.map((e) => [e.position, e.name, e.item]),
    [
      [1, "Home", "https://stock-247.com/"],
      [2, "Blog", "https://stock-247.com/blog"],
      [3, "Article", "https://stock-247.com/blog/sample"],
    ]
  )
})

test("Page-wise builders (Blog listing, Categories, Category, About, Contact, Privacy, Terms) produce valid graphs", () => {
  // Blog listing
  const blogCrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ])
  const blogListing = buildBlogListingSchema({
    name: "Market Insights & Signals",
    description: "Market insights",
    breadcrumbId: blogCrumb?.["@id"],
    posts: [
      { title: "Published Post", slug: "published-post", status: "PUBLISHED" },
      { title: "Draft Post", slug: "draft-post", status: "DRAFT" },
    ],
  })
  assert.ok(blogListing)
  const blogGraph = buildSchemaGraph([
    buildOrganizationSchema(),
    buildWebsiteSchema(),
    blogListing.blogNode,
    blogListing.collectionPage,
    blogCrumb,
  ])
  assert.ok(blogGraph)
  const itemList = blogListing.collectionPage.mainEntity as Record<string, unknown>
  assert.equal(itemList.numberOfItems, 1, "Blog listing ItemList must exclude DRAFT posts")

  // Categories listing
  const catListCrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
  ])
  const catList = buildCollectionPageSchema({
    path: "/categories",
    name: "Categories",
    breadcrumbId: catListCrumb?.["@id"],
    items: [
      { name: "Stock Analysis", path: "/categories/stock-analysis" },
      { name: "External", path: "https://evil.example/x" },
    ],
  })
  assert.ok(catList)
  assert.equal((catList.mainEntity as Record<string, unknown>).numberOfItems, 1)

  // About Us
  const aboutGraph = buildSchemaGraph([
    buildOrganizationSchema(),
    buildAboutPageSchema({ name: "About Stock247" }),
  ])
  assert.ok(aboutGraph)
  assert.ok(aboutGraph["@graph"].some((n) => n["@type"] === "AboutPage"))
  assert.ok(aboutGraph["@graph"].some((n) => n["@type"] === "Organization"))

  // Contact Us
  const contactCrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact" },
  ])
  const contactGraph = buildSchemaGraph([
    buildOrganizationSchema(),
    buildContactPageSchema({ name: "Contact Us", breadcrumbId: contactCrumb?.["@id"] }),
    contactCrumb,
  ])
  assert.ok(contactGraph)
  assert.ok(contactGraph["@graph"].some((n) => n["@type"] === "ContactPage"))
  assert.ok(contactGraph["@graph"].some((n) => n["@type"] === "BreadcrumbList"))

  // Privacy & Terms
  const privacyPage = buildWebPageSchema({ path: "/privacy", name: "Privacy Policy" })
  const termsPage = buildWebPageSchema({
    path: "/terms",
    name: "Terms of Service",
    dateModified: "2026-08-11",
  })
  assert.equal(privacyPage?.["@type"], "WebPage")
  assert.equal(termsPage?.["@type"], "WebPage")
  assert.equal(termsPage?.dateModified, "2026-08-11T00:00:00.000Z")
})

test("buildSchemaGraph deduplicates entities by @id and serializeSchema prevents XSS breakout", () => {
  const graph = buildSchemaGraph([
    buildOrganizationSchema(),
    buildOrganizationSchema(), // duplicate @id
    buildWebsiteSchema(),
    null,
    undefined,
  ])
  assert.ok(graph)
  assert.equal(graph["@graph"].length, 2, "Duplicate Organization @id must be deduplicated")

  const xssNode = buildWebPageSchema({
    path: "/privacy",
    name: 'Policy </script><script>alert("xss")</script>',
  })
  const serialized = serializeSchema(xssNode)!
  assert.ok(!serialized.includes("</script>"), "Serialized JSON-LD must escape < to \\u003c")
  assert.equal(
    JSON.parse(serialized).name,
    'Policy </script><script>alert("xss")</script>',
    "Escaped JSON-LD must parse back to exact original text"
  )
})

test("Dynamic Article vs BlogPosting vs NewsArticle classification, multi-author, full graph linking, and duplicate prevention", () => {
  // 1. General informational guide -> Article
  const guidePost = {
    title: "Complete Technical Analysis Reference Guide",
    slug: "technical-analysis-reference-guide",
    status: "PUBLISHED",
    excerpt: "Informational reference guide covering candlestick structure and volume profile.",
    content: "<p>Technical analysis evaluates historical price action and volume trends.</p>",
    featuredImage: "/media/ta-guide.png",
    focusKeyword: "technical analysis guide",
    createdAt: "2026-08-05T09:00:00.000Z",
    updatedAt: "2026-08-06T12:00:00.000Z",
    author: { name: "Priya Nair", slug: "priya-nair" },
    categories: [{ name: "Trading Guides", slug: "guides" }],
    tags: [{ name: "Technical Analysis", slug: "technical-analysis" }],
  }
  assert.equal(resolveArticleSchemaType(guidePost), "Article")
  const builtGuide = buildArticleWithAuthor(guidePost, {
    breadcrumbId: "https://stock-247.com/blog/technical-analysis-reference-guide#breadcrumb",
  })
  assert.ok(builtGuide)
  assert.equal(builtGuide.articleType, "Article")
  assert.equal(builtGuide.articleNode["@type"], "Article")
  assert.deepEqual(builtGuide.articleNode.isPartOf, { "@id": WEBSITE_ID })
  assert.equal(builtGuide.webPageNode["@id"], "https://stock-247.com/blog/technical-analysis-reference-guide")
  assert.deepEqual(builtGuide.webPageNode.mainEntity, { "@id": builtGuide.articleNode["@id"] })
  assert.deepEqual(builtGuide.webPageNode.isPartOf, { "@id": WEBSITE_ID })

  // 2. Standard blog post -> BlogPosting
  const blogPost = {
    title: "Weekly Options Flow Breakdown",
    slug: "weekly-options-flow-breakdown",
    status: "PUBLISHED",
    content: "<p>This week saw elevated call volume in mega-cap semiconductors.</p>",
    createdAt: "2026-08-08T09:00:00.000Z",
    updatedAt: "2026-08-08T11:00:00.000Z",
    categories: [{ name: "Options & Futures", slug: "options-trading" }],
  }
  assert.equal(resolveArticleSchemaType(blogPost), "BlogPosting")
  const builtBlog = buildArticleWithAuthor(blogPost)
  assert.ok(builtBlog)
  assert.equal(builtBlog.articleNode["@type"], "BlogPosting")

  // 3. Explicit news category + multiple authors -> NewsArticle with all displayed Person authors
  const newsPost = {
    title: "Federal Reserve Holds Benchmark Rate Steady",
    slug: "fed-holds-benchmark-rate-steady",
    status: "PUBLISHED",
    content: "<p>The Federal Reserve kept its benchmark interest rate unchanged today.</p>",
    createdAt: "2026-08-15T18:00:00.000Z",
    updatedAt: "2026-08-15T18:30:00.000Z",
    authors: [
      { name: "Rohan Verma", slug: "rohan-verma" },
      { name: "Ananya Sen", slug: "ananya-sen" },
    ],
    categories: [{ name: "Market News", slug: "market-news" }],
  }
  assert.equal(resolveArticleSchemaType(newsPost), "NewsArticle")
  const builtNews = buildArticleWithAuthor(newsPost)
  assert.ok(builtNews)
  assert.equal(builtNews.articleNode["@type"], "NewsArticle")
  assert.equal(builtNews.authorNodes.length, 2)
  assert.deepEqual(builtNews.articleNode.author, [
    { "@type": "Person", "@id": "https://stock-247.com/#person-rohan-verma" },
    { "@type": "Person", "@id": "https://stock-247.com/#person-ananya-sen" },
  ])

  // 4. Duplicate prevention: Article and BlogPosting for the same post share @id and never duplicate in @graph
  const asArticle = buildArticleSchema(blogPost)
  const asBlogPosting = buildBlogPostingSchema(blogPost)
  assert.ok(asArticle && asBlogPosting)
  assert.equal(asArticle["@id"], asBlogPosting["@id"])
  const dedupedGraph = buildSchemaGraph([
    buildOrganizationSchema(),
    buildWebsiteSchema(),
    asBlogPosting,
    asArticle,
  ])
  assert.ok(dedupedGraph)
  const articleEntities = dedupedGraph["@graph"].filter((n) =>
    ["Article", "BlogPosting", "NewsArticle"].includes(String(n["@type"]))
  )
  assert.equal(
    articleEntities.length,
    1,
    "Must NEVER emit both Article and BlogPosting for the same article"
  )
})

test("All public pages render a single centralized JsonLd component with zero duplicate JSON-LD scripts", () => {
  const publicPages = [
    "src/app/(main)/page.tsx",
    "src/app/(main)/blog/page.tsx",
    "src/app/(main)/blog/[slug]/page.tsx",
    "src/app/(main)/categories/page.tsx",
    "src/app/(main)/categories/[slug]/page.tsx",
    "src/app/(main)/about/page.tsx",
    "src/app/(main)/contact/layout.tsx",
    "src/app/(main)/privacy/page.tsx",
    "src/app/(main)/terms/page.tsx",
  ]

  for (const relPath of publicPages) {
    const absPath = path.resolve(process.cwd(), relPath)
    const source = fs.readFileSync(absPath, "utf8")

    const rawLdJsonMatches = source.match(/application\/ld\+json/g) || []
    assert.equal(
      rawLdJsonMatches.length,
      0,
      `${relPath} should not contain raw duplicate <script type="application/ld+json"> tags`
    )

    const jsonLdComponentMatches = source.match(/<JsonLd\b/g) || []
    assert.ok(
      jsonLdComponentMatches.length >= 1,
      `${relPath} must render <JsonLd />`
    )
    // blog/[slug]/page.tsx has two mutually exclusive return branches (clothing-brands vs standard)
    const maxAllowed = relPath.includes("[slug]") && relPath.includes("blog") ? 2 : 1
    assert.ok(
      jsonLdComponentMatches.length <= maxAllowed,
      `${relPath} must not render duplicate <JsonLd /> tags in the same branch`
    )
  }

  // Root and Main layouts must not inject duplicate JSON-LD scripts
  for (const layoutPath of ["src/app/layout.tsx", "src/app/(main)/layout.tsx"]) {
    const source = fs.readFileSync(path.resolve(process.cwd(), layoutPath), "utf8")
    assert.equal(
      (source.match(/application\/ld\+json|<JsonLd\b/g) || []).length,
      0,
      `${layoutPath} must not inject duplicate JSON-LD across child pages`
    )
  }
})
