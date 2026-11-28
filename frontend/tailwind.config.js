/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#F97316', // vivid orange
          hover: '#EA580C',
          deep: '#C2410C',
          soft: '#FFEDD5',
          tint: '#FFF7ED',
        },
        'border-orange': '#FED7AA',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#1F2937',
          light: '#374151',
          dark: '#111827',
        },
        muted: {
          DEFAULT: '#6B7280',
          light: '#9CA3AF',
          dark: '#4B5563',
        },
        // Authentic Asiri Health Brand Colors
        asiri: {
          navy: '#002b4c',
          navyDark: '#071E3D',
          teal: '#3fbcb9',
          tealHover: '#47ccc8',
          purple: '#8393ca',
          purpleHover: '#7282b8',
          pink: '#ea4b66',
        }
      },
      fontFamily: {
        niramit: ['"Niramit"', 'sans-serif'],
        heading: ['"Niramit"', '"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['"Niramit"', '"Inter"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        'asiri': '0 4px 20px -2px rgba(0, 0, 0, 0.1), 0 2px 6px -1px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
