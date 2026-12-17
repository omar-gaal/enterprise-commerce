
import type { ComponentType } from "react";
import type {
  UmbracoBlock,
  UmbracoBlockContent,
} from "../types/cms";

import { ColourStudioBlockAdapter } from "../blocks/ColourStudioBlockAdapter";
import { HeroBlockAdapter } from "../blocks/HeroBlockAdapter";
import { ProductListingBlockAdapter } from "../blocks/ProductListingBlockAdapter";

type BlockResolverProps = {
  block: UmbracoBlock;
};

type BlockAdapterProps = {
  properties: UmbracoBlockContent["properties"];
};

const blockRegistry: Record<
  string,
  ComponentType<BlockAdapterProps>
> = {
  colourStudioBlock: ColourStudioBlockAdapter,
  heroBlock: HeroBlockAdapter,
  productListingBlock: ProductListingBlockAdapter,
};

export function BlockResolver({ block }: BlockResolverProps) {
  const { content } = block;

  const BlockComponent = blockRegistry[content.contentType];

  if (!BlockComponent) {
    console.warn(
      `Unknown Umbraco block type: ${content.contentType}`
    );

    return null;
  }

  return <BlockComponent properties={content.properties} />;
}
