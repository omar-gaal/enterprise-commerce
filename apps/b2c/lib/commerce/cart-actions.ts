"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getCart, removeCartLine, updateCartLine } from "./client";
import { CART_COOKIE_NAME } from "./cart-config";
import { UUID_REGEX } from "./cart-schema";

export type CartActionState = { message: string; error: boolean };

export async function mutateCartAction(
  _state: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const lineId = formData.get("lineId");
  const intent = formData.get("intent");
  const quantityText = formData.get("quantity");
  if (
    typeof lineId !== "string" ||
    !UUID_REGEX.test(lineId) ||
    !["increase", "decrease", "remove"].includes(String(intent))
  ) {
    return {
      message: "Invalid cart request. Please reload and try again.",
      error: true,
    };
  }
  const cartId = (await cookies()).get(CART_COOKIE_NAME)?.value;
  if (!cartId || !UUID_REGEX.test(cartId))
    return {
      message: "Your cart has expired. Please reload the page.",
      error: true,
    };
  try {
    const cart = await getCart(cartId);
    if (!cart || cart.isFinalized)
      return {
        message: "This cart is no longer available. Please reload the page.",
        error: true,
      };
    const line = cart.orderLines.find((item) => item.id === lineId);
    if (!line)
      return {
        message: "This item has already been removed. Please reload the page.",
        error: true,
      };
    if (intent === "remove") {
      await removeCartLine(cartId, line.id);
    } else {
      // Reject stale submissions instead of overwriting a newer quantity from another tab.
      if (
        typeof quantityText !== "string" ||
        !/^\d+$/.test(quantityText) ||
        Number(quantityText) !== line.quantity
      ) {
        revalidatePath("/", "layout");
        return {
          message:
            "Your cart changed. Review the updated quantity and try again.",
          error: true,
        };
      }
      const quantity = line.quantity + (intent === "increase" ? 1 : -1);
      if (!Number.isSafeInteger(quantity) || quantity < 1)
        return { message: "Use Remove to delete this item.", error: true };
      await updateCartLine(cartId, line.id, quantity);
    }
  } catch {
    // The request may have reached Commerce even if its response was lost.
    revalidatePath("/", "layout");
    return {
      message:
        "We couldn’t confirm the update. Check your cart before trying again.",
      error: true,
    };
  }
  revalidatePath("/", "layout");
  return {
    message:
      intent === "remove"
        ? "Item removed from your cart."
        : "Cart quantity updated.",
    error: false,
  };
}
