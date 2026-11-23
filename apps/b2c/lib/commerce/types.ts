/** Minimal response returned when creating a Commerce cart. */
export type CommerceCart = {
  id: string;
};

/** Validated subset of the full Storefront API response; never infer empty from null. */
export type CommercePrice = {
  value: { withTax: number; formatted: { withTax: string } };
};
export type CommerceOrderLine = {
  id: string;
  productReference: string;
  productVariantReference: string | null;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: CommercePrice;
  totalPrice: CommercePrice;
};
export type CommerceOrder = {
  id: string;
  isFinalized: boolean;
  totalQuantity: number;
  orderLines: CommerceOrderLine[];
  subtotalPrice: CommercePrice;
};

