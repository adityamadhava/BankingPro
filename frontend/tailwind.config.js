/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ocean: {
          dark: "#0B1F1F",
          secondary: "#0F2F2F",
          primary: "#1F6F78",
          accent: "#2A9D8F",
          aqua: "#A8DADC",
          mint: "#DEF2F1",
          sand: "#D4A373",
          sandLight: "#E6C79C"
        }
      },
      boxShadow: {
        soft: "0 12px 36px rgba(8, 24, 24, 0.32)",
        glow: "0 0 0 1px rgba(42,157,143,0.25), 0 16px 38px rgba(0,0,0,0.25)"
      },
      borderRadius: {
        xl2: "1.25rem"
      },
      backgroundImage: {
        ocean: "linear-gradient(135deg, #0B1F1F, #0F2F2F, #1F6F78)",
        dusk: "linear-gradient(135deg, #0F2F2F, #1F6F78, #D4A373)"
      }
    }
  },
  plugins: [],
};

