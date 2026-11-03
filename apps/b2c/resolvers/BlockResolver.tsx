
import type { UmbracoBlock } from "../types/cms";
import { ProductListingBlock } from "../blocks/ProductListingBlock";
import { HeroBlockAdapter } from "../blocks/HeroBlockAdapter";

type BlockResolverProps = {
  block: UmbracoBlock;
};

export function BlockResolver({ block }: BlockResolverProps) {
  const { content } = block;

  switch (content.contentType) {
    case "productListingBlock": {
      const heading = content.properties.heading;

      return (
        <ProductListingBlock
          heading={
            typeof heading === "string"
              ? heading
              : "Products"
          }
        />
      );
    }

    case "heroBlock":
      return (
        <HeroBlockAdapter properties={content.properties} />
      );

    default:
      console.warn(
        `Unknown Umbraco block type: ${content.contentType}`
      );

      return null;
  }
}
