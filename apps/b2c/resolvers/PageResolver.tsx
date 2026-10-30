
import { notFound } from "next/navigation";
import type { UmbracoPage } from "../types/cms";
import { HomePage } from "../page-templates/HomePage";

type PageResolverProps = {
  page: UmbracoPage;
};

export function PageResolver({ page }: PageResolverProps) {
  switch (page.contentType) {
    case "homePage":
      return <HomePage page={page} />;

    default:
      console.warn(
        `Unknown Umbraco page type: ${page.contentType}`
      );

      notFound();
  }
}
