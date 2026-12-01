/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#FAF7F2",
        surface: "#FFFFFF",
        muted: "#F1ECE5",
        border: "#E8E1D8",
        primary: {
          DEFAULT: "#CC4A0E",
          pressed: "#B0400C",
          soft: "#FFF1E6",
        },
        accent: "#F97316",
        ink: {
          DEFAULT: "#1F1B16",
          soft: "#6B6258",
        },
        success: "#15803D",
        warning: "#B45309",
        danger: "#B91C1C",
        cours: {
          DEFAULT: "#0F766E",
          soft: "#E6F4F2",
        },
        td: {
          DEFAULT: "#6D28D9",
          soft: "#F0EAFB",
        },
        tp: {
          DEFAULT: "#C2410C",
          soft: "#FFF1E6",
        },
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
    },
  },
  plugins: [],
};
