import { getProducts } from "../lib/umbraco/client";
import { getUmbracoMediaUrl } from "../lib/umbraco/media";
import { ProductCard } from "../components/products/ProductCard";
import styles from "./ProductListingBlock.module.css";

type ProductListingBlockProps = {
  heading: string;
};

export async function ProductListingBlock({
  heading,
}: ProductListingBlockProps) {
  const data = await getProducts();

  return (
    <section>
      <h2>{heading}</h2>

      <div className={styles.productGrid}>
        {data.items.map((product) => {
          const imagePath = product.properties.productImage?.[0]?.url;

          const imageUrl = getUmbracoMediaUrl(imagePath);

          return (
            <ProductCard
              key={product.id}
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
    </section>
  );
}
