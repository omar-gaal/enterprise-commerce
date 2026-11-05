
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { addProductToCart, createCart } from "./client";

const CART_COOKIE_NAME = "forma_cart_id";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function addToCartAction(
  formData: FormData
): Promise<void> {
  const productReference = formData.get("productReference");

  if (
    typeof productReference !== "string" ||
    !UUID_REGEX.test(productReference)
  ) {
    throw new Error("Invalid product reference");
  }

  const cookieStore = await cookies();

  const existingCartId =
    cookieStore.get(CART_COOKIE_NAME)?.value;

  const validCartId =
    existingCartId && UUID_REGEX.test(existingCartId)
      ? existingCartId
      : undefined;

  // Create a cart only when needed.
  const cartId = validCartId ?? (await createCart()).id;

  // Add the selected product to Umbraco Commerce.
  await addProductToCart(cartId, productReference);

  // Persist the cart ID after a successful addition.
  if (!validCartId) {
    cookieStore.set(CART_COOKIE_NAME, cartId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  redirect("/cart");
}
