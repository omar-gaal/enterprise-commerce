import { ShoppingBagIcon } from "@enterprise/ui";
import Link from "next/link";
import { Suspense } from "react";
import { getBasket } from "../../../lib/commerce/basket";
import styles from "./StoreHeader.module.css";

function BasketLink({ count }: { count?: number }) {
  const label = count === undefined ? "Basket" : `Basket, ${count} ${count === 1 ? "item" : "items"}`;

  return (
    <Link href="/cart" className={styles.basket} aria-label={label}>
      <span aria-hidden="true"><ShoppingBagIcon /></span>
      Basket
      {count !== undefined && (
        <span className={styles.count} aria-hidden="true">{count}</span>
      )}
    </Link>
  );
}

async function BasketIndicator() {
  const count = await getBasket()
    .then((basket) => basket?.totalQuantity ?? 0)
    .catch(() => undefined);
  return <BasketLink count={count} />;
}

export function StoreHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>Forma Goods B2B</Link>
        <nav className={styles.nav} aria-label="Primary navigation">
          <Link href="/products">Products</Link>
          <Suspense fallback={<BasketLink />}>
            <BasketIndicator />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
