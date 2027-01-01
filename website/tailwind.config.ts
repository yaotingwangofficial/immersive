import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14242B",
        muted: "#64747A",
        accent: "#247C78",
        canvas: "#F7F8F6"
      }
    }
  },
  plugins: []
};

export default config;
