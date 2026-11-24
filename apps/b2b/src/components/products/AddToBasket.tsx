"use client";

import { Button } from "@enterprise/ui";
import { useActionState } from "react";
import { addToBasket } from "../../../lib/commerce/basket-actions";
import styles from "./ProductCard.module.css";

export function AddToBasket({
  productReference,
  name,
  disabled,
}: {
  productReference: string;
  name: string;
  disabled: boolean;
}) {
  const [message, action, pending] = useActionState(addToBasket, "");

  return (
    <form action={action} className={styles.order} aria-busy={pending}>
      <input type="hidden" name="product" value={productReference} />
      <Button type="submit" disabled={disabled || pending} aria-label={`Add ${name} to basket`}>
        {pending ? "Adding…" : "Add to basket"}
      </Button>
      <p role="status">{message}</p>
    </form>
  );
}
