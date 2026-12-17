import { getHomeBlocks } from "../../lib/umbraco/home";
import { HomeBlock } from "../components/home/HomeBlock";
import Link from "next/link";
import { Suspense } from "react";
import styles from "./page.module.css";
import { ProductListing } from "../components/products/ProductListing";

async function HomeContent() {
  const blocks = await getHomeBlocks();
  if (blocks.length) {
    return (
      <div className={styles.sections}>
        {blocks.map((block) => <HomeBlock key={block.id} block={block} />)}
      </div>
    );
  }
  return (
    <>
      <header className={styles.intro}>
        <h1>Order products</h1>
        <Link href="/products" className={styles.catalogueLink}>
          Browse the catalogue
        </Link>
      </header>
      <Suspense fallback={<p role="status">Loading products…</p>}>
        <ProductListing />
      </Suspense>
    </>
  );
}

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <Suspense fallback={<p role="status">Loading…</p>}>
          <HomeContent />
        </Suspense>
      </main>
    </div>
  );
}
