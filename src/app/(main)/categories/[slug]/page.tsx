import React from 'react';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { PostCardItem } from '@/components/blog/PostCardItem';
import { getCanonicalUrl } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
  buildSchemaGraph,
} from '@/lib/seo/schema';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  let category = null;
  try {
    category = await prisma.category.findUnique({
      where: { slug: resolvedParams.slug },
    });
  } catch (err) {
    console.warn("Database unreachable during metadata generation for category page.", err);
  }

  if (!category) {
    return {
      title: 'Category Not Found',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalUrl = getCanonicalUrl(`/categories/${category.slug}`)

  return {
    title: `${category.name} - Stock247`,
    description: category.description || `Browse all posts in the ${category.name} category.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${category.name} - Stock247`,
      description: category.description || `Browse all posts in the ${category.name} category.`,
      url: canonicalUrl,
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const category = await prisma.category.findUnique({
    where: { slug: resolvedParams.slug },
    include: {
      posts: {
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        include: { categories: true },
      },
    },
  });

  if (!category) {
    notFound();
  }

  const posts = category.posts;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Categories', path: '/categories' },
    { name: category.name, path: `/categories/${category.slug}` },
  ]);

  const collectionSchema = buildCollectionPageSchema({
    path: `/categories/${category.slug}`,
    name: category.name,
    description:
      category.description || `Browse all posts in the ${category.name} category.`,
    breadcrumbId: breadcrumbSchema?.['@id'],
    items: posts.map((post: any) => ({
      name: post.title,
      path: `/blog/${post.slug}`,
    })),
  });

  const categoryPageSchema = buildSchemaGraph([collectionSchema, breadcrumbSchema]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <JsonLd data={categoryPageSchema} />
      {/* 3D ambient backgrounds */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/20 blur-[150px] rounded-full -z-10" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/20 blur-[150px] rounded-full -z-10" />
      
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="text-center mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary mb-4 text-xs sm:text-sm font-medium">
            Category
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-3 sm:mb-4 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
            {category.name}
          </h1>
          <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            {category.description || `Explore our latest articles and updates in ${category.name}.`}
          </p>
        </div>
        
        {posts.length === 0 ? (
          <div className="text-center py-16 sm:py-20 glass-card rounded-2xl sm:rounded-3xl border border-border/80 dark:border-white/10 shadow-xl backdrop-blur-xl bg-card/60 dark:bg-background/60">
            <p className="text-xl sm:text-2xl text-muted-foreground font-semibold">
              No posts found in this category yet.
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
