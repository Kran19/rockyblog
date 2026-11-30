"use client"

import React from "react"
import Link from "next/link"
import { SafeImage } from "@/components/ui/SafeImage"
import { useBlogTracker } from "@/hooks/useBlogTracker"

interface PostCardItemProps {
  post: {
    id: string
    title: string
    slug: string
    excerpt?: string | null
    content?: string | null
    featuredImage?: string | null
    featuredImageAlt?: string | null
    createdAt: Date | string
    redirectEnabled?: boolean | null
    redirectUrl?: string | null
    categories?: { id: string; name: string }[]
  }
}

export function PostCardItem({ post }: PostCardItemProps) {
  const { trackAndRedirect } = useBlogTracker({ postId: post.id, slug: post.slug })

  const handleClick = (e: React.MouseEvent) => {
    // If redirect is enabled in DB, intercept click and trigger dynamic redirect
    if (post.redirectEnabled && post.redirectUrl) {
      e.preventDefault()
      trackAndRedirect("Read More Card Link", post.redirectUrl)
    }
  }

  const excerptText =
    post.excerpt ||
    (post.content ? post.content.replace(/<[^>]*>?/gm, "").substring(0, 140) + "..." : "Read more about this article...")

  const formattedDate = new Date(post.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

  const targetUrl = post.redirectEnabled && post.redirectUrl ? post.redirectUrl : `/blog/${post.slug}`
  const isExternal = !!(post.redirectEnabled && post.redirectUrl)

  return (
    <a
      href={targetUrl}
      onClick={handleClick}
      target={isExternal ? "_blank" : "_self"}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="group block h-full cursor-pointer"
    >
      <div className="h-full flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-border/80 dark:border-white/10 shadow-md dark:shadow-xl backdrop-blur-xl bg-card/70 dark:bg-background/40 hover:bg-card/95 dark:hover:bg-background/60 transition-all duration-300 hover:shadow-lg dark:hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:-translate-y-1.5 group-hover:border-emerald-500/50 relative">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Featured Image - 100% Responsive on Mobile & Desktop with Zero Cropping */}
        <div className="w-full aspect-video overflow-hidden bg-slate-950 relative flex items-center justify-center">
          {/* Ambient blurred backdrop so any non-16:9 image fills the frame cleanly with zero cut */}
          {post.featuredImage && (
            <div
              className="absolute inset-0 bg-cover bg-center blur-xl opacity-35 scale-125 pointer-events-none"
              style={{ backgroundImage: `url("${post.featuredImage}")` }}
            />
          )}
          <SafeImage
            src={post.featuredImage}
            alt={post.featuredImageAlt || post.title}
            fallbackText={post.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain z-10 w-full h-full transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-black/5 dark:bg-black/15 group-hover:bg-transparent transition-colors duration-300 z-20 pointer-events-none" />
        </div>

        {/* Content Body */}
        <div className="p-3.5 sm:p-6 flex-1 flex flex-col">
          {post.categories && post.categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2 sm:mb-3">
              {post.categories.map((cat) => (
                <span
                  key={cat.id}
                  className="text-[9px] sm:text-xs font-bold text-emerald-950 dark:text-emerald-100 bg-emerald-500/15 dark:bg-emerald-500/25 border border-emerald-500/30 px-2 py-0.5 rounded-md uppercase tracking-wider"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}

          <h3 className="text-base sm:text-2xl font-bold mb-1.5 sm:mb-3 line-clamp-2 text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-200">
            {post.title}
          </h3>

          <p className="text-muted-foreground line-clamp-2 sm:line-clamp-3 mb-3 sm:mb-6 flex-1 text-xs sm:text-sm leading-relaxed">
            {excerptText}
          </p>

          <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground font-medium pt-3 sm:pt-4 border-t border-border/50 mt-auto">
            <span>{formattedDate}</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold group-hover:translate-x-1 transition-transform duration-200 flex items-center gap-1">
              <span>Read more</span>
              <span>→</span>
            </span>
          </div>
        </div>
      </div>
    </a>
  )
}
