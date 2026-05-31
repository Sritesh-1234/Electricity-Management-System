import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/** Voltix brand — purple primary palette for PrimeNG CTAs */
export const VoltixPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#faf5ff',
      100: '#f3e8ff',
      200: '#e9d5ff',
      300: '#d8b4fe',
      400: '#a78bfa',
      500: '#7c3aed',
      600: '#6d28d9',
      700: '#5b21b6',
      800: '#4c1d95',
      900: '#3b0764',
      950: '#2e1065',
    },
  },
});
