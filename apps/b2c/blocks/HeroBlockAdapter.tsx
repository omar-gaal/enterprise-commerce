
import type { UmbracoBlockContent } from "../types/cms";
import { getUmbracoMediaUrl } from "../lib/umbraco/media";
import { HeroBlock } from "./HeroBlock";

type HeroBlockAdapterProps = {
  properties: UmbracoBlockContent["properties"];
};

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function HeroBlockAdapter({
  properties,
}: HeroBlockAdapterProps) {
  const {
    heading,
    description,
    heroImage,
    ctaText,
    ctaLink,
  } = properties;

  // Resolve Umbraco Media Picker
  const image =
    Array.isArray(heroImage) && isRecord(heroImage[0])
      ? heroImage[0]
      : null;

  const imagePath =
    typeof image?.url === "string"
      ? image.url
      : undefined;

  const imageUrl = imagePath
    ? getUmbracoMediaUrl(imagePath)
    : undefined;

  // Resolve Umbraco Multi URL Picker
  const link =
    Array.isArray(ctaLink) && isRecord(ctaLink[0])
      ? ctaLink[0]
      : null;

  const route = isRecord(link?.route)
    ? link.route
    : null;

  const ctaHref =
    link?.linkType === "Content" &&
    typeof route?.path === "string"
      ? route.path
      : typeof link?.url === "string"
        ? link.url
        : undefined;

  const ctaTarget =
    typeof link?.target === "string"
      ? link.target
      : undefined;

  return (
    <HeroBlock
      heading={typeof heading === "string" ? heading : ""}
      description={
        typeof description === "string"
          ? description
          : undefined
      }
      imageUrl={imageUrl}
      ctaText={
        typeof ctaText === "string"
          ? ctaText
          : undefined
      }
      ctaHref={ctaHref}
      ctaTarget={ctaTarget}
    />
  );
}
