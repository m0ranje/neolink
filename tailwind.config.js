/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 24px 80px rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        whiteGlow: '0 0 28px rgba(255, 255, 255, 0.22)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
        scan: 'scan 2.8s ease-in-out infinite',
        fadeUp: 'fadeUp 0.7s ease-out both',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(0.96)' },
          '50%': { opacity: '1', transform: 'scale(1.04)' },
        },
        scan: {
          '0%, 100%': { transform: 'translateY(-34px)', opacity: '0' },
          '15%, 85%': { opacity: '1' },
          '50%': { transform: 'translateY(190px)', opacity: '0.9' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
