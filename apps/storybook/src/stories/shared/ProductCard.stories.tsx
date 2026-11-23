
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProductCard, Button } from "@enterprise/ui";

const meta = {
  title: "Shared UI/ProductCard",
  component: ProductCard,
  tags: ["autodocs"],
} satisfies Meta<typeof ProductCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    name: "Forma Chair",
    description: "A modern chair designed for everyday comfort.",
    priceLabel: "1.299,00 kr.",
  },
};

export const WithComposition: Story = {
  args: {
    name: "Forma Chair",
    description: "A modern chair designed for everyday comfort.",
    priceLabel: "1.299,00 kr.",
   media: (
  <img
    src="https://placehold.co/320x320?text=Forma+Chair"
    alt="Placeholder for Forma Chair"
    width={320}
    height={320}
    style={{
      width: "100%",
      height: "auto",
      objectFit: "cover",
      borderRadius: "8px",
    }}
  />
),
    children: (
      <>
        <small>SKU: FC-001</small>
        <Button>Add to Cart</Button>
      </>
    ),
  },
};
