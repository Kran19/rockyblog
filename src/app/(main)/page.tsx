import Link from "next/link"
import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { Hero } from "@/components/home/hero/Hero"
import { prisma } from "@/lib/prisma"
import { Gamepad2 } from 'lucide-react'
import { PostCardItem } from "@/components/blog/PostCardItem"
import { getCanonicalUrl } from "@/lib/seo"
import { JsonLd } from "@/components/seo/JsonLd"
import {
  buildOrganizationSchema,
  buildSchemaGraph,
  buildWebsiteSchema,
} from "@/lib/seo/schema"

export const dynamic = "force-dynamic";
export const revalidate = 60; // Revalidate page every 60 seconds (ISR)

export const metadata: Metadata = {
  alternates: {
    canonical: getCanonicalUrl("/"),
  },
  openGraph: {
    url: getCanonicalUrl("/"),
  },
};

export default async function Home() {
  let latestPosts: any[] = [];
  let globalSettings: { siteName: string; seoDescription: string | null } | null = null;

  try {
    const [postsResult, settingsResult] = await Promise.all([
      prisma.post.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: {
          categories: true,
          author: {
            select: {
              id: true,
              name: true,
              slug: true,
              image: true,
            },
          },
        },
      }),
      prisma.globalSettings.findUnique({
        where: { id: "global" },
        select: { siteName: true, seoDescription: true },
      }),
    ]);
    latestPosts = postsResult;
    globalSettings = settingsResult;
  } catch (error) {
    console.warn("Database unreachable during build time. Falling back to empty state for prerendering.", error);
  }

  const homepageSchema = buildSchemaGraph([
    buildOrganizationSchema({
      alternateName: globalSettings?.siteName,
      description: globalSettings?.seoDescription,
    }),
    buildWebsiteSchema({
      alternateName: globalSettings?.siteName,
      description: globalSettings?.seoDescription,
    }),
  ]);

  return (
    <div className="flex flex-col w-full min-h-screen overflow-x-clip">
      <JsonLd data={homepageSchema} />
      {/* Hero Section with 3D Cinematic Vibe */}
      <Hero />

      {/* Latest Posts Section */}
      <section className="py-10 sm:py-20 md:py-24 bg-muted/20 dark:bg-muted/30 border-t border-border/60 relative z-10 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex justify-between items-end mb-6 sm:mb-12">
            <div>
              <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-1.5 sm:mb-3 text-foreground">
                Latest Drops
              </h2>
              <p className="text-muted-foreground text-xs xs:text-sm sm:text-base md:text-lg">Fresh market intelligence straight from the telemetry feeds.</p>
            </div>
            <Button variant="ghost" className="hidden sm:flex text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-bold" asChild>
              <Link href="/blog">View All Posts →</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {latestPosts.map((post: any) => (
              <PostCardItem key={post.id} post={post} />
            ))}
          </div>
          
          <div className="mt-6 sm:mt-10 flex justify-center sm:hidden">
            <Button variant="outline" size="lg" className="w-full h-11 rounded-xl border-border/80 text-foreground text-sm font-bold shadow-sm" asChild>
              <Link href="/blog">View All Posts</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Floating Action Button */}
      <a 
        href="https://rocky11.club/?refercode=SEO&register" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-40 group flex flex-col items-center hover:scale-105 active:scale-95 transition-all duration-300"
        aria-label="Join our games"
      >
        <div className="relative flex items-center justify-center w-11 h-11 xs:w-12 xs:h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-[#00D09C] via-[#00f5c4] to-[#00ffcc] shadow-[0_4px_20px_rgba(0,208,156,0.45)] text-slate-950 mb-1 sm:mb-1.5 transition-all duration-300 group-hover:shadow-[0_0_25px_rgba(0,208,156,0.8)] overflow-hidden">
          {/* Shine effect */}
          <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent group-hover:animate-[shimmer_1.5s_infinite] skew-x-12" />
          <Gamepad2 className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 z-10" />
        </div>
        <span className="bg-background/95 backdrop-blur-md border border-border/70 text-[9px] xs:text-[10px] sm:text-xs font-black px-2 py-0.5 rounded-full shadow-md text-foreground group-hover:text-emerald-500 transition-colors whitespace-nowrap">
          Join games
        </span>
      </a>
    </div>
  )
}
