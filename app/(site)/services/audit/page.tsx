import PageJsonLd from "@/components/seo/PageJsonLd";
import { pageMetadata } from "@/lib/seo";
import ServicePageTemplate from "@/components/sections/ServicePageTemplate";
import { getService } from "@/lib/data/services";

export async function generateMetadata() {
  return pageMetadata("audit");
}

export default async function AuditServicePage() {
  const service = await getService("audit");
  return (
    <>
      <PageJsonLd page="audit" service />
      <ServicePageTemplate service={service} />
    </>
  );
}
