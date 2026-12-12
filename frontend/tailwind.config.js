import colors from './src/styles/colors.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: colors.primary,
        'primary-hover': colors.primaryHover,
        'primary-light': colors.primaryLight,
        secondary: colors.secondary,
        'secondary-hover': colors.secondaryHover,
        background: colors.background,
        surface: colors.surface,
        'text-primary': colors.textPrimary,
        'text-secondary': colors.textSecondary,
        success: colors.success,
        'success-light': colors.successLight,
        danger: colors.danger,
        'danger-light': colors.dangerLight,
        warning: colors.warning,
        'warning-light': colors.warningLight,
        border: colors.border,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        nm: '8px',
        'nm-lg': '12px',
      },
      boxShadow: {
        'nm-card': '0 1px 3px 0 rgba(23, 43, 77, 0.08), 0 1px 2px -1px rgba(23, 43, 77, 0.06)',
        'nm-card-hover': '0 4px 12px -2px rgba(23, 43, 77, 0.10), 0 2px 6px -2px rgba(23, 43, 77, 0.06)',
        'nm-modal': '0 20px 25px -5px rgba(23, 43, 77, 0.14), 0 8px 10px -6px rgba(23, 43, 77, 0.08)',
      },
    },
  },
  plugins: [],
};
