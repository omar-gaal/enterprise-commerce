
import { notFound } from "next/navigation";
import { getPageByPath } from "../../lib/umbraco/client";
import { PageResolver } from "../../resolvers/PageResolver";
import {Suspense} from "react";

export default async function Home() {
  const page = await getPageByPath("/home/");

  if (!page) {
    notFound();
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PageResolver page={page} />
    </Suspense>
  );
}
