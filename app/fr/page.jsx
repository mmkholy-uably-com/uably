import Site from "@/components/site";
import { COPY } from "@/components/copy";
import { buildHomeMetadata, organizationLd, websiteLd } from "@/lib/seo";

export const metadata = buildHomeMetadata("fr");

export default function HomeFR() {
  const copy = COPY.fr;
  const ld = [organizationLd("fr"), websiteLd()];
  return (
    <div lang="fr">
      {ld.map((node, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(node) }} />
      ))}
      <Site copy={copy} />
    </div>
  );
}
