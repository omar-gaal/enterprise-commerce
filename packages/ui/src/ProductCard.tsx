
import type { ReactNode } from "react";
import "./ProductCard.css";

export type ProductCardProps = {
  name: string;
  description: string;
  priceLabel: string;
  media?: ReactNode;
  children?: ReactNode;
};

export function ProductCard({
  name,
  description,
  priceLabel,
  media,
  children,
}: ProductCardProps) {
  return (
    <article className="ui-product-card">
      {media}

      <h2 className="ui-product-card__title">
        {name}
      </h2>

      <p className="ui-product-card__description">
        {description}
      </p>

      <p className="ui-product-card__price">
        {priceLabel}
      </p>

      {children}
    </article>
  );
}
