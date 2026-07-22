/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  // No custom colour tokens: screens use the same Tailwind arbitrary-value
  // classes as the web app (bg-[#1a1d26], text-[#9ca3af], etc.) so the two
  // codebases stay visually identical without a second palette to keep in
  // sync. See src/theme.ts for the same values as plain hex, for the handful
  // of places (SVG, icon `color` props) that need a literal string.
  theme: {
    extend: {},
  },
  plugins: [],
};
