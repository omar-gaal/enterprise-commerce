import type { ComponentPropsWithoutRef, ComponentType } from "react";
import "./Button.css";

type AnchorProps = ComponentPropsWithoutRef<"a"> & { href: string };

export type ButtonLinkProps = AnchorProps & {
  as?: ComponentType<AnchorProps>;
};

export function ButtonLink({
  as: LinkComponent,
  className,
  target,
  rel = target === "_blank" ? "noopener noreferrer" : undefined,
  ...props
}: ButtonLinkProps) {
  const Link = LinkComponent ?? "a";

  return (
    <Link
      {...props}
      className={className ? `ui-button ${className}` : "ui-button"}
      target={target}
      rel={rel}
    />
  );
}
