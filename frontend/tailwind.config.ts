import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#11212d",
        mist: "#4b6475",
        shell: "#f3efe7",
        teal: {
          DEFAULT: "#0e7490",
          50: "#ecfeff",
          100: "#cffafe",
          200: "#a5f3fc",
          300: "#67e8f9",
          500: "#06b6d4",
          600: "#0891b2",
          700: "#0e7490",
          800: "#155e75",
          900: "#164e63",
          950: "#083344"
        },
        moss: "#5f7a61",
        sand: "#e2d5c4"
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Arial", "Helvetica", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        panel: "0 12px 30px rgba(17, 33, 45, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
