import React from "react"
import { SchemaGraph, SchemaNode, serializeSchema } from "@/lib/seo/schema"

interface JsonLdProps {
  data: SchemaGraph | SchemaNode | null | undefined
  id?: string
}

/**
 * Server-rendered JSON-LD component.
 * Safely serializes structured data and renders nothing when data is null or invalid.
 */
export function JsonLd({ data, id }: JsonLdProps) {
  const serialized = serializeSchema(data)
  if (!serialized) return null

  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  )
}
