import { ColourStudio, type Shade } from "../components/home/ColourStudio";
import type { UmbracoBlockContent } from "../types/cms";

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function ColourStudioBlockAdapter({ properties }: Pick<UmbracoBlockContent, "properties">) {
  const { heading, eyebrow, description, shades } = properties;
  if (!text(heading) || !record(shades) || !Array.isArray(shades.items)) return null;

  const palette: Shade[] = [];
  for (const item of shades.items) {
    const content = item?.content;
    if (content?.contentType !== "colourShade" || !record(content.properties)) continue;
    const id = text(content.id);
    const name = text(content.properties.heading);
    const colour = text(content.properties.hexCode);
    const tip = text(content.properties.description);
    if (id && name && /^#[0-9a-f]{6}$/i.test(colour)) palette.push({ id, name, colour, tip });
  }
  if (!palette.length) return null;

  return (
    <ColourStudio
      heading={text(heading)}
      label={text(eyebrow)}
      note={text(description)}
      shades={palette}
    />
  );
}
