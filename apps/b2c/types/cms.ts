
export interface UmbracoBlockContent {
  id: string;
  contentType: string;
  properties: Record<string, unknown>;
}

export interface UmbracoBlock {
  content: UmbracoBlockContent;
  settings: unknown | null;
}

export interface UmbracoBlockList {
  items: UmbracoBlock[];
}

export interface UmbracoPage {
  id: string;
  name: string;
  contentType: string;

  route: {
    path: string;
  };

  properties: {
    pageBlocks?: UmbracoBlockList | null;
    [key: string]: unknown;
  };
}
