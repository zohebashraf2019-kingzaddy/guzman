import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#100E0A",
        char: "#211E19",
        gold: "#FFCB38",
        ivory: "#FFFAEF",
        bronze: "#805311",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', '"Arial Rounded MT Bold"', "system-ui", "sans-serif"],
        sans: ['"DM Sans Variable"', "system-ui", "-apple-system", '"Segoe UI"', "Roboto", "sans-serif"],
      },
      maxWidth: { site: "1240px" },
    },
  },
  plugins: [],
} satisfies Config;
