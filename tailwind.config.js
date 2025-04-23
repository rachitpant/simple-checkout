/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app.vue",
    "./app/components/**/*.{vue,js,ts}",
    "./app/layouts/**/*.vue",
    "./app/pages/**/*.vue",
    "./app/plugins/**/*.{js,ts}",
    "./nuxt.config.{js,ts}",
  ],
  theme: {
    extend: {
      animation: {
        'fade-in': 'fadeIn 1s ease-in',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      colors: {
        primary: {
          DEFAULT: '#0F3A5D',
          light: '#1E5D8C',
          dark: '#092A44',
        },
        secondary: {
          DEFAULT: '#4CA2D5',
          light: '#6FBCEB',
          dark: '#3788B8',
        },
        accent: {
          DEFAULT: '#F7F2E9',
          light: '#FFF9F0',
          dark: '#E9E0D2',
        },
        success: {
          DEFAULT: '#34D399',
          light: '#6EE7B7',
          dark: '#10B981',
        },
        warning: {
          DEFAULT: '#FBBF24',
          light: '#FCD34D',
          dark: '#F59E0B',
        },
        danger: {
          DEFAULT: '#F87171',
          light: '#FCA5A5',
          dark: '#EF4444',
        },
      },
      boxShadow: {
        card: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
}
