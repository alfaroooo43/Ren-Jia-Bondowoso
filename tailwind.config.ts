import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        maroon: "#7A1315",
        gold: "#D4AF37",
        cream: "#FAF7F2",
        card: "#FFFDF9",
        espresso: "#2B1E1A",
        muted: "#8C827A",
        active: "#1E7E34",
      },
      boxShadow: {
        soft: "0 8px 26px rgba(57, 34, 24, .08)",
      },
    },
  },
  plugins: [],
};

export default config;
