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
          DEFAULT: '#00A896', // Asiri Signature Teal / Green
          hover: '#008C7D',
          deep: '#006E62',
          soft: '#CCF2ED',
          tint: '#E6F7F5',
        },
        'border-teal': '#B2DFDB',
        border: {
          DEFAULT: '#E2E8F0',
        },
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
        success: {
          DEFAULT: '#16A34A',
          soft: '#DCFCE7',
        },
        warning: {
          DEFAULT: '#F59E0B',
          soft: '#FEF3C7',
        },
        danger: {
          DEFAULT: '#E11D48',
          soft: '#FFE4E6',
        },
        info: {
          DEFAULT: '#0EA5E9',
          soft: '#E0F2FE',
        },
        // Asiri hospital network specific exact colors
        asiri: {
          navy: '#002B4C',      // Asiri Deep Navy Header/Footer
          teal: '#00A896',      // Asiri Signature Teal
          cyan: '#62D2C3',      // Asiri Mint Cyan accent
          periwinkle: '#7E8CE0',// Lavender Periwinkle for Excellence Cards & Buttons
          pink: '#E11D48',      // Breast cancer pink accent
          darkNavy: '#001D33',  // Deepest Navy footer
          softBg: '#F8FAFC',
        }
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        'teal-soft': '0 10px 25px -5px rgba(0, 168, 150, 0.12), 0 8px 10px -6px rgba(0, 168, 150, 0.08)',
        'teal-glow': '0 0 20px rgba(0, 168, 150, 0.35)',
        'card': '0 4px 20px -2px rgba(0, 43, 76, 0.06), 0 2px 6px -1px rgba(0, 43, 76, 0.04)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
