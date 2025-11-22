// Utility helper functions for Samudra Saathi

import { Dimensions, Platform } from 'react-native';
import { DEVICE_SIZES, SEVERITY_LEVELS, COLORS } from './constants';

// Device and screen utilities
export const getScreenDimensions = () => {
  const { width, height } = Dimensions.get('window');
  return { width, height };
};

export const isSmallDevice = () => {
  const { width } = getScreenDimensions();
  return width < DEVICE_SIZES.SMALL;
};

export const isTablet = () => {
  const { width } = getScreenDimensions();
  return width >= DEVICE_SIZES.MEDIUM;
};

export const isIOS = () => Platform.OS === 'ios';
export const isAndroid = () => Platform.OS === 'android';

// Date and time utilities
export const formatDate = (date) => {
  if (!date) return '';
  const options = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  };
  return new Date(date).toLocaleDateString('en-IN', options);
};

export const formatDateTime = (date) => {
  if (!date) return '';
  const options = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(date).toLocaleDateString('en-IN', options);
};

export const getTimeAgo = (date) => {
  if (!date) return '';
  
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now - past) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  return formatDate(date);
};

// Validation utilities
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[+]?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

export const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

// Hazard utilities
export const getSeverityColor = (severity) => {
  switch (severity?.toLowerCase()) {
    case SEVERITY_LEVELS.LOW:
      return COLORS.SUCCESS;
    case SEVERITY_LEVELS.MEDIUM:
      return COLORS.WARNING;
    case SEVERITY_LEVELS.HIGH:
      return COLORS.ERROR;
    case SEVERITY_LEVELS.CRITICAL:
      return COLORS.CRITICAL;
    default:
      return COLORS.TEXT_LIGHT;
  }
};

export const getSeverityIcon = (severity) => {
  switch (severity?.toLowerCase()) {
    case SEVERITY_LEVELS.LOW:
      return 'checkmark-circle';
    case SEVERITY_LEVELS.MEDIUM:
      return 'warning';
    case SEVERITY_LEVELS.HIGH:
      return 'alert-circle';
    case SEVERITY_LEVELS.CRITICAL:
      return 'alert';
    default:
      return 'help-circle';
  }
};

export const getHazardIcon = (hazardType) => {
  const iconMap = {
    high_waves: 'water',
    strong_currents: 'arrow-forward-circle',
    cyclone: 'thunderstorm',
    rough_sea: 'boat',
    oil_spill: 'warning',
    marine_debris: 'trash',
    unusual_activity: 'fish',
    other: 'ellipsis-horizontal',
  };
  return iconMap[hazardType] || 'help-circle';
};

// Number formatting utilities
export const formatNumber = (num) => {
  if (!num) return '0';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
};

export const formatPercentage = (value, total) => {
  if (!total || total === 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
};

// String utilities
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

export const capitalizeFirst = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const capitalizeWords = (str) => {
  if (!str) return '';
  return str.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
};

// Location utilities
export const formatCoordinates = (lat, lng) => {
  if (!lat || !lng) return '';
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
};

export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
};

// Storage utilities (for future use with AsyncStorage)
export const storageKeys = {
  USER_TOKEN: 'user_token',
  USER_PROFILE: 'user_profile',
  APP_SETTINGS: 'app_settings',
  OFFLINE_DATA: 'offline_data',
};

// Error handling utilities
export const getErrorMessage = (error) => {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  if (error?.response?.data?.message) return error.response.data.message;
  return 'An unexpected error occurred';
};

// Network utilities
export const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Array utilities
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) result[group] = [];
    result[group].push(item);
    return result;
  }, {});
};

export const sortBy = (array, key, direction = 'asc') => {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    
    if (direction === 'desc') {
      return bVal > aVal ? 1 : -1;
    }
    return aVal > bVal ? 1 : -1;
  });
};

// Debounce utility for search inputs
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Color utilities
export const hexToRgba = (hex, alpha = 1) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default {
  // Device utilities
  getScreenDimensions,
  isSmallDevice,
  isTablet,
  isIOS,
  isAndroid,
  
  // Date utilities
  formatDate,
  formatDateTime,
  getTimeAgo,
  
  // Validation utilities
  validateEmail,
  validatePhone,
  validatePassword,
  
  // Hazard utilities
  getSeverityColor,
  getSeverityIcon,
  getHazardIcon,
  
  // Number utilities
  formatNumber,
  formatPercentage,
  
  // String utilities
  truncateText,
  capitalizeFirst,
  capitalizeWords,
  
  // Location utilities
  formatCoordinates,
  calculateDistance,
  
  // Error utilities
  getErrorMessage,
  
  // Network utilities
  isValidUrl,
  
  // Array utilities
  groupBy,
  sortBy,
  
  // Other utilities
  debounce,
  generateId,
  hexToRgba,
};
