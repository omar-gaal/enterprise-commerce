
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPageByPath } from "../../../lib/umbraco/client";
import { PageResolver } from "../../../resolvers/PageResolver";

type CmsRouteProps = {
  params: Promise<{
    slug: string[];
  }>;
};

async function CmsDynamicContent({ params }: CmsRouteProps) {
  const { slug } = await params;

  const path = `/${slug.join("/")}/`;

  const page = await getPageByPath(path);

  if (!page) {
    notFound();
  }

  return <PageResolver page={page} />;
}

export default function CmsPage({ params }: CmsRouteProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CmsDynamicContent params={params} />
    </Suspense>
  );
}
