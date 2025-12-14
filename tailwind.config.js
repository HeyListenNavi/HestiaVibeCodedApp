/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#0D486C",
        secondary: "#116192",
        background: "#FFFFFF",
        surface: "#FFFFFF",
        slate: {
          50: "#F8FAFC",
          200: "#E2E8F0",
          500: "#64748B",
          800: "#1E293B",
        }
      },
    },
  },
  plugins: [],
}

