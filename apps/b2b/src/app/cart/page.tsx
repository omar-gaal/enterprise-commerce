import Link from "next/link";
import { Suspense } from "react";
import { basketIsConfigured, getBasket } from "../../../lib/commerce/basket";
import { BasketControls } from "../../components/cart/BasketControls";
import styles from "./page.module.css";

export const metadata = { title: "Basket | Forma Goods B2B" };

async function BasketContents() {
  const basket = await getBasket().catch(() => undefined);
  if (!basketIsConfigured) return <p>Online ordering is currently unavailable.</p>;
  if (basket === undefined) return <p>We couldn’t load your basket. Please try again.</p>;
  if (!basket?.orderLines.length) return <p>Your basket is empty.</p>;

  return (
    <>
      <ul className={styles.items}>
        {basket.orderLines.map((line) => (
          <li key={line.id} className={styles.item}>
            <div className={styles.details}>
              <h2>{line.name}</h2>
              <p>SKU: {line.sku}</p>
              <p>{line.unitPrice.value.formatted.withTax} per unit</p>
            </div>
            <BasketControls lineId={line.id} name={line.name} quantity={line.quantity} />
            <dl className={styles.lineTotal}>
              <dt>Line total</dt>
              <dd>{line.totalPrice.value.formatted.withTax}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <dl className={styles.summary}>
        <dt>Subtotal including tax</dt>
        <dd>{basket.subtotalPrice.value.formatted.withTax}</dd>
      </dl>
    </>
  );
}

export default function CartPage() {
  return (
    <main className={styles.page}>
      <h1>Your basket</h1>
      <Link href="/products" className={styles.backLink}>Continue shopping</Link>
      <Suspense fallback={<p role="status">Loading basket…</p>}>
        <BasketContents />
      </Suspense>
    </main>
  );
}
