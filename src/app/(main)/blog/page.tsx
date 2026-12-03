import React from 'react';
import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { PostCardItem } from '@/components/blog/PostCardItem';
import { getCanonicalUrl } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  buildBlogListingSchema,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildSchemaGraph,
  buildWebsiteSchema,
} from '@/lib/seo/schema';

export const dynamic = "force-dynamic";
export const revalidate = 60; // ISR
export const metadata: Metadata = {
  title: 'Market Insights - Stock247',
  description: 'Read our latest stock market telemetry, options trading analysis, and market signals.',
  alternates: {
    canonical: getCanonicalUrl('/blog'),
  },
  openGraph: {
    title: 'Market Insights - Stock247',
    description: 'Read our latest stock market telemetry, options trading analysis, and market signals.',
    url: getCanonicalUrl('/blog'),
  },
};

export default async function BlogPage() {
  let posts: any[] = [];
  try {
    posts = await prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
      include: { categories: true },
    });
  } catch (e) {
    console.warn("Database unreachable during build time for blog page.", e);
  }

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
  ]);

  const blogListing = buildBlogListingSchema({
    name: 'Market Insights & Signals',
    description:
      'Read our latest stock market telemetry, options trading analysis, and market signals.',
    breadcrumbId: breadcrumbSchema?.['@id'],
    posts,
  });

  const blogPageSchema = buildSchemaGraph([
    buildOrganizationSchema(),
    buildWebsiteSchema(),
    blogListing?.blogNode,
    blogListing?.collectionPage,
    breadcrumbSchema,
  ]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden transition-colors">
      <JsonLd data={blogPageSchema} />
      {/* Ambient background glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/15 blur-[150px] rounded-full -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-500/15 blur-[150px] rounded-full -z-10" />
      
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="text-center mb-10 sm:mb-16">
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-3 sm:mb-4 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 bg-clip-text text-transparent">
            Market Insights &amp; Signals
          </h1>
          <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Dive into institutional stock analysis, options order flow breakdowns, and provably fair multiplier guides.
          </p>
        </div>
        
        {posts.length === 0 ? (
          <div className="text-center py-16 sm:py-20 glass-card rounded-2xl sm:rounded-3xl border border-border/80 dark:border-white/10 shadow-xl backdrop-blur-xl bg-card/60 dark:bg-background/60">
            <p className="text-xl sm:text-2xl text-muted-foreground font-semibold">
              Content is coming soon! Check back later.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post: any) => (
              <PostCardItem key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
