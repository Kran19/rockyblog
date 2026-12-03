import { SCHEMA_CONTEXT, SchemaGraph, SchemaNode } from "./types"

export * from "./types"
export * from "./organization"
export * from "./website"
export * from "./author"
export * from "./article"
export * from "./breadcrumb"
export * from "./webpage"

/**
 * Combines multiple Schema.org entities into a single unified JSON-LD @graph.
 *
 * Guarantees:
 * - Removes null/undefined entries
 * - Hoists "@context": "https://schema.org" once to the root object
 * - Deduplicates entities by "@id" so duplicate nodes are never emitted
 * - Returns null if no valid entities are provided
 */
export function buildSchemaGraph(
  nodes: Array<SchemaNode | null | undefined>
): SchemaGraph | null {
  if (!Array.isArray(nodes) || nodes.length === 0) return null

  const seenIds = new Set<string>()
  const graph: SchemaNode[] = []

  for (const node of nodes) {
    if (!node || typeof node !== "object" || !node["@type"]) continue

    const id = typeof node["@id"] === "string" ? node["@id"].trim() : undefined
    if (id) {
      if (seenIds.has(id)) continue
      seenIds.add(id)
    }

    const { "@context": _ignoredContext, ...cleanNode } = node
    void _ignoredContext
    graph.push(cleanNode as SchemaNode)
  }

  if (graph.length === 0) return null

  return {
    "@context": SCHEMA_CONTEXT,
    "@graph": graph,
  }
}
