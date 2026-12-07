import { SEO_PAGES, SITE_URL, getPageSeo } from "@/lib/seo";

// BreadcrumbList for every inner page, plus Service schema on service pages.
// Names and descriptions come from the admin SEO settings, so nothing new is claimed here.
const CRUMB_NAMES: Record<string, string> = {
  about: "About",
  website: "Websites for Doctors",
  automation: "AI Agents & Automation",
  content: "AI Content Creation",
  audit: "AI Audit & Consultancy",
  guidance: "AI Mentorship & Training",
  work: "Work",
  contact: "Contact",
  course: "Digital Residency Program",
};

export default async function PageJsonLd({ page, service = false, path }: { page: string; service?: boolean; path?: string }) {
  const url = `${SITE_URL}${path ?? SEO_PAGES[page]?.path ?? "/"}`;
  const name = CRUMB_NAMES[page] ?? SEO_PAGES[page]?.label ?? page;
  const items = [
    { name: "Home", url: SITE_URL },
    { name, url },
  ];

  const graph: object[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
    },
  ];
  if (service) {
    const { description } = await getPageSeo(page);
    graph.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name,
      description,
      url,
      serviceType: name,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "Country", name: "Bangladesh" },
    });
  }
  const data = { "@context": "https://schema.org", "@graph": graph };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }} />;
}
