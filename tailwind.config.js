/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Manrope Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        heading: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        // Angka tetap rapi (tabular) tanpa tampilan monospace ala terminal
        mono: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
      },
      // Skala spasi yang sebelumnya dipakai tapi belum terdefinisi (p-4.5, w-13, dst.)
      spacing: {
        '4.5': '1.125rem',
        '13': '3.25rem',
      },
      scale: {
        '98': '0.98',
      },
      colors: {
        // "forest" = warna utama ARUS: teal laut yang dalam
        forest: {
          50: '#F0FAFA',
          100: '#D6F2F1',
          200: '#ADE4E2',
          300: '#74CFCC',
          400: '#38B4B2',
          500: '#139995',
          600: '#0C7C7B',
          700: '#0A6266',
          800: '#0B4D52',
          900: '#0A3B40',
          950: '#062A2F',
        },
        // "ivory" = netral dingin (latar, garis, permukaan)
        ivory: {
          50: '#FFFFFF',
          100: '#F8FAFB',
          200: '#F0F4F6',
          300: '#E4EBEF',
          400: '#D2DCE2',
          500: '#B4C3CC',
        },
        coral: {
          50: '#FFF4F3',
          100: '#FFE4E1',
          200: '#FFC9C4',
          300: '#FFA59D',
          400: '#FF7D72',
          500: '#F85C50',
          600: '#E5402F',
          700: '#C22F20',
          800: '#9C271C',
          900: '#7A1F17',
          950: '#430F0A',
        },
        alert: {
          normal: '#0C7C7B',
          waspada: '#E5A93C',
          siaga: '#E87A3E',
          bahaya: '#E5402F',
        }
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgba(6, 42, 47, 0.06)',
        '2xs': '0 1px 1px 0 rgba(6, 42, 47, 0.05)',
        'glass': '0 1px 2px rgba(6, 42, 47, 0.04), 0 8px 24px -8px rgba(6, 42, 47, 0.10)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
        'glow-coral': '0 6px 20px -6px rgba(229, 64, 47, 0.55)',
        'glow-forest': '0 6px 20px -6px rgba(12, 124, 123, 0.5)',
        'card-lift': '0 1px 2px rgba(6, 42, 47, 0.05), 0 12px 32px -10px rgba(6, 42, 47, 0.16)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        floatPill: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.04)' },
        }
      },
      animation: {
        shimmer: 'shimmer 2s infinite linear',
        'float-pill': 'floatPill 4s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
