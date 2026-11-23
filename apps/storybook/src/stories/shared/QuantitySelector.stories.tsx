import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { QuantitySelector, type QuantitySelectorProps } from "@enterprise/ui";

const meta = {
  title: "Shared UI/QuantitySelector",
  component: QuantitySelector,
  tags: ["autodocs"],
  args: {
    quantity: 2,
    label: "Product quantity",
    decrementLabel: "Decrease product quantity",
    incrementLabel: "Increase product quantity",
  },
  parameters: {
    docs: {
      description: {
        component: "Controlled quantity display with native buttons. Applications own bounds, step sizes, pending requests and authoritative values. Pass button props for callbacks or native form submission; no Commerce or Next.js dependency is required. Theme tokens inherit from the B2B/B2C toolbar selection.",
      },
    },
  },
} satisfies Meta<typeof QuantitySelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Pending: Story = {
  args: { pending: true },
};

export const AtMinimum: Story = {
  args: { quantity: 1, decrementButtonProps: { disabled: true } },
};

export const AtMaximum: Story = {
  args: { quantity: 100, incrementButtonProps: { disabled: true } },
};

function ControlledQuantity({ step = 1, ...props }: QuantitySelectorProps & { step?: number }) {
  const [quantity, setQuantity] = useState(props.quantity);
  return (
    <QuantitySelector
      {...props}
      quantity={quantity}
      decrementButtonProps={{ disabled: quantity <= step, onClick: () => setQuantity(quantity - step) }}
      incrementButtonProps={{ onClick: () => setQuantity(quantity + step) }}
    />
  );
}

export const Interactive: Story = {
  render: (args) => <ControlledQuantity {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const decrement = canvas.getByRole("button", { name: "Decrease product quantity" });
    const increment = canvas.getByRole("button", { name: "Increase product quantity" });
    const value = canvas.getByRole("status", { name: "Product quantity" });
    await userEvent.click(increment);
    await expect(value).toHaveTextContent("3");
    await userEvent.click(decrement);
    await userEvent.click(decrement);
    await expect(value).toHaveTextContent("1");
    await expect(decrement).toBeDisabled();
    await increment.focus();
    await userEvent.keyboard("{Enter}");
    await expect(value).toHaveTextContent("2");
  },
};

export const PackQuantities: Story = {
  args: { quantity: 12, label: "Order quantity", decrementLabel: "Remove one pack of six", incrementLabel: "Add one pack of six" },
  render: (args) => <ControlledQuantity {...args} step={6} />,
  parameters: { docs: { description: { story: "The application supplies pack-size behavior through callbacks. The shared component contains no B2B-specific rules." } } },
};

function QuantityForm(props: QuantitySelectorProps) {
  const [submitted, setSubmitted] = useState("");
  return (
    <form action={(data) => setSubmitted(String(data.get("intent")))}>
      <input type="hidden" name="quantity" value={props.quantity} />
      <QuantitySelector
        {...props}
        decrementButtonProps={{ type: "submit", name: "intent", value: "decrease" }}
        incrementButtonProps={{ type: "submit", name: "intent", value: "increase" }}
      />
      <p role="status">{submitted ? `Submitted intent: ${submitted}` : "Choose a quantity action."}</p>
    </form>
  );
}

export const FormSubmission: Story = {
  render: (args) => <QuantityForm {...args} />,
  parameters: { docs: { description: { story: "Native submit button names and values let an application integrate Server Actions without putting framework code in the design system." } } },
};

export const ThemeComparison: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
      <div className="theme-b2b">
        <p>B2B theme</p>
        <QuantitySelector {...args} label="B2B quantity" />
      </div>
      <div className="theme-b2c">
        <p>B2C theme</p>
        <QuantitySelector {...args} label="B2C quantity" />
      </div>
    </div>
  ),
};
