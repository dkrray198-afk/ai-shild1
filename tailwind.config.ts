import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0F172A' },
        electric: '#3B82F6',
        cyan: '#06B6D4',
        emerald: '#10B981',
        amber: '#F59E0B',
        crimson: '#EF4444',
        'slate-card': '#1E293B',
        'text-primary': '#F8FAFC',
        'text-secondary': '#94A3B8',
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', opacity: '0.7' },
          '50%': { transform: 'scale(1.05)', opacity: '1' },
          '100%': { transform: 'scale(0.95)', opacity: '0.7' },
        },
        'shield-glow': {
          '0%, 100%': { filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.4))' },
          '50%': { filter: 'drop-shadow(0 0 24px rgba(59, 130, 246, 0.8))' },
        },
        'alert-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.5)' },
          '50%': { boxShadow: '0 0 0 12px rgba(239, 68, 68, 0)' },
        },
        'pulse-bg': {
          '0%, 100%': { backgroundColor: '#EF4444' },
          '50%': { backgroundColor: '#991B1B' },
        },
        'pulse-bg-amber': {
          '0%, 100%': { backgroundColor: '#F59E0B' },
          '50%': { backgroundColor: '#B45309' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2s ease-in-out infinite',
        'shield-glow': 'shield-glow 2.5s ease-in-out infinite',
        'alert-pulse': 'alert-pulse 1.5s ease-in-out infinite',
        'pulse-bg': 'pulse-bg 1.5s ease-in-out infinite',
        'pulse-bg-amber': 'pulse-bg-amber 1.5s ease-in-out infinite',
        shimmer: 'shimmer 1.5s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config
