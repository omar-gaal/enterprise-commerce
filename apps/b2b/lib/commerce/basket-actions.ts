"use server";

import { revalidatePath } from "next/cache";
import {
  addBasketItem,
  basketIsConfigured,
  createBasket,
  getBasket,
  saveBasketId,
  updateBasketItem,
  uuid,
} from "./basket";

export async function addToBasket(_message: string, formData: FormData) {
  const product = formData.get("product");
  if (typeof product !== "string" || !uuid.test(product)) return "Invalid product.";
  if (!basketIsConfigured) return "Online ordering is currently unavailable.";

  try {
    const basket = await getBasket();
    const id = basket?.id ?? await createBasket();
    // Keep the basket available if Commerce processes the addition but the response is lost.
    if (!basket) await saveBasketId(id);
    await addBasketItem(id, product);
  } catch {
    revalidatePath("/", "layout");
    return "We couldn’t confirm the addition. Check your basket before trying again.";
  }

  revalidatePath("/", "layout");
  return "Added to basket.";
}

export async function changeBasketItem(_message: string, formData: FormData) {
  const lineId = formData.get("lineId");
  const intent = formData.get("intent");
  if (typeof lineId !== "string" || !uuid.test(lineId) ||
    (intent !== "increase" && intent !== "decrease" && intent !== "remove")) {
    return "Invalid basket update.";
  }

  try {
    const basket = await getBasket();
    const line = basket?.orderLines.find((item) => item.id === lineId);
    if (!basket || !line) return "This item is no longer in your basket.";
    if (intent !== "remove" && formData.get("quantity") !== String(line.quantity)) {
      revalidatePath("/", "layout");
      return "Your basket changed. Review the quantity and try again.";
    }

    const quantity = line.quantity + (intent === "increase" ? 1 : -1);
    if (intent !== "remove" && (!Number.isSafeInteger(quantity) || quantity < 1)) {
      return "Use Remove to delete this item.";
    }
    await updateBasketItem(basket.id, line.id, intent === "remove" ? null : quantity);
  } catch {
    revalidatePath("/", "layout");
    return "We couldn’t confirm the update. Check your basket before trying again.";
  }

  revalidatePath("/", "layout");
  return intent === "remove" ? "Item removed." : "Quantity updated.";
}
