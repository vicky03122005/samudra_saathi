import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const theme = {
  // Colors - Ocean Safety Theme
  colors: {
    primary: '#2196F3',
    primaryDark: '#1976D2',
    primaryLight: '#64B5F6',
    secondary: '#4CAF50',
    secondaryDark: '#388E3C',
    accent: '#FF9800',
    error: '#F44336',
    warning: '#FF9800',
    success: '#4CAF50',
    info: '#2196F3',
    
    // Severity Colors
    critical: '#D32F2F',
    high: '#F44336',
    medium: '#FF9800',
    low: '#4CAF50',
    
    // Background Colors
    background: '#F5F7FA',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    
    // Text Colors
    text: '#212121',
    textSecondary: '#757575',
    textLight: '#BDBDBD',
    textInverse: '#FFFFFF',
    
    // Border Colors
    border: '#E0E0E0',
    borderLight: '#F5F5F5',
    
    // Status Colors
    verified: '#4CAF50',
    pending: '#FF9800',
    rejected: '#F44336',
    
    // Platform Colors
    twitter: '#1DA1F2',
    facebook: '#4267B2',
    instagram: '#E4405F',
    youtube: '#FF0000',
    news: '#607D8B',
  },

  // Typography
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: 'bold',
      lineHeight: 40,
    },
    h2: {
      fontSize: 28,
      fontWeight: 'bold',
      lineHeight: 36,
    },
    h3: {
      fontSize: 24,
      fontWeight: 'bold',
      lineHeight: 32,
    },
    h4: {
      fontSize: 20,
      fontWeight: '600',
      lineHeight: 28,
    },
    h5: {
      fontSize: 18,
      fontWeight: '600',
      lineHeight: 24,
    },
    h6: {
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
    body1: {
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 24,
    },
    body2: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400',
      lineHeight: 16,
    },
    button: {
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 20,
    },
  },

  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  // Border Radius
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    round: 50,
  },

  // Shadows
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 8,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 16,
    },
  },

  // Layout
  layout: {
    window: {
      width,
      height,
    },
    container: {
      paddingHorizontal: 16,
    },
    section: {
      marginBottom: 24,
    },
    card: {
      padding: 16,
      borderRadius: 12,
      backgroundColor: '#FFFFFF',
    },
  },

  // Gradients
  gradients: {
    primary: ['#2196F3', '#1976D2'],
    secondary: ['#4CAF50', '#388E3C'],
    accent: ['#FF9800', '#F57C00'],
    error: ['#F44336', '#D32F2F'],
    ocean: ['#0D47A1', '#1976D2', '#2196F3'],
    sunset: ['#FF9800', '#FF5722'],
    success: ['#4CAF50', '#2E7D32'],
    warning: ['#FF9800', '#F57C00'],
    
    // Severity Gradients
    critical: ['#D32F2F', '#B71C1C'],
    high: ['#F44336', '#D32F2F'],
    medium: ['#FF9800', '#F57C00'],
    low: ['#4CAF50', '#2E7D32'],
  },

  // Animation
  animation: {
    duration: {
      short: 200,
      medium: 300,
      long: 500,
    },
    easing: {
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
    },
  },

  // Icons
  icons: {
    size: {
      xs: 12,
      sm: 16,
      md: 20,
      lg: 24,
      xl: 32,
      xxl: 48,
    },
  },

  // Buttons
  buttons: {
    height: {
      sm: 32,
      md: 40,
      lg: 48,
      xl: 56,
    },
    borderRadius: 8,
  },

  // Tab Bar
  tabBar: {
    height: 70,
    paddingBottom: 20,
    paddingTop: 12,
    position: 'absolute',
    bottom: 38,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
};

// Utility functions
export const getGradient = (type) => theme.gradients[type] || theme.gradients.primary;
export const getSeverityColor = (severity) => theme.colors[severity] || theme.colors.medium;
export const getSeverityGradient = (severity) => theme.gradients[severity] || theme.gradients.medium;

// Responsive utilities
export const isSmallScreen = width < 350;
export const isMediumScreen = width >= 350 && width < 414;
export const isLargeScreen = width >= 414;

// Platform-specific adjustments
export const platformAdjustments = {
  android: {
    statusBarHeight: 24,
  },
  ios: {
    statusBarHeight: 44,
  },
};

export default theme;
