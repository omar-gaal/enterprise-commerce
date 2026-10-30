
import { notFound } from "next/navigation";
import { getPageByPath } from "../../../lib/umbraco/client";
import { PageResolver } from "../../../resolvers/PageResolver";

type CmsRouteProps = {
  params: Promise<{
    slug: string[];
  }>;
};

export default async function CmsPage({
  params,
}: CmsRouteProps) {
  const { slug } = await params;

  const path = `/${slug.join("/")}/`;

  const page = await getPageByPath(path);

  if (!page) {
    notFound();
  }

  return <PageResolver page={page} />;
}
