import Site from "@/components/site";
import { COPY } from "@/components/copy";
import { buildHomeMetadata, organizationLd, websiteLd } from "@/lib/seo";

export const metadata = buildHomeMetadata("en");

export default function HomeEN() {
  const copy = COPY.en;
  const ld = [organizationLd("en"), websiteLd()];
  return (
    <>
      {ld.map((node, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(node) }} />
      ))}
      <Site copy={copy} />
    </>
  );
}
