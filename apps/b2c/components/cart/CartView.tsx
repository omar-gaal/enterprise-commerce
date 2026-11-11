import Image from "next/image";
import Link from "next/link";
import { ShoppingBagIcon } from "@enterprise/ui";
import type { CartModel } from "../../lib/commerce/cart-model";
import { CartControls } from "./CartControls";
import styles from "./Cart.module.css";

export function EmptyCart() {
  return (
    <div className={styles.empty}>
      <ShoppingBagIcon />
      <h2>Your cart is waiting</h2>
      <p>Discover everyday essentials for a thoughtfully made home.</p>
      <Link href="/products" className={styles.shopLink}>Explore products →</Link>
    </div>
  );
}
export function CartView({ cart }: { cart: CartModel }) {
  if (cart.items.length === 0) return <EmptyCart />;
  return (
    <div className={styles.layout}>
      <section aria-label="Cart items">
        <p className={styles.itemCount}>{cart.quantity} {cart.quantity === 1 ? "item" : "items"} in your cart</p>
        <ul className={styles.items}>
          {cart.items.map((item) => (
            <li key={item.id} className={styles.item}>
              <div className={styles.media}>
                {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} width={144} height={144} sizes="(max-width: 600px) 88px, 144px" /> : <span>Image unavailable</span>}
              </div>
              <div className={styles.details}>
                <h2>{item.name}</h2>
                <p className={styles.muted}>SKU: {item.sku}</p>
                <p>{item.unitPriceLabel} <span className={styles.muted}>each</span></p>
                <CartControls lineId={item.id} name={item.name} quantity={item.quantity} />
              </div>
              <div className={styles.lineTotal}><span className={styles.muted}>Line total</span><strong>{item.totalPriceLabel}</strong></div>
            </li>
          ))}
        </ul>
      </section>
      <aside className={styles.summary} aria-labelledby="summary-title">
        <h2 id="summary-title">Order summary</h2>
        <dl><div><dt>Subtotal</dt><dd>{cart.subtotalLabel}</dd></div></dl>
        <p className={styles.muted}>Prices include tax. Shipping is not included in this subtotal.</p>
        <Link href="/products" className={styles.shopLink}>Continue shopping →</Link>
      </aside>
    </div>
  );
}
