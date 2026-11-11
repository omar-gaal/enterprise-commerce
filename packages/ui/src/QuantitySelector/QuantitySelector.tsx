import { Button, type ButtonProps } from "../Button/Button";
import "./QuantitySelector.css";

type QuantityButtonProps = Omit<ButtonProps, "children" | "aria-label">;

export type QuantitySelectorProps = {
  /** Authoritative displayed value; the selector does not maintain its own quantity. */
  quantity: number;
  label: string;
  decrementLabel: string;
  incrementLabel: string;
  disabled?: boolean;
  pending?: boolean;
  className?: string;
  /** Native button props support both form submission and callback interactions. */
  decrementButtonProps?: QuantityButtonProps;
  incrementButtonProps?: QuantityButtonProps;
};

export function QuantitySelector({
  quantity,
  label,
  decrementLabel,
  incrementLabel,
  disabled = false,
  pending = false,
  className,
  decrementButtonProps = {},
  incrementButtonProps = {},
}: QuantitySelectorProps) {
  return (
    <div
      role="group"
      aria-label={label}
      aria-busy={pending}
      className={`ui-quantity-selector ${className ?? ""}`}
    >
      <Button
        {...decrementButtonProps}
        className={`ui-quantity-selector__button ${decrementButtonProps.className ?? ""}`}
        aria-label={decrementLabel}
        disabled={disabled || pending || decrementButtonProps.disabled}
      >
        −
      </Button>
      <output className="ui-quantity-selector__value" aria-label={label}>
        {quantity}
      </output>
      <Button
        {...incrementButtonProps}
        className={`ui-quantity-selector__button ${incrementButtonProps.className ?? ""}`}
        aria-label={incrementLabel}
        disabled={disabled || pending || incrementButtonProps.disabled}
      >
        +
      </Button>
    </div>
  );
}
