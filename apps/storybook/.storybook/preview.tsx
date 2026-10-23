import type { Preview } from "@storybook/react-vite";
import "../src/styles/themes.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
  },

  globalTypes: {
    theme: {
      description: "Theme for shared UI components",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "b2b", title: "B2B" },
          { value: "b2c", title: "B2C" },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: {
    theme: "b2b",
  },

  decorators: [
    (Story, context) => (
      <div
        className={context.globals.theme === "b2c" ? "theme-b2c" : "theme-b2b"}
      >
        <Story />
      </div>
    ),
  ],
};

export default preview;
