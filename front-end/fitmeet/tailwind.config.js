/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#00B37E",
        "primary-dark": "#00895F",
        danger: "#E83F5B",
        warning: "#F4C03F",
        "gray-50": "#F5F5F5",
        "gray-100": "#E5E5E5",
        "gray-300": "#CCCCCC",
        "gray-500": "#666666",
        "gray-700": "#333333",
        "gray-900": "#1A1A1A",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
}; 