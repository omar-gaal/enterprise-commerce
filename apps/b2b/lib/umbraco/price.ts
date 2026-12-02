import type { ProductPrice } from "../../types/product";

const currencyCodes = Intl.supportedValuesOf("currency");

export function formatProductPrice(price: ProductPrice | null | undefined): string | undefined {
  const formatted = price?.formatted?.withTax;
  if (typeof formatted === "string" && formatted.trim()) return formatted;

  const amount = price?.withTax;
  const currency = price?.currency?.code;
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    typeof currency !== "string" ||
    !currencyCodes.includes(currency)
  ) return undefined;

  return new Intl.NumberFormat("da-DK", { style: "currency", currency }).format(amount);
}
