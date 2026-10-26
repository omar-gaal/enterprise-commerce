
import type { ProductPrice } from "../../types/product";
import Image from "next/image";
import styles from "./ProductCard.module.css";

type ProductCardProps = {
  name: string;
  sku: string;
  description: string;
  price: ProductPrice[];
  imageUrl?: string;
};

export function ProductCard({
  name,
  sku,
  description,
  price,
  imageUrl,
}: ProductCardProps) {
  return (
    <article className={styles.card}>
      {imageUrl && (
        <Image
          src={imageUrl}
          alt={name}
          width={320}
          height={320}
          className={styles.image}
        />
      )}

      <h2 className={styles.title}>{name}</h2>

      <p className={styles.description}>
        {description}
      </p>

      <small>SKU: {sku}</small>

      <p className={styles.price}>
        Price: {price[0]?.value ?? "Not available"}
      </p>
    </article>
  );
}
