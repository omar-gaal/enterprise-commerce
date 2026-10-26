import { getProducts } from "../../lib/umbraco/client";
import styles from "./page.module.css";
import {Suspense} from "react";
import { ProductCard } from "../../components/products/ProductCard";
import {Button} from "@enterprise/ui";
import { getUmbracoMediaUrl } from "../lib/umbraco/media";

async function ProductPreview() {
  const data = await getProducts()


  const cmsUrl = process.env.UMBRACO_API_URL;

  if(!cmsUrl){
    throw new Error("CMS URL is not configured");
  }

  return (
    <section>
      <h1>Our Products</h1>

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
            price={product.properties.price}
            imageUrl={imageUrl}
          />
        );
      })}
    </section>
  )
}


export default async function Home() {


  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <Suspense fallback={<p>Loading products...</p>}>
         <ProductPreview />
         <Button>Click Me</Button>
        </Suspense>
      </main>
    </div>
  );
}
