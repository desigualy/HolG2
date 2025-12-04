import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./agents/**/*.{js,ts,jsx,tsx,mdx}",
    "./context/**/*.{js,ts,jsx,tsx}",
    "./hooks/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
    "./styles/**/*.{css,scss}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}" // in case any legacy files exist
  ],
  theme: {
    extend: {
      // You can layer in your emotional / resonance palette here later
      colors: {},
      fontFamily: {},
    }
  },
  plugins: [
    forms,
    typography
  ]
};

export default config;
