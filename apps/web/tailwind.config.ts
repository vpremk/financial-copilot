import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ebf9ff',
          100: '#d7f3ff',
          200: '#baf0ff',
          300: '#86e4ff',
          400: '#4ed0ff',
          500: '#1fb0ff',
          600: '#0e8fe8',
          700: '#1370bd',
          800: '#165f9c',
          900: '#174d7d',
        },
      },
    },
  },
  plugins: [],
};

export default config;
