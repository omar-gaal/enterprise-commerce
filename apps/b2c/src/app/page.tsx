
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPageByPath } from "../../lib/umbraco/client";
import { PageResolver } from "../../resolvers/PageResolver";

async function CmsHomeContent() {
  const page = await getPageByPath("/home/");

  if (!page) {
    notFound();
  }

  return <PageResolver page={page} />;
}

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CmsHomeContent />
    </Suspense>
  );
}
