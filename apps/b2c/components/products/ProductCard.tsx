
import Image from "next/image";
import { ProductCard as SharedProductCard } from "@enterprise/ui";
import styles from "./ProductCard.module.css";

type ProductCardProps = {
  productReference: string;
  name: string;
  sku: string;
  description: string;
  priceLabel: string;
  imageUrl?: string;
};

export function ProductCard({
  name,
  sku,
  description,
  priceLabel,
  imageUrl,
}: ProductCardProps) {
  return (
    <SharedProductCard
      name={name}
      description={description}
      priceLabel={priceLabel}
      media={
        imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            width={320}
            height={320}
            loading="eager"
            className={styles.image}
          />
        ) : undefined
      }
    >
      <small>SKU: {sku}</small>
    </SharedProductCard>
  );
}
