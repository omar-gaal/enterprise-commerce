
import type { SVGProps } from "react";

export type ShoppingBagIconProps = SVGProps<SVGSVGElement>;

export function ShoppingBagIcon({
  width = 24,
  height = 24,
  ...props
}: ShoppingBagIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M6 7h12l1 14H5L6 7Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
  );
}
