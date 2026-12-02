import { getProducts } from "../../../lib/umbraco/client";
import { getProductImageUrl } from "../../../lib/umbraco/media";
import { formatProductPrice } from "../../../lib/umbraco/price";
import { basketIsConfigured } from "../../../lib/commerce/basket";
import { ProductCard } from "./ProductCard";
import styles from "./ProductListing.module.css";

export async function ProductListing() {
  const { items } = await getProducts();

  if (items.length === 0) {
    return <p>No products found.</p>;
  }

  return (
    <>
      {!basketIsConfigured && <p>Online ordering is currently unavailable.</p>}
      <div className={styles.grid}>
        {items.map(({ id, name, properties }) => {
          const price = formatProductPrice(properties.price);

          return (
            <ProductCard
              key={id}
              productReference={id}
              name={name}
              sku={properties.sku}
              description={properties.description}
              priceLabel={price == null ? "Price unavailable" : `Price: ${price}`}
              imageUrl={getProductImageUrl(properties.productImage?.[0]?.url)}
              canOrder={basketIsConfigured}
            />
          );
        })}
      </div>
    </>
  );
}
