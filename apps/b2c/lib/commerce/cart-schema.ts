import type { CommercePrice, CommerceOrderLine, CommerceOrder } from "./types";

// Preserve existing type imports while contracts live in their own module.
export type { CommercePrice, CommerceOrderLine, CommerceOrder } from "./types";

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid Commerce object");
  return value as Record<string, unknown>;
}
function string(value: unknown): string {
  if (typeof value !== "string" || !value.trim())
    throw new Error("Invalid Commerce text");
  return value;
}
function id(value: unknown): string {
  const result = string(value);
  if (!UUID_REGEX.test(result)) throw new Error("Invalid Commerce identifier");
  return result;
}
function number(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new Error("Invalid Commerce number");
  return value;
}
function price(value: unknown): CommercePrice {
  const amount = object(object(value).value);
  return {
    value: {
      withTax: number(amount.withTax),
      formatted: { withTax: string(object(amount.formatted).withTax) },
    },
  };
}
export function parseOrder(value: unknown): CommerceOrder {
  const order = object(value);
  if (
    !Array.isArray(order.orderLines) ||
    typeof order.isFinalized !== "boolean"
  )
    throw new Error("Incomplete Commerce order");
  const orderLines = order.orderLines.map((value): CommerceOrderLine => {
    const line = object(value);
    const quantity = number(line.quantity);
    if (!Number.isSafeInteger(quantity) || quantity < 1)
      throw new Error("Unsupported cart quantity");
    // Bundles require a different mutation endpoint and must not be silently flattened.
    if (
      line.bundleId ||
      (Array.isArray(line.orderLines) && line.orderLines.length)
    )
      throw new Error("Unsupported cart bundle");
    return {
      id: id(line.id),
      productReference: id(line.productReference),
      productVariantReference:
        line.productVariantReference == null
          ? null
          : string(line.productVariantReference),
      name: string(line.name),
      sku: string(line.sku),
      quantity,
      unitPrice: price(line.unitPrice),
      totalPrice: price(line.totalPrice),
    };
  });
  const totalQuantity = number(order.totalQuantity);
  if (
    totalQuantity !== orderLines.reduce((sum, line) => sum + line.quantity, 0)
  )
    throw new Error("Incomplete Commerce order lines");
  return {
    id: id(order.id),
    isFinalized: order.isFinalized,
    totalQuantity,
    orderLines,
    subtotalPrice: price(order.subtotalPrice),
  };
}
