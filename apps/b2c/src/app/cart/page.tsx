import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { getCart } from "../../../lib/commerce/client";
import { CART_COOKIE_NAME } from "../../../lib/commerce/cart-config";
import { UUID_REGEX } from "../../../lib/commerce/cart-schema";
import { mapCart } from "../../../lib/commerce/cart-model";
import { getProductImages } from "../../../lib/umbraco/client";
import { CartView, EmptyCart } from "../../../components/cart/CartView";
import styles from "../../../components/cart/Cart.module.css";

export const metadata = { title: "Your shopping cart | Forma Goods" };

async function CartContent() {
  const cartId = (await cookies()).get(CART_COOKIE_NAME)?.value;
  if (!cartId || !UUID_REGEX.test(cartId)) return <EmptyCart />;
  const cart = await getCart(cartId);
  if (!cart || cart.isFinalized) return <EmptyCart />;
  // Image availability must not prevent customers from managing their Commerce cart.
  const images = cart.orderLines.length
    ? await getProductImages().catch(() => new Map<string, string>())
    : new Map<string, string>();
  return <CartView cart={mapCart(cart, images)} />;
}

export default function CartPage() {
  return (
    <main className={styles.page}>
      <Link href="/products" className={styles.backLink}>
        ← Continue shopping
      </Link>
      <h1>Your shopping cart</h1>
      <Suspense
        fallback={
          <p className={styles.loading} role="status">
            Loading your cart…
          </p>
        }
      >
        <CartContent />
      </Suspense>
    </main>
  );
}
