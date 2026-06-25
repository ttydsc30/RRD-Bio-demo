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
        teal: "#0e7490",
        moss: "#5f7a61",
        sand: "#e2d5c4"
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Georgia", "Cambria", "serif"]
      },
      boxShadow: {
        panel: "0 12px 30px rgba(17, 33, 45, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
