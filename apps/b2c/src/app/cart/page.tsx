
import { Suspense } from "react";
import { cookies } from "next/headers";
import { createCart } from "../../../lib/commerce/client";

const CART_COOKIE_NAME = "forma_cart_id";

async function createCartAction() {
  "use server";

  const cookieStore = await cookies();

  if (cookieStore.get(CART_COOKIE_NAME)?.value) {
    return;
  }

  const cart = await createCart();

  cookieStore.set(CART_COOKIE_NAME, cart.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

async function CartContent() {
  const cookieStore = await cookies();
  const cartId = cookieStore.get(CART_COOKIE_NAME)?.value;

  if (cartId) {
    return (
      <div>
        <p>Cart created successfully!</p>
        <p>Cart ID: {cartId}</p>
      </div>
    );
  }

  return (
    <div>
      <p>Your shopping cart is empty.</p>

      <form action={createCartAction}>
        <button type="submit">Create cart</button>
      </form>
    </div>
  );
}

export default function CartPage() {
  return (
    <main>
      <h1>Your Shopping Cart</h1>

      <Suspense fallback={<p>Loading your cart...</p>}>
        <CartContent />
      </Suspense>
    </main>
  );
}
