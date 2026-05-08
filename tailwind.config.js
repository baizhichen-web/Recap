/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#F5EBE0',
          200: '#EDE0D0',
          300: '#E3D5CA',
          400: '#D5BDAF',
          500: '#C4A98A',
          600: '#A68B6A',
          700: '#8B7355',
          800: '#6B5344',
          900: '#4A3728',
        },
        warm: {
          brown: '#8B7355',
          tan: '#D5BDAF',
          beige: '#F5EBE0',
        }
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        body: ['Noto Sans SC', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px rgba(139, 115, 85, 0.1)',
        'card-hover': '0 8px 30px rgba(139, 115, 85, 0.15)',
        'soft': '0 2px 15px rgba(139, 115, 85, 0.08)',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      animation: {
        'flip': 'flip 0.6s ease-in-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        flip: {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(180deg)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
};
