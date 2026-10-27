
import {
  Button,
  ProductCard as SharedProductCard,
} from "@enterprise/ui";

type ProductCardProps = {
  name: string;
  sku: string;
  description: string;
  priceLabel: string;
  actionLabel: string;
};

export function ProductCard({
  name,
  sku,
  description,
  priceLabel,
  actionLabel,
}: ProductCardProps) {
  return (
    <SharedProductCard
      name={name}
      description={description}
      priceLabel={priceLabel}
    >
      <p>SKU: {sku}</p>

      <Button>{actionLabel}</Button>
    </SharedProductCard>
  );
}
