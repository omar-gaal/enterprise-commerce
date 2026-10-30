
import { notFound } from "next/navigation";
import { getPageByPath } from "../../lib/umbraco/client";
import { PageResolver } from "../../resolvers/PageResolver";

export default async function Home() {
  const page = await getPageByPath("/home/");

  if (!page) {
    notFound();
  }

  return <PageResolver page={page} />;
}
