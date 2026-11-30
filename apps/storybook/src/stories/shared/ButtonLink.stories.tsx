import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, ButtonLink } from "@enterprise/ui";

const meta = {
  title: "Shared UI/ButtonLink",
  component: ButtonLink,
} satisfies Meta<typeof ButtonLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Browse products",
    href: "#button-link-destination",
  },
  render: (args) => (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <ButtonLink {...args} />
        <Button>Add to Cart</Button>
      </div>
      <p id="button-link-destination" tabIndex={-1}>
        Products
      </p>
    </>
  ),
};
