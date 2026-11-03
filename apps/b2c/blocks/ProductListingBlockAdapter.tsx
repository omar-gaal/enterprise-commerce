
import type { UmbracoBlockContent } from "../types/cms";
import { ProductListingBlock } from "./ProductListingBlock";

type ProductListingBlockAdapterProps = {
  properties: UmbracoBlockContent["properties"];
};

export function ProductListingBlockAdapter({
  properties,
}: ProductListingBlockAdapterProps) {
  const heading =
    typeof properties.heading === "string"
      ? properties.heading
      : "Products";

  return <ProductListingBlock heading={heading} />;
}
