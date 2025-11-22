import { Dimensions, Platform, StatusBar } from 'react-native';

const { width, height } = Dimensions.get('window');

// Get device dimensions and safe areas
export const deviceInfo = {
  width,
  height,
  isSmallDevice: width < 375,
  isMediumDevice: width >= 375 && width < 414,
  isLargeDevice: width >= 414,
  isTablet: width > 768,
  aspectRatio: height / width,
  isLandscape: width > height,
};

// Safe area calculations
export const safeArea = {
  top: Platform.OS === 'ios' ? (height >= 812 ? 44 : 20) : StatusBar.currentHeight || 24,
  bottom: Platform.OS === 'ios' ? (height >= 812 ? 34 : 0) : 0,
  left: 0,
  right: 0,
};

// Mobile-optimized spacing system
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  // Responsive spacing based on device size
  responsive: {
    xs: deviceInfo.isSmallDevice ? 2 : 4,
    sm: deviceInfo.isSmallDevice ? 6 : 8,
    md: deviceInfo.isSmallDevice ? 12 : 16,
    lg: deviceInfo.isSmallDevice ? 18 : 24,
    xl: deviceInfo.isSmallDevice ? 24 : 32,
    xxl: deviceInfo.isSmallDevice ? 36 : 48,
  }
};

// Mobile typography system
export const typography = {
  // Responsive font sizes
  h1: {
    fontSize: deviceInfo.isSmallDevice ? 28 : 32,
    fontWeight: 'bold',
    lineHeight: deviceInfo.isSmallDevice ? 36 : 40,
  },
  h2: {
    fontSize: deviceInfo.isSmallDevice ? 24 : 28,
    fontWeight: 'bold',
    lineHeight: deviceInfo.isSmallDevice ? 32 : 36,
  },
  h3: {
    fontSize: deviceInfo.isSmallDevice ? 20 : 24,
    fontWeight: 'bold',
    lineHeight: deviceInfo.isSmallDevice ? 28 : 32,
  },
  h4: {
    fontSize: deviceInfo.isSmallDevice ? 18 : 20,
    fontWeight: '600',
    lineHeight: deviceInfo.isSmallDevice ? 24 : 28,
  },
  h5: {
    fontSize: deviceInfo.isSmallDevice ? 16 : 18,
    fontWeight: '600',
    lineHeight: deviceInfo.isSmallDevice ? 22 : 24,
  },
  h6: {
    fontSize: deviceInfo.isSmallDevice ? 14 : 16,
    fontWeight: '600',
    lineHeight: deviceInfo.isSmallDevice ? 20 : 22,
  },
  body1: {
    fontSize: deviceInfo.isSmallDevice ? 14 : 16,
    fontWeight: '400',
    lineHeight: deviceInfo.isSmallDevice ? 20 : 24,
  },
  body2: {
    fontSize: deviceInfo.isSmallDevice ? 12 : 14,
    fontWeight: '400',
    lineHeight: deviceInfo.isSmallDevice ? 18 : 20,
  },
  caption: {
    fontSize: deviceInfo.isSmallDevice ? 10 : 12,
    fontWeight: '400',
    lineHeight: deviceInfo.isSmallDevice ? 14 : 16,
  },
  button: {
    fontSize: deviceInfo.isSmallDevice ? 14 : 16,
    fontWeight: '600',
    lineHeight: deviceInfo.isSmallDevice ? 18 : 20,
  },
};

// Mobile container system
export const containers = {
  // Main screen container
  screen: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingTop: safeArea.top,
    paddingBottom: safeArea.bottom + 100, // Extra space for tab bar
  },
  
  // Content container with proper padding
  content: {
    flex: 1,
    paddingHorizontal: spacing.responsive.md,
    paddingVertical: spacing.responsive.sm,
  },
  
  // Section container
  section: {
    marginBottom: spacing.responsive.lg,
  },
  
  // Card container
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: spacing.responsive.md,
    marginBottom: spacing.responsive.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  
  // Row container
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.responsive.sm,
  },
  
  // Column container
  column: {
    flex: 1,
    marginHorizontal: spacing.responsive.xs,
  },
};

// Mobile header system
export const headers = {
  // Main header
  main: {
    height: 60,
    paddingHorizontal: spacing.responsive.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  // Section header
  section: {
    marginBottom: spacing.responsive.md,
  },
  
  // Card header
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.responsive.sm,
  },
};

