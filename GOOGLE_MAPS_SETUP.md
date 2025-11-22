# Google Maps Setup Guide for Samudra Saathi

This guide will help you set up Google Maps integration for the Samudra Saathi mobile app with **real-time ocean hazard detection** and **alert notifications**.

## 🚀 Quick Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Get Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable **Maps SDK for Android** and **Maps SDK for iOS**
4. Create API keys for both platforms

### Step 3: Configure API Keys

#### Option A: Add to app.json (Simple)
```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_ANDROID_API_KEY"
        }
      }
    },
    "ios": {
      "config": {
        "googleMapsApiKey": "YOUR_IOS_API_KEY"
      }
    }
  }
}
```

#### Option B: Environment Variables (Recommended)
Create `.env` file:
```
GOOGLE_MAPS_API_KEY_ANDROID=your_android_key
GOOGLE_MAPS_API_KEY_IOS=your_ios_key
```

## 🌊 Features Included

### ✅ **Real-time Ocean Hazard Detection**
- **Live Alert Markers**: Color-coded based on severity
- **Circle Overlays**: Visual alert radius indicators
- **Auto-refresh**: Updates every 30 seconds
- **Interactive Details**: Tap markers for full information

### ✅ Social Analytics Features
- [x] Mock social media data simulation
- [x] Alert level analysis based on content keywords
- [x] Confidence scoring for alerts
- [x] Engagement metrics tracking
- [x] Verified source identification
- [x] Real-time data synchronization with Supabase

### ✅ Database Integration
- [x] Social media alerts storage in Supabase
- [x] Integration with existing hazard reports
- [x] Row Level Security policies
- [x] Real-time subscriptions for live updates

## 📱 How to Use

### 1. Access the Map
- Open the app and tap "Alert Map" button on home screen
- Or navigate through the app menu

### 2. View Alerts
- **Green markers**: Low-risk areas, safe conditions
- **Orange markers**: Medium-risk areas, exercise caution
- **Red markers**: High-risk areas, dangerous conditions
- **Purple markers**: Critical areas, emergency conditions

### 3. Filter Alerts
- Use the filter bar at the top to show specific alert levels
- Tap "All Alerts" to see everything
- Select specific levels to focus on particular risks

### 4. Get Alert Details
- Tap any marker on the map
- View detailed information including:
  - Alert description and source
  - Confidence level and engagement metrics
  - Timestamp and location coordinates
  - Verification status

### 5. Navigate to Locations
- Tap "Center on Map" in alert details to focus on that location
- Use map controls to zoom and pan
- Your current location is shown with a blue marker

## 🔧 Technical Architecture

### Data Flow
1. **Social Media APIs** → Mock data simulation
2. **Content Analysis** → Keyword-based alert level detection
3. **Confidence Scoring** → Based on source verification and engagement
4. **Supabase Storage** → Persistent alert data with RLS
5. **Real-time Updates** → Live synchronization across devices
6. **Map Visualization** → Color-coded markers and trend circles

### Alert Processing Pipeline
```
Social Media Post → Content Analysis → Alert Level Assignment → 
Confidence Calculation → Database Storage → Real-time Broadcast → 
Map Visualization
```

## 🧪 Testing the Integration

### 1. Database Setup
First, run the updated SQL schema in your Supabase dashboard:
```sql
-- The supabase-schema.sql file now includes social_media_alerts table
```

### 2. Test Map Functionality
1. Start the development server: `npm start`
2. Navigate to the Map screen
3. Grant location permissions when prompted
4. Verify mock alerts are displayed on the map
5. Test filtering and alert detail modals

### 3. Test Real-time Updates
1. Open the app on multiple devices/simulators
2. The alerts should sync across all instances
3. New alerts appear automatically without refresh

## 🌐 Deployment Considerations

### Expo Go Compatibility
- ✅ **react-native-maps**: Fully supported in Expo Go
- ✅ **expo-location**: Native Expo module
- ✅ **Real-time updates**: Works seamlessly
- ✅ **Custom map styling**: Supported

### Production Deployment
1. **API Key Security**: Store in environment variables
2. **Rate Limiting**: Implement for social media APIs
3. **Caching**: Cache map tiles and alert data
4. **Performance**: Optimize marker rendering for large datasets

## 📊 Analytics and Monitoring

### Key Metrics to Track
- **Alert Accuracy**: Percentage of verified alerts
- **Response Time**: Time from social media post to alert display
- **User Engagement**: Map interactions and alert views
- **Coverage**: Geographic distribution of alerts
- **Source Reliability**: Performance of different social media platforms

### Dashboard Queries
```sql
-- Most active alert locations
SELECT latitude, longitude, COUNT(*) as alert_count
FROM social_media_alerts 
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY latitude, longitude
ORDER BY alert_count DESC;

-- Alert accuracy by platform
SELECT platform, AVG(confidence) as avg_confidence
FROM social_media_alerts
GROUP BY platform;
```

## 🔮 Future Enhancements

### Planned Features
- [ ] **AI-powered content analysis** using natural language processing
- [ ] **Satellite imagery integration** for visual confirmation
- [ ] **Weather API integration** for enhanced accuracy
- [ ] **Push notifications** for critical alerts in user's area
- [ ] **Offline map support** for areas with poor connectivity
- [ ] **Community reporting** allowing users to verify alerts
- [ ] **Historical data analysis** for pattern recognition
- [ ] **Multi-language support** for regional content

### Advanced Analytics
- [ ] **Sentiment analysis** of social media posts
- [ ] **Trend prediction** based on historical patterns
- [ ] **Fake news detection** using machine learning
- [ ] **Geofencing alerts** for specific coastal areas

## 🆘 Troubleshooting

### Common Issues

1. **Map not loading**
   - Check Google Maps API key is valid
   - Verify APIs are enabled in Google Cloud Console
   - Check network connectivity

2. **Location not working**
   - Ensure location permissions are granted
   - Check device location services are enabled
   - Test on physical device (not simulator)

3. **Alerts not appearing**
   - Verify Supabase connection
   - Check database tables exist
   - Review RLS policies

4. **Real-time updates not working**
   - Check Supabase real-time is enabled
   - Verify subscription setup
   - Test network connectivity

### Debug Mode
Enable debug logging:
```javascript
// In MapScreen.js
console.log('Alerts loaded:', alerts.length);
console.log('User location:', userLocation);
console.log('Map region:', region);
```

---

**🗺️ Your Samudra Saathi app now has powerful mapping capabilities with social media analytics!**

The integration provides real-time ocean safety alerts from social media sources, displayed on an interactive map with intelligent filtering and detailed information. Test the features and customize based on your specific requirements.
