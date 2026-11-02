
import { getProducts } from "../lib/umbraco/client";
import { ProductGrid } from "../components/products/ProductGrid";

type ProductListingBlockProps = {
  heading: string;
};

export async function ProductListingBlock({
  heading,
}: ProductListingBlockProps) {
  const data = await getProducts();

  return (
    <section>
      <h2>{heading}</h2>

      <ProductGrid products={data.items} />
    </section>
  );
}
