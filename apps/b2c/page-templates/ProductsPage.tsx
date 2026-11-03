
import type { UmbracoPage } from "../types/cms";
import { ProductListingBlock } from "../blocks/ProductListingBlock";
import styles from "./ProductsPage.module.css";

type ProductsPageProps = {
  page: UmbracoPage;
};

export function ProductsPage({ page }: ProductsPageProps) {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 className={styles.title}>{page.name}</h1>

        <ProductListingBlock heading="All products" />
      </main>
    </div>
  );
}
