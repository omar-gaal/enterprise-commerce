import Link from "next/link";
import { Suspense } from "react";
import styles from "./page.module.css";
import { ProductListing } from "../components/products/ProductListing";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.intro}>
          <h1>Order products</h1>
          <Link href="/products" className={styles.catalogueLink}>
            Browse the catalogue
          </Link>
        </header>

        <Suspense fallback={<p role="status">Loading products…</p>}>
          <ProductListing />
        </Suspense>
      </main>
    </div>
  );
}
