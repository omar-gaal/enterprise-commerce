import { Suspense } from "react";
import { ProductListing } from "../../components/products/ProductListing";
import styles from "./page.module.css";

export const metadata = { title: "Product catalogue | Forma Goods B2B" };

export default function ProductsPage() {
  return (
    <main className={styles.page}>
      <h1>Product catalogue</h1>
      <Suspense fallback={<p role="status">Loading products…</p>}>
        <ProductListing />
      </Suspense>
    </main>
  );
}
