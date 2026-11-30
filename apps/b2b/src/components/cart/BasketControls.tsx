"use client";

import { Button, QuantitySelector } from "@enterprise/ui";
import { useActionState } from "react";
import { changeBasketItem } from "../../../lib/commerce/basket-actions";
import styles from "./BasketControls.module.css";

export function BasketControls({
  lineId,
  name,
  quantity,
}: {
  lineId: string;
  name: string;
  quantity: number;
}) {
  const [message, action, pending] = useActionState(changeBasketItem, "");

  return (
    <form action={action} className={styles.controls} aria-busy={pending}>
      <input type="hidden" name="lineId" value={lineId} />
      <input type="hidden" name="quantity" value={quantity} />
      <div className={styles.buttons}>
        <QuantitySelector
          quantity={quantity}
          label={`Quantity of ${name}`}
          decrementLabel={`Decrease quantity of ${name}`}
          incrementLabel={`Increase quantity of ${name}`}
          pending={pending}
          decrementButtonProps={{
            type: "submit",
            name: "intent",
            value: "decrease",
            disabled: quantity <= 1,
          }}
          incrementButtonProps={{ type: "submit", name: "intent", value: "increase" }}
        />
        <Button
          type="submit"
          name="intent"
          value="remove"
          variant="text"
          disabled={pending}
          aria-label={`Remove ${name}`}
        >
          Remove
        </Button>
      </div>
      <p role="status">{pending ? "Updating basket…" : message}</p>
    </form>
  );
}
