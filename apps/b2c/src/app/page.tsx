import { Suspense } from "react";
import { getProducts } from "../../lib/umbraco/client";
import { getUmbracoMediaUrl } from "../lib/umbraco/media";
import { ProductCard } from "../../components/products/ProductCard";
import styles from "./page.module.css";

async function ProductPreview() {
  const data = await getProducts();

  const cmsUrl = process.env.UMBRACO_API_URL;

  if (!cmsUrl) {
    throw new Error("CMS URL is not configured");
  }

  return (
    <section>
      <h1>Our Products</h1>

      <div className={styles.productGrid}>
        {data.items.map((product) => {
          const imagePath =
            product.properties.productImage?.[0]?.url;

          const imageUrl = imagePath
            ? getUmbracoMediaUrl(imagePath, cmsUrl)
            : undefined;

          return (
            <ProductCard
              key={product.id}
              name={product.name}
              sku={product.properties.sku}
              description={product.properties.description}
              priceLabel="Price coming soon"
              imageUrl={imageUrl}
            />
          );
        })}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <Suspense fallback={<p>Loading products...</p>}>
          <ProductPreview />
        </Suspense>
      </main>
    </div>
  );
}