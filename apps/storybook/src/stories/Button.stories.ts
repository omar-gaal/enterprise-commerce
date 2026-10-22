
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@enterprise/ui";

const meta = {
  title: "Shared UI/Button",
  component: Button,
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Click me",
  },
};

export const Disabled: Story = {
  args: {
    children: "Disabled button",
    disabled: true,
  },
};

export const Submit: Story = {
  args: {
    children: "Submit form",
    type: "submit",
  },
};