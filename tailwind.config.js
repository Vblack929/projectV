/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0A0A0A",
        card: "#121212",
        text: "#F4F4F5",
        muted: "#A1A1AA",
        accent: "#8B5CF6",
        "accent-muted": "#6D28D9",
      },
    },
  },
  plugins: [],
};
