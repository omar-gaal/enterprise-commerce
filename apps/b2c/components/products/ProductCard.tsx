
import Image from "next/image";
import {
  Button,
  ProductCard as SharedProductCard,
} from "@enterprise/ui";
import { addToCartAction } from "../../lib/commerce/actions";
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
  productReference,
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

      <form action={addToCartAction}>
        <input
          type="hidden"
          name="productReference"
          value={productReference}
        />

        <Button type="submit">
          Add to Cart
        </Button>
      </form>
    </SharedProductCard>
  );
}
