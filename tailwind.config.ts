import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0b1626",
          light: "#13233d",
        },
        gold: {
          DEFAULT: "#f5a300",
          dark: "#d98e00",
        },
      },
      fontFamily: {
        sans: [
          "'Segoe UI'",
          "Roboto",
          "'Helvetica Neue'",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 3px rgba(11, 22, 38, 0.06), 0 8px 24px rgba(11, 22, 38, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
