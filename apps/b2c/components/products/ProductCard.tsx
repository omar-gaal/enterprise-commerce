import { ProductPrice } from "../../types/product";
import Image from "next/image";

type ProductCardProps = {
  name: string;
  sku: string;
  description: string;
  price: ProductPrice[];
  imageUrl?: string;
};

export function ProductCard({
  name,
  sku,
  description,
  price,
  imageUrl,
}: ProductCardProps) {
  return (
    <article>
      <h2>{name}</h2>
      <p>{description}</p>
      {imageUrl && (
        <Image src={imageUrl} alt={name} width={320} height={320}  />
      )}{" "}
      <small>SKU: {sku}</small>
      <small>Price: ${price[0].value ?? "Not available"} </small>
    </article>
  );
}
