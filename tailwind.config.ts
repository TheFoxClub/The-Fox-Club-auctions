import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#02FFA7",
        secondary: "#878787",
        card_bg: "#033329",
        verified: "#14C7F5",
        card_secondary: "#CCC",
        input: "#060C0B",
      },
      backgroundImage: {
        bg: "url('/bg.png')",
        'bg-mobile': "url('/bg-mobile.png')",

      },
    },
  },
  plugins: [require("daisyui"), require("@tailwindcss/aspect-ratio")],
};
export default config;
