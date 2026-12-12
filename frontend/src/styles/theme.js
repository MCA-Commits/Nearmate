import colors from './colors.js';

/**
 * NearMate Centralized Design System Theme
 * Defines brand metadata, typography, spacing, radii, shadows, and layout sizing.
 */
export const theme = {
  brand: {
    name: 'NearMate',
    tagline: 'Discover Nearby. Connect Instantly.',
  },
  colors,
  typography: {
    fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    scale: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
    },
  },
  spacing: {
    xs: '0.25rem', // 4px
    sm: '0.5rem', // 8px
    md: '1rem', // 16px
    lg: '1.5rem', // 24px
    xl: '2rem', // 32px
    '2xl': '3rem', // 48px
  },
  radius: {
    control: '8px',
    card: '12px',
    full: '9999px',
  },
  shadows: {
    card: '0 1px 3px 0 rgba(23, 43, 77, 0.08), 0 1px 2px -1px rgba(23, 43, 77, 0.06)',
    cardHover: '0 4px 12px -2px rgba(23, 43, 77, 0.10), 0 2px 6px -2px rgba(23, 43, 77, 0.06)',
    modal: '0 20px 25px -5px rgba(23, 43, 77, 0.14), 0 8px 10px -6px rgba(23, 43, 77, 0.08)',
  },
  layout: {
    navbarHeight: '64px',
    sidebarWidth: '256px',
    maxContentWidth: '1280px',
  },
  controls: {
    buttonHeights: {
      sm: '36px',
      md: '40px',
      lg: '44px',
    },
    inputHeight: '40px',
  },
};

export default theme;
