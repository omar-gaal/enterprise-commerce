"use client";

import { useActionState } from "react";
import { Button, QuantitySelector } from "@enterprise/ui";
import { mutateCartAction } from "../../lib/commerce/cart-actions";
import styles from "./Cart.module.css";

type Props = { lineId: string; name: string; quantity: number };
export function CartControls({ lineId, name, quantity }: Props) {
  const [state, action, pending] = useActionState(mutateCartAction, { message: "", error: false });
  return (
    <form action={action} aria-label={`Update ${name}`} aria-busy={pending} className={styles.controls}>
      <input type="hidden" name="lineId" value={lineId} />
      <input type="hidden" name="quantity" value={quantity} />
      <fieldset disabled={pending} className={styles.controlGroup}>
        <legend className={styles.srOnly}>Quantity for {name}</legend>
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
          incrementButtonProps={{
            type: "submit",
            name: "intent",
            value: "increase",
          }}
        />
        <Button type="submit" name="intent" value="remove" variant="text" aria-label={`Remove ${name}`}>Remove</Button>
      </fieldset>
      <p className={state.error ? styles.errorText : styles.status} role="status">{pending ? "Updating your cart…" : state.message}</p>
    </form>
  );
}
