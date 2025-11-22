# Samudra Saathi App - Complete Setup Guide

## 🚀 Quick Start (5 minutes)

### Step 1: Install Prerequisites
```bash
# Install Node.js (v16 or higher)
# Download from: https://nodejs.org/

# Install Expo CLI globally
npm install -g @expo/cli

# Verify installation
expo --version
```

### Step 2: Setup Project
```bash
# Navigate to project directory
cd "c:\Users\MY PC\OneDrive\Desktop\trial 4"

# Install dependencies
npm install

# Start the development server
npm start
```

### Step 3: Run on Device
1. Install **Expo Go** app on your phone
2. Scan the QR code from terminal/browser
3. App will load on your device

## 📱 Platform-Specific Setup

### Android Development
```bash
# Install Android Studio
# Download from: https://developer.android.com/studio

# Run on Android emulator
npm run android

# Or use physical device with USB debugging enabled
```

### iOS Development (macOS only)
```bash
# Install Xcode from Mac App Store

# Run on iOS simulator
npm run ios

# For physical device, you'll need Apple Developer account
```

### Web Development
```bash
# Run on web browser
npm run web

# Access at: http://localhost:19006
```

## 🛠 Development Environment

### Recommended VS Code Extensions
- ES7+ React/Redux/React-Native snippets
- React Native Tools
- Expo Tools
- Auto Rename Tag
- Bracket Pair Colorizer
- GitLens

### Project Structure Overview
```
samudra-saathi-app/
├── App.js                 # Main navigation setup
├── src/screens/           # All screen components
│   ├── HomeScreen.js      # Landing page with statistics
│   ├── AboutScreen.js     # Platform information
│   ├── HazardsScreen.js   # Current/historical hazards
│   ├── DashboardScreen.js # Analytics dashboard
│   ├── SocialMediaScreen.js # Community features
│   ├── ContactScreen.js   # Contact information
│   ├── ReportHazardScreen.js # Hazard reporting
│   └── LoginScreen.js     # Authentication
├── assets/                # Images and icons
└── package.json           # Dependencies
```

## 🎨 Customization Guide

### Changing Colors
Edit the color constants in each screen file:
```javascript
// Primary colors used throughout the app
const colors = {
  primary: '#2196F3',      // Blue
  success: '#4CAF50',      // Green
  warning: '#FF9800',      // Orange
  error: '#F44336',        // Red
  purple: '#9C27B0',       // Purple
  background: '#f5f5f5',   // Light gray
  white: '#ffffff',        // White
  textDark: '#333333',     // Dark text
  textLight: '#666666',    // Light text
};
```

### Adding New Screens
1. Create new file in `src/screens/`
2. Add to navigation in `App.js`
3. Import required dependencies

### Modifying Navigation
Edit `App.js` to add/remove tabs or stack screens:
```javascript
// Add new tab
<Tab.Screen name="NewTab" component={NewScreen} />

// Add new stack screen
<Stack.Screen name="NewScreen" component={NewScreen} />
```

## 🔧 Configuration Options

### App Metadata (app.json)
```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-slug",
    "version": "1.0.0",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png"
    }
  }
}
```

### Dependencies Management
```bash
# Add new dependency
npm install package-name

# Update dependencies
npm update

# Check for outdated packages
npm outdated
```

## 📊 Features Implementation Status

### ✅ Completed Features
- [x] Home screen with statistics
- [x] About page with team info
- [x] Hazards monitoring (current/historical)
- [x] Analytics dashboard
- [x] Social media integration
- [x] Contact information
- [x] Multi-step hazard reporting
- [x] User authentication
- [x] Responsive design
- [x] Navigation system

### 🔄 Ready for Backend Integration
- [ ] API endpoints for hazard data
- [ ] User authentication backend
- [ ] Push notifications
- [ ] Real-time data updates
- [ ] Social media posting
- [ ] Email/SMS integration

## 🌐 API Integration Guide

### Setting up API calls
```javascript
// Example API service
const API_BASE_URL = 'https://api.samudrasaathi.gov.in';

const apiService = {
  // Get hazards
  getHazards: async () => {
    const response = await fetch(`${API_BASE_URL}/hazards`);
    return response.json();
  },
  
  // Report hazard
  reportHazard: async (hazardData) => {
    const response = await fetch(`${API_BASE_URL}/hazards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hazardData)
    });
    return response.json();
  }
};
```

## 🚀 Deployment Guide

### Building for Production

#### Android APK
```bash
# Build APK
expo build:android -t apk

# Build AAB (recommended for Play Store)
expo build:android -t app-bundle
```

#### iOS App
```bash
# Build for App Store
expo build:ios -t archive

# Build for development
expo build:ios -t simulator
```

#### Web Deployment
```bash
# Build for web
expo build:web

# Deploy to Netlify/Vercel
# Upload the web-build folder
```

### Environment Variables
Create `.env` file for sensitive data:
```
API_BASE_URL=https://api.samudrasaathi.gov.in
GOOGLE_MAPS_API_KEY=your_api_key
FIREBASE_CONFIG=your_firebase_config
```

## 🔍 Testing Guide

### Manual Testing Checklist
- [ ] All screens load correctly
- [ ] Navigation works smoothly
- [ ] Forms validate input properly
- [ ] Responsive design on different screen sizes
- [ ] Icons and images display correctly
- [ ] Color scheme is consistent

### Performance Testing
```bash
# Check bundle size
expo bundle-size

# Analyze performance
# Use React Native Flipper for debugging
```

## 🐛 Troubleshooting

### Common Issues

#### Metro bundler issues
```bash
# Clear cache
expo start -c

# Reset Metro cache
npx react-native start --reset-cache
```

#### Node modules issues
```bash
# Delete and reinstall
rm -rf node_modules
npm install
```

#### Expo CLI issues
```bash
# Update Expo CLI
npm install -g @expo/cli@latest

# Login to Expo
expo login
```

### Platform-specific Issues

#### Android
- Enable USB debugging
- Check Android SDK installation
- Verify device compatibility

#### iOS
- Check Xcode installation
- Verify iOS simulator setup
- Check Apple Developer account

## 📞 Support & Resources

### Documentation
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)

### Community
- [Expo Discord](https://discord.gg/expo)
- [React Native Community](https://reactnative.dev/community/overview)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/expo)

### INCOIS Support
- Email: support@samudrasaathi.gov.in
- Phone: +91-1800-123-4567
- Website: https://incois.gov.in

## 🎯 Next Steps

1. **Test the app** on different devices
2. **Customize branding** (colors, logos, content)
3. **Integrate with backend** APIs
4. **Add real assets** (replace placeholder images)
5. **Implement push notifications**
6. **Add offline capabilities**
7. **Prepare for app store submission**

---

**Happy Coding! 🚀**

*Building safer coastlines, one app at a time.*
