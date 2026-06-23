/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1A73E8',
          light:   '#4A90E2',
          dark:    '#1557B0',
          50:      '#EBF3FE',
        },
        accent: '#FFC107',
        dark:   '#0D1B2A',
        vibe: {
          primary:   '#1A73E8',
          secondary: '#4A90E2',
          accent:    '#FFC107',
          dark:      '#0D1B2A',
          light:     '#F8FAFF',
        },
      },
      borderRadius: {
        vibe:  '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        card: '0 4px 24px rgba(26,115,232,0.10)',
        blue: '0 4px 20px rgba(26,115,232,0.30)',
      },
    },
  },
  plugins: [],
};
