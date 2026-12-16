/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#E8580A',
          'orange-light': '#FF7A35',
          'orange-dark': '#C44A08',
          cream: '#FFF8F0',
          brown: '#3D1F0D',
          'brown-light': '#6B3A2A',
          gold: '#F59E0B',
          'gold-light': '#FCD34D',
          green: '#16A34A',
          red: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'card': '0 4px 24px rgba(61, 31, 13, 0.08)',
        'card-hover': '0 8px 40px rgba(61, 31, 13, 0.15)',
        'glow': '0 0 20px rgba(232, 88, 10, 0.3)',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #3D1F0D 0%, #6B3A2A 50%, #E8580A 100%)',
        'card-gradient': 'linear-gradient(135deg, #FFF8F0 0%, #FFF3E8 100%)',
        'dark-gradient': 'linear-gradient(180deg, rgba(61,31,13,0.8) 0%, rgba(61,31,13,0.4) 100%)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.4s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(232, 88, 10, 0.2)' },
          '50%': { boxShadow: '0 0 25px rgba(232, 88, 10, 0.5)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
