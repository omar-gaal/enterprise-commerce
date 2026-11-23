"use client";

import Link from "next/link";
import { Button } from "@enterprise/ui";
import styles from "../../../components/cart/Cart.module.css";

export default function CartError({ reset }: { reset: () => void }) {
  return (
    <main className={styles.page}>
      <div className={styles.empty} role="alert">
        <h1>We couldn’t load your cart</h1>
        <p>Your cart may still contain items. Please try again.</p>
        <Button onClick={reset}>Try again</Button>
        <Link href="/products" className={styles.backLink}>Continue shopping</Link>
      </div>
    </main>
  );
}
