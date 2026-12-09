// src/theme/colors.ts

// Color for the sand color palette
const sand = {
    50: '#fefaf2',
    100: '#faf3e0',
    200: '#ece0c4',
    300: '#dfc8a0',
    400: '#c4a87a',
    500: '#a88c60',
    600: '#8c7050',
    700: '#7d6248',
    800: '#5a4830',
    900: '#5a4228',
    920: '#46341e',
    950: '#342610',
    980: '#241a0a',
  };
  
  // Color for the wave color palette
  const wave = {
    base: '#5a9fd8',
    light: '#82bce8',
    bright: '#3278c0', // used for active/selected states
    dark: '#1a3854',
    pale: '#cce0f4',
  };
  
  // For light mode 
  export const lightColors = {
    background: sand[200],
    surface: sand[100],
    border: sand[300],
    textPrimary: sand[950],
    textSecondary: sand[600],
    accent: wave.bright,
    accentSurface: wave.pale,
    buttonBg: sand[700],
    buttonText: sand[50],
    error: '#b3261e',
  };
  
  // For dark mode
  export const darkColors = {
    background: sand[980],
    surface: sand[920],
    border: 'rgba(255,255,255,0.1)',
    textPrimary: sand[100],
    textSecondary: sand[500],
    accent: wave.base,
    accentSurface: wave.dark,
    buttonBg: sand[600],
    buttonText: sand[50],
  };
  
  export { sand, wave };