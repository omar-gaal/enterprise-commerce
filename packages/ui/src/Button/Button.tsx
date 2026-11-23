
import type { ComponentPropsWithoutRef } from "react";
import "./Button.css";


export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "text";
};

export function Button({
  type = "button",
  variant = "primary",
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`ui-button${variant === "text" ? " ui-button--text" : ""} ${className ?? ""}`}
      {...props}
    >
      {children}
    </button>
  );
}
