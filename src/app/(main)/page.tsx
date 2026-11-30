import Link from "next/link"
import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { Hero } from "@/components/home/hero/Hero"
import { FullScreenBlogPopup } from "@/components/blog/FullScreenBlogPopup"
import { prisma } from "@/lib/prisma"
import { Gamepad2 } from 'lucide-react'
import { PostCardItem } from "@/components/blog/PostCardItem"
import { getCanonicalUrl } from "@/lib/seo"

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

  try {
    latestPosts = await prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        categories: true,
        author: true
      }
    })
  } catch (error) {
    console.warn("Database unreachable during build time. Falling back to empty state for prerendering.", error);
  }

  return (
    <div className="flex flex-col w-full min-h-screen">
      {/* Full-Screen Announcement Pop-Up */}
      <FullScreenBlogPopup
        postId="homepage"
        slug="homepage"
        title="Stock247 - RockyBook Play More Win Bigger"
        redirectUrl="https://rocky11.club/?refercode=SEO&register"
        dismissText="Continue to website"
      />

      {/* Hero Section with 3D Cinematic Vibe */}
      <Hero />

      {/* Latest Posts Section */}
      <section className="py-12 sm:py-20 md:py-24 bg-muted/20 dark:bg-muted/30 border-t border-border/60 relative z-10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-end mb-8 sm:mb-12">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight mb-2 sm:mb-4 text-foreground">
                Latest Drops
              </h2>
              <p className="text-muted-foreground text-sm sm:text-lg">Fresh market intelligence straight from the telemetry feeds.</p>
            </div>
            <Button variant="ghost" className="hidden sm:flex text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-bold" asChild>
              <Link href="/blog">View All Posts →</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {latestPosts.map((post: any) => (
              <PostCardItem key={post.id} post={post} />
            ))}
          </div>
          
          <div className="mt-8 sm:mt-10 flex justify-center sm:hidden">
            <Button variant="outline" size="lg" className="w-full rounded-2xl border-border/80 text-foreground font-bold" asChild>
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
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 group flex flex-col items-center animate-[bounce_3s_infinite]"
        aria-label="Join our games"
      >
        <div className="relative flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-[#00D09C] to-[#00ffcc] shadow-[0_0_20px_rgba(0,208,156,0.4)] text-black mb-1 sm:mb-2 transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(0,208,156,0.8)] overflow-hidden">
          {/* Shine effect */}
          <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent group-hover:animate-[shimmer_1.5s_infinite] skew-x-12" />
          <Gamepad2 className="w-6 h-6 sm:w-8 sm:h-8 z-10" />
        </div>
        <span className="bg-background/95 backdrop-blur-sm border border-border/60 text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full shadow-md text-foreground group-hover:text-emerald-500 transition-colors whitespace-nowrap">
          Join games
        </span>
      </a>
    </div>
  )
}
