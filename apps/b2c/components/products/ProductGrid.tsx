
import type { UmbracoProductResponse } from "../../types/product";
import { getUmbracoMediaUrl } from "../../lib/umbraco/media";
import { ProductCard } from "./ProductCard";
import styles from "./ProductGrid.module.css";

type ProductGridProps = {
  products: UmbracoProductResponse["items"];
};

export function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className={styles.productGrid}>
      {products.map((product) => {
        const imagePath =
          product.properties.productImage?.[0]?.url;

        const imageUrl = getUmbracoMediaUrl(imagePath);

        return (
          <ProductCard
            key={product.id}
            productReference={product.id}
            name={product.name}
            sku={product.properties.sku}
            description={product.properties.description}
            priceLabel={
              product.properties.price?.[0]?.value?.toString() ??
              "Price coming soon"
            }
            imageUrl={imageUrl}
          />
        );
      })}
    </div>
  );
}
