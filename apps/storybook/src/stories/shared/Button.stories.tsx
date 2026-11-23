
import "./ButtonThemes.css";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@enterprise/ui";
import "../../styles/themes.css";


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

export const Text: Story = {
  args: {
    children: "Remove item",
    variant: "text",
  },
};

export const TextDisabled: Story = {
  args: {
    children: "Remove item",
    variant: "text",
    disabled: true,
  },
};


export const CustomColors: Story = {
  args: {
    children: "Click me",
  },
  render: (args) => (
    <div
      className="theme-orange"
    >
      <Button {...args} />
    </div>
  ),
};


export const ThemeComparison: Story = {
  args: {
    children: "Add to cart",
  },

  render: (args) => (
     <div style={{ display: "flex", gap: "2rem" }}>
      <div className="theme-b2b">
        <p>B2B Theme</p>
        <Button {...args} />
      </div>
      <div className="theme-b2c">
        <p>B2C Theme</p>
        <Button {...args} />
      </div>
    </div>
  ),
}
