
import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { ShoppingBagIcon } from "@enterprise/ui";
import { getCartQuantity } from "../../lib/commerce/client";
import { CART_COOKIE_NAME } from "../../lib/commerce/cart-config";
import styles from "./StoreHeader.module.css";

// Checks if a string matches the UUID format 
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type CartLinkProps = {
  itemCount?: number | null;
};

function CartLink({ itemCount }: CartLinkProps) {
  const hasItems = itemCount != null && itemCount > 0;

  return (
    <Link
      href="/cart"
      className={styles.cartLink}
      aria-label={
        hasItems
          ? `Shopping cart, ${itemCount} items`
          : "Shopping cart"
      }
    >
      <ShoppingBagIcon />

      {hasItems && (
        <span className={styles.cartBadge}>
          {itemCount}
        </span>
      )}
    </Link>
  );
}

async function CartIndicator() {
  const cookieStore = await cookies();
  const cartId = cookieStore.get(CART_COOKIE_NAME)?.value;

  if (!cartId || !UUID_REGEX.test(cartId)) {
    return <CartLink />;
  }

  // A Commerce outage must not take down navigation or the cart error boundary.
  const itemCount = await getCartQuantity(cartId).catch(() => null);

  return <CartLink itemCount={itemCount} />;
}

export function StoreHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.brand}>
          Forma Goods
        </Link>

        <nav aria-label="Primary navigation" className={styles.nav}>
          <Link href="/#colours" className={styles.navLink}>Colours</Link>
          <Link href="/#project-guide" className={styles.navLink}>Project guide</Link>
          <Link href="/products" className={styles.navLink}>
            Products
          </Link>

          <Suspense fallback={<CartLink />}>
            <CartIndicator />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
