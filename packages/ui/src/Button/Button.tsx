
import type { ComponentPropsWithoutRef } from "react";
import "./Button.css";


export type ButtonProps = ComponentPropsWithoutRef<"button">;

export function Button({
  type = "button",
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={`ui-button ${className ?? ""}`} {...props}>
      {children}
    </button>
  );
}
