
import { Button } from "@enterprise/ui";
import styles from "./ProductCard.module.css";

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
    <article className={styles.card}>
      <h2 className={styles.title}>{name}</h2>

      <p className={styles.description}>{description}</p>

      <span className={styles.sku}>SKU: {sku}</span>

      <p className={styles.price}>{priceLabel}</p>

      <Button>{actionLabel}</Button>
    </article>
  );
}