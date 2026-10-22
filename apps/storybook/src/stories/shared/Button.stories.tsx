
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@enterprise/ui";
import type { CSSProperties } from "react";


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


export const CustomColors: Story = {
  args: {
    children: "Click me",
  },
  render: (args) => (
    <div
      style={
        {
          "--ui-button-bg": "#c2410c",
          "--ui-button-text": "#ffffff",
        } as CSSProperties
      }
    >
      <Button {...args} />
    </div>
  ),
};