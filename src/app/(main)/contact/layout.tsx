import type { Metadata } from "next"
import { getCanonicalUrl } from "@/lib/seo"
import { JsonLd } from "@/components/seo/JsonLd"
import {
  buildBreadcrumbSchema,
  buildContactPageSchema,
  buildOrganizationSchema,
  buildSchemaGraph,
} from "@/lib/seo/schema"

export const metadata: Metadata = {
  title: "Contact Us - Stock247",
  description: "Get in touch with the Stock247 team for inquiries, feedback, or support.",
  alternates: {
    canonical: getCanonicalUrl("/contact"),
  },
  openGraph: {
    title: "Contact Us - Stock247",
    description: "Get in touch with the Stock247 team for inquiries, feedback, or support.",
    url: getCanonicalUrl("/contact"),
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact" },
  ])

  const contactSchema = buildSchemaGraph([
    buildOrganizationSchema(),
    buildContactPageSchema({
      name: "Contact Us",
      description: "Get in touch with the Stock247 team for inquiries, feedback, or support.",
      breadcrumbId: breadcrumbSchema?.["@id"],
    }),
    breadcrumbSchema,
  ])

  return (
    <>
      <JsonLd data={contactSchema} />
      {children}
    </>
  )
}
