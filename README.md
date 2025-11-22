# Samudra Saathi Mobile App

A comprehensive ocean safety platform mobile application built with React Native Expo SDK 54, designed to protect India's coastal communities through real-time hazard reporting and safety management.

## 🌊 About Samudra Saathi

Samudra Saathi is an integrated platform developed by INCOIS (Indian National Centre for Ocean Information Services) to revolutionize ocean hazard reporting and coastal safety management through cutting-edge technology and community collaboration.

### Key Statistics
- **7,517 km** of coastline monitored
- **13** coastal states & UTs covered
- **400+ million** people protected
- **24/7** continuous monitoring

## 📱 Features

### Core Functionality
- **Real-time Hazard Reporting**: Report ocean hazards with detailed location and severity information
- **Live Dashboard**: Monitor ocean conditions and safety statistics
- **Early Warning System**: Receive timely alerts for potential ocean hazards
- **AI-Powered Media Analysis**: Upload photos/videos with fake detection and hazard recognition
- **Community Network**: Connect with coastal communities and safety experts
- **Social Media Integration**: Share updates and safety information with advanced analytics
- **Contact & Support**: Direct access to emergency services and support

### Screen Overview
1. **Home Screen**: Hero section with platform overview and key statistics
2. **About Screen**: Detailed information about INCOIS and platform features
3. **Hazards Screen**: Current and historical hazard data with safety guidelines
4. **Dashboard Screen**: Analytics and real-time monitoring data
5. **AI Camera Screen**: Upload and analyze ocean hazards with AI fake detection
6. **Map Screen**: Interactive Google Maps with real-time hazard markers
7. **Social Media Screen**: Community updates and discussions
8. **Contact Screen**: Multiple contact methods and office locations
9. **Report Hazard Screen**: Step-by-step hazard reporting process
10. **Login Screen**: User authentication with social login options
11. **User Profile Screen**: Personal settings and activity history

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd samudra-saathi-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   # or
   expo start
   ```

4. **Run on device/simulator**
   - **Android**: `npm run android` or scan QR code with Expo Go app
   - **iOS**: `npm run ios` or scan QR code with Expo Go app
   - **Web**: `npm run web`

### Using Expo Go

1. Install Expo Go app on your mobile device
2. Scan the QR code displayed in terminal/browser
3. The app will load on your device

## 🛠 Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Backend**: Supabase (PostgreSQL, Authentication, Real-time)
- **Navigation**: React Navigation v6
- **UI Components**: Custom components with React Native
- **Icons**: Expo Vector Icons
- **Gradients**: Expo Linear Gradient
- **Location**: Expo Location Services
- **State Management**: React Context API + Hooks
- **Styling**: StyleSheet API with responsive design
- **Social Analytics**: Custom content analysis engine

## 📁 Project Structure

```
samudra-saathi-app/
├── App.js                 # Main app component with navigation
├── app.json              # Expo configuration
├── package.json          # Dependencies and scripts
├── babel.config.js       # Babel configuration
├── src/
│   ├── screens/          # All screen components
│   │   ├── HomeScreen.js
│   │   ├── AboutScreen.js
│   │   ├── HazardsScreen.js
│   │   ├── DashboardScreen.js
│   │   ├── SocialMediaScreen.js
│   │   ├── ContactScreen.js
│   │   ├── ReportHazardScreen.js
│   │   ├── LoginScreen.js
│   │   └── SimpleMapScreen.js
│   ├── services/         # Backend services
│   │   ├── authService.js
│   │   ├── databaseService.js
│   │   └── socialAnalyticsService.js
│   ├── config/           # Configuration files
│   │   ├── supabase.js
│   │   └── maps.js
│   └── context/          # React contexts
│       └── AuthContext.js
├── assets/               # Images and other assets
├── supabase-schema.sql   # Database schema
├── SUPABASE_SETUP.md     # Backend setup guide
├── GOOGLE_MAPS_SETUP.md  # Maps integration guide
└── DEPLOYMENT_GUIDE.md   # Complete deployment guide
```

## 🎨 Design System

### Color Palette
- **Primary Blue**: #2196F3
- **Success Green**: #4CAF50
- **Warning Orange**: #FF9800
- **Error Red**: #F44336
- **Purple**: #9C27B0
- **Background**: #f5f5f5
- **White**: #ffffff
- **Text Dark**: #333333
- **Text Light**: #666666

### Typography
- **Headers**: Bold, 24-32px
- **Subheaders**: Semi-bold, 18-22px
- **Body Text**: Regular, 14-16px
- **Captions**: Regular, 12-14px

### Components
- **Cards**: Rounded corners (12px), subtle shadows
- **Buttons**: Rounded (8px), gradient backgrounds
- **Icons**: Consistent sizing (16-32px)
- **Spacing**: 8px grid system

## 🔧 Configuration

### Expo Configuration (app.json)
- SDK Version: 54.0.0
- Orientation: Portrait
- Platform support: iOS, Android, Web
- Icon and splash screen configured

### Navigation Structure
- **Bottom Tab Navigator**: Main app screens
- **Stack Navigator**: Modal screens and authentication

## 📊 Features Breakdown

### Home Screen
- Platform introduction and mission
- Key statistics display
- Vision and mission sections
- Responsive statistics cards

### Hazards Screen
- Current active hazards
- Historical hazard data
- Safety guidelines
- Severity indicators with color coding

### Dashboard Screen
- Real-time analytics
- Period-based data filtering
- Activity feed
- Coastal states status overview

### Report Hazard Screen
- Multi-step form process
- Hazard type selection
- Location and severity input
- Contact information collection

### Social Media Screen
- Community feed
- Trending topics
- User-generated content
- Social interaction features

## 🔐 Authentication

- Email/password authentication
- Social login integration (Google, Facebook)
- Registration with profile information
- Password reset functionality

## 📞 Contact Integration

- Emergency hotline calling
- Email support
- WhatsApp integration
- Telegram channel access
- Office location details

## 🌐 Backend Integration Complete

The app includes full backend integration with Supabase:
- ✅ **User Authentication**: Complete signup/login system
- ✅ **Database Storage**: Contact forms, hazard reports, user profiles
- ✅ **Real-time Updates**: Live data synchronization
- ✅ **Social Media Analytics**: Intelligent content analysis
- ✅ **Location Services**: GPS-based user positioning
- ✅ **Security**: Row Level Security policies implemented

## 🚀 Deployment

### Building for Production

1. **Android APK**
   ```bash
   expo build:android
   ```

2. **iOS IPA**
   ```bash
   expo build:ios
   ```

3. **Web Build**
   ```bash
   expo build:web
   ```

### App Store Deployment
- Configure app.json with store-specific settings
- Generate required certificates and provisioning profiles
- Follow Expo's deployment guide for app stores

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is developed for INCOIS (Indian National Centre for Ocean Information Services) under the Ministry of Earth Sciences, Government of India.

## 🆘 Support

For technical support or questions:
- Email: support@samudrasaathi.gov.in
- Emergency Hotline: +91-1800-123-4567
- Documentation: [Link to documentation]

## 🔄 Version History

- **v1.0.0**: Initial release with core features
  - Home, About, Hazards, Dashboard screens
  - Social Media and Contact functionality
  - Hazard reporting system
  - User authentication

- **v1.1.0**: Backend Integration Update
  - ✅ Supabase backend integration
  - ✅ Real-time data synchronization
  - ✅ Social media analytics engine
  - ✅ Location services integration
  - ✅ Enhanced contact form with database storage
  - ✅ Alert map with intelligent content analysis

## 🎯 Future Enhancements

- Real-time push notifications
- Offline data synchronization
- GPS-based location services
- Advanced data visualization
- Multi-language support
- Voice-based hazard reporting
- AI-powered hazard prediction

---

**Built with ❤️ for India's coastal safety**

*Protecting 7,517 km of coastline, 24/7*
