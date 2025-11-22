// App-wide constants for Samudra Saathi

export const COLORS = {
  // Primary colors
  PRIMARY: '#2196F3',
  SUCCESS: '#4CAF50',
  WARNING: '#FF9800',
  ERROR: '#F44336',
  PURPLE: '#9C27B0',
  
  // Background colors
  BACKGROUND: '#f5f5f5',
  WHITE: '#ffffff',
  CARD_BACKGROUND: '#ffffff',
  
  // Text colors
  TEXT_DARK: '#333333',
  TEXT_LIGHT: '#666666',
  TEXT_MUTED: '#999999',
  
  // Border colors
  BORDER_LIGHT: '#e0e0e0',
  BORDER_MEDIUM: '#cccccc',
  
  // Status colors
  SAFE: '#4CAF50',
  CAUTION: '#FF9800',
  DANGER: '#F44336',
  CRITICAL: '#D32F2F',
};

export const FONTS = {
  SIZES: {
    SMALL: 12,
    MEDIUM: 14,
    REGULAR: 16,
    LARGE: 18,
    XLARGE: 20,
    XXLARGE: 24,
    TITLE: 28,
    HERO: 32,
  },
  WEIGHTS: {
    REGULAR: '400',
    MEDIUM: '500',
    SEMIBOLD: '600',
    BOLD: '700',
  },
};

export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 12,
  LG: 16,
  XL: 20,
  XXL: 24,
  XXXL: 32,
};

export const BORDER_RADIUS = {
  SMALL: 6,
  MEDIUM: 8,
  LARGE: 12,
  XLARGE: 16,
  ROUND: 25,
};

export const SHADOW = {
  LIGHT: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  MEDIUM: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  HEAVY: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 8,
  },
};

export const HAZARD_TYPES = {
  HIGH_WAVES: 'high_waves',
  STRONG_CURRENTS: 'strong_currents',
  CYCLONE: 'cyclone',
  ROUGH_SEA: 'rough_sea',
  OIL_SPILL: 'oil_spill',
  MARINE_DEBRIS: 'marine_debris',
  UNUSUAL_ACTIVITY: 'unusual_activity',
  OTHER: 'other',
};

export const SEVERITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
};

export const COASTAL_STATES = [
  'Andhra Pradesh',
  'Gujarat',
  'Karnataka',
  'Kerala',
  'Maharashtra',
  'Odisha',
  'Tamil Nadu',
  'West Bengal',
  'Goa',
  'Andaman and Nicobar Islands',
  'Daman and Diu',
  'Lakshadweep',
  'Puducherry',
];

export const CONTACT_INFO = {
  EMERGENCY_HOTLINE: '+91-1800-123-4567',
  SUPPORT_EMAIL: 'support@samudrasaathi.gov.in',
  WHATSAPP: '+91-98765-43210',
  TELEGRAM: '@SamudraSaathi',
  WEBSITE: 'https://samudrasaathi.gov.in',
};

export const STATISTICS = {
  COASTLINE_KM: '7,517',
  COASTAL_STATES: '13',
  PEOPLE_PROTECTED: '400+',
  MONITORING: '24/7',
};

export const API_ENDPOINTS = {
  BASE_URL: 'https://api.samudrasaathi.gov.in',
  HAZARDS: '/hazards',
  REPORTS: '/reports',
  AUTH: '/auth',
  USERS: '/users',
  STATISTICS: '/statistics',
};

export const SCREEN_NAMES = {
  HOME: 'Home',
  ABOUT: 'About',
  HAZARDS: 'Hazards',
  DASHBOARD: 'Dashboard',
  SOCIAL: 'Social',
  CONTACT: 'Contact',
  REPORT_HAZARD: 'ReportHazard',
  LOGIN: 'Login',
};

export const ANIMATION_DURATION = {
  FAST: 200,
  MEDIUM: 300,
  SLOW: 500,
};

export const DEVICE_SIZES = {
  SMALL: 320,
  MEDIUM: 768,
  LARGE: 1024,
};
