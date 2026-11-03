
export interface ProductPrice {
  currencyId: string;
  value: number | string;
}

export interface ProductImage {
  id: string;
  name: string;
  url: string;
  mediaType: string;
  width: number;
  height: number;
}

export interface ProductProperties {
  sku: string;
  price: ProductPrice[];
  productImage: ProductImage[];
  description: string;
}

export interface UmbracoProduct {
  id: string;
  contentType: "product";
  name: string;
  route: {
    path: string;
  };
  properties: ProductProperties;
}

export interface UmbracoCollectionResponse<T> {
  total: number;
  items: T[];
}

export type UmbracoProductResponse =
  UmbracoCollectionResponse<UmbracoProduct>;