// Mobile button system
export const buttons = {
  // Primary button
  primary: {
    height: deviceInfo.isSmallDevice ? 44 : 48,
    borderRadius: 12,
    paddingHorizontal: spacing.responsive.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.responsive.sm,
  },
  
  // Secondary button
  secondary: {
    height: deviceInfo.isSmallDevice ? 40 : 44,
    borderRadius: 10,
    paddingHorizontal: spacing.responsive.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.responsive.xs,
  },
  
  // Small button
  small: {
    height: deviceInfo.isSmallDevice ? 32 : 36,
    borderRadius: 8,
    paddingHorizontal: spacing.responsive.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Icon button
  icon: {
    width: deviceInfo.isSmallDevice ? 40 : 44,
    height: deviceInfo.isSmallDevice ? 40 : 44,
    borderRadius: deviceInfo.isSmallDevice ? 20 : 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
};

// Mobile input system
export const inputs = {
  // Text input
  text: {
    height: deviceInfo.isSmallDevice ? 44 : 48,
    borderRadius: 8,
    paddingHorizontal: spacing.responsive.md,
    fontSize: typography.body1.fontSize,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    marginVertical: spacing.responsive.xs,
  },
  
  // Textarea
  textarea: {
    minHeight: deviceInfo.isSmallDevice ? 80 : 100,
    borderRadius: 8,
    paddingHorizontal: spacing.responsive.md,
    paddingVertical: spacing.responsive.sm,
    fontSize: typography.body1.fontSize,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    textAlignVertical: 'top',
    marginVertical: spacing.responsive.xs,
  },
};

// Mobile list system
export const lists = {
  // List container
  container: {
    flex: 1,
  },
  
  // List item
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.responsive.md,
    paddingHorizontal: spacing.responsive.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    minHeight: deviceInfo.isSmallDevice ? 60 : 68,
  },
  
  // List item content
  itemContent: {
    flex: 1,
    marginLeft: spacing.responsive.sm,
  },
  
  // List item avatar
  avatar: {
    width: deviceInfo.isSmallDevice ? 40 : 48,
    height: deviceInfo.isSmallDevice ? 40 : 48,
    borderRadius: deviceInfo.isSmallDevice ? 20 : 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
};

// Mobile grid system
export const grid = {
  // 2 column grid
  twoColumn: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  
  // Grid item (2 columns)
  twoColumnItem: {
    width: (width - spacing.responsive.md * 3) / 2,
    marginBottom: spacing.responsive.md,
  },
  
  // 3 column grid
  threeColumn: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  
  // Grid item (3 columns)
  threeColumnItem: {
    width: (width - spacing.responsive.md * 4) / 3,
    marginBottom: spacing.responsive.sm,
  },
};

// Mobile modal system
export const modals = {
  // Modal overlay
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  
  // Modal container
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: spacing.responsive.md,
    paddingHorizontal: spacing.responsive.md,
    paddingBottom: safeArea.bottom + spacing.responsive.lg,
    maxHeight: height * 0.8,
  },
  
  // Modal header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.responsive.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginBottom: spacing.responsive.md,
  },
};

// Mobile tab bar system
export const tabBar = {
  container: {
    height: 70,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    paddingBottom: safeArea.bottom + 12,
    paddingTop: 12,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  label: {
    fontSize: deviceInfo.isSmallDevice ? 10 : 12,
    marginTop: 4,
  },
};

// Utility functions
export const getResponsiveSize = (small, medium, large) => {
  if (deviceInfo.isSmallDevice) return small;
  if (deviceInfo.isMediumDevice) return medium;
  return large;
};

export const getResponsiveSpacing = (multiplier = 1) => {
  return spacing.responsive.md * multiplier;
};

export const getResponsiveFontSize = (baseSize) => {
  const scale = deviceInfo.isSmallDevice ? 0.9 : deviceInfo.isLargeDevice ? 1.1 : 1;
  return Math.round(baseSize * scale);
};

export default {
  deviceInfo,
  safeArea,
  spacing,
  typography,
  containers,
  headers,
  buttons,
  inputs,
  lists,
  grid,
  modals,
  tabBar,
  getResponsiveSize,
  getResponsiveSpacing,
  getResponsiveFontSize,
};
