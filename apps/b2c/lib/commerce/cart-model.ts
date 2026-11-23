import "server-only";
import type { CommerceOrder } from "./types";
import { getUmbracoMediaUrl } from "../umbraco/media";

export type CartItem = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unitPriceLabel: string;
  totalPriceLabel: string;
  imageUrl?: string;
};
export type CartModel = {
  items: CartItem[];
  quantity: number;
  subtotalLabel: string;
};

/** CMS is optional enrichment. All product identity, quantities and money come from Commerce. */
export function mapCart(
  order: CommerceOrder,
  images: Map<string, string>,
): CartModel {
  return {
    quantity: order.totalQuantity,
    subtotalLabel: order.subtotalPrice.value.formatted.withTax,
    items: order.orderLines.map((line) => ({
      id: line.id,
      name: line.name,
      sku: line.sku,
      quantity: line.quantity,
      unitPriceLabel: line.unitPrice.value.formatted.withTax,
      totalPriceLabel: line.totalPrice.value.formatted.withTax,
      imageUrl: getUmbracoMediaUrl(
        images.get(line.productReference.toLowerCase()),
      ),
    })),
  };
}
