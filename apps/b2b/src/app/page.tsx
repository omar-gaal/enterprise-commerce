
import styles from "./page.module.css";
import { ProductCard } from "../components/products/ProductCard";
import { getProducts } from "../../lib/umbraco/client";

export default async function Home() {
  const data = await getProducts();

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>B2B Storefront</h1>

        {data.items.length === 0 && (
          <p>No products found.</p>
        )}

        {data.items.map((product) => {
          const price = product.properties.price[0]?.value;

          return (
            <ProductCard
              key={product.id}
              name={product.name}
              sku={product.properties.sku}
              description={product.properties.description}
              priceLabel={
                price !== undefined
                  ? `Price: ${price}`
                  : "Price unavailable"
              }
              actionLabel="Add to Order"
            />
          );
        })}
      </main>
    </div>
  );
}
