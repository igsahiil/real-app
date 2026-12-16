import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        brand: {
          navy: '#0B192C',
          slate: '#1E293B',
          forest: '#1A7A3A',
          emerald: '#059669',
          gold: '#D4AF37',
          earth: '#8B5A2B',
        },
        indigo: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#059669',
          600: '#1A7A3A',
          700: '#166534',
          800: '#14532D',
          900: '#0B192C',
          950: '#061220',
        },
        gold: {
          50: '#FDFBF7',
          100: '#FAF2D6',
          200: '#F4E4A3',
          300: '#EED66F',
          400: '#E5C439',
          500: '#D4AF37', // Brand Luxury Gold from RD Enterprise Logo
          600: '#B8860B', // Rich Deep Gold
          700: '#946B08',
          800: '#75540B',
          900: '#523B0B',
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
