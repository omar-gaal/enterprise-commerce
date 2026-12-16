
import { ProductCard as SharedProductCard } from "@enterprise/ui";
import Image from "next/image";
import { AddToBasket } from "./AddToBasket";
import styles from "./ProductCard.module.css";

type ProductCardProps = {
  productReference: string;
  name: string;
  sku: string;
  description: string;
  priceLabel: string;
  imageUrl?: string;
  canOrder: boolean;
};

export function ProductCard({
  productReference,
  name,
  sku,
  description,
  priceLabel,
  imageUrl,
  canOrder,
}: ProductCardProps) {
  return (
    <SharedProductCard
      name={name}
      description={description}
      priceLabel={priceLabel}
      media={imageUrl ? (
        <Image
          src={imageUrl}
          alt={name}
          width={400}
          height={300}
          sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
          className={styles.image}
        />
      ) : (
        <div className={styles.imagePlaceholder}>Image unavailable</div>
      )}
    >
      <p className={styles.sku}>SKU: {sku}</p>

      <AddToBasket productReference={productReference} name={name} disabled={!canOrder} />
    </SharedProductCard>
  );
}
