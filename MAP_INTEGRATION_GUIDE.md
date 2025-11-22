# 🗺️ Geofence Map Integration Guide

## 📋 Overview

The **Geofence Map Screen** displays your notification areas visually on an interactive map. You can see:
- 🗺️ All configured notification areas (as circles)
- 📍 Your current location
- 🟢/🔴 Visual status (inside/outside areas)
- 📏 Distances from each area

---

## 🚀 Setup Instructions

### **Step 1: Install react-native-maps**

```bash
npx expo install react-native-maps
```

### **Step 2: Update app.json**

Add maps configuration to your `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow Samudra Saathi to monitor nearby ocean hazards."
        }
      ]
    ],
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_GOOGLE_MAPS_API_KEY"
        }
      }
    },
    "ios": {
      "config": {
        "googleMapsApiKey": "YOUR_GOOGLE_MAPS_API_KEY"
      }
    }
  }
}
```

**Note:** For development, maps work without API key. For production, get a free Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/).

### **Step 3: Add Map Screen to Navigation**

Update your `App.js` (or `App_with_Geofencing.js`):

```javascript
// Add import
import GeofenceMapScreen from './src/screens/GeofenceMapScreen';

// In your Tab.Navigator, add:
<Tab.Screen 
  name="Map" 
  component={GeofenceMapScreen}
  options={{
    title: 'Notification Areas Map',
    tabBarIcon: ({ color, size }) => (
      <Text style={{ fontSize: size }}>🗺️</Text>
    )
  }}
/>
```

### **Step 4: Run the App**

```bash
npx expo start
```

---

## 📱 Map Features

### **Visual Elements**

1. **Colored Circles** - Notification areas
   - 🟢 **Green** = You're inside this area
   - 🔵 **Blue** = Area is active, you're outside
   - ⚫ **Gray** = Area is inactive

2. **Markers**
   - 📍 **Your location** (red/green marker)
   - 📌 **Area centers** (colored pins)

3. **Status Banner** (top)
   - 🟢 Green: "Inside Notification Area - Alerts Active"
   - 🔴 Red: "Outside Areas - Alerts Paused"

4. **Legend** (bottom left)
   - Shows color meanings

5. **Controls** (top right)
   - 📍 **My Location** - Center on your position
   - 🔄 **Refresh** - Reload areas and location
   - ⚙️ **Configure** - Go to areas config screen

### **Interactive Features**

**Tap on area marker:**
- Shows detailed info card
- Displays name, radius, distance, status
- Zooms to that area

**Tap on map:**
- Closes info card

**Pinch/Zoom:**
- Standard map zoom controls

---

## 🎨 Map Screen Layout

```
┌─────────────────────────────────────────────┐
│ 🟢 Inside Notification Area - Alerts Active│ ← Status Banner
├─────────────────────────────────────────────┤
│                                             │
│              🗺️ MAP VIEW                    │ ← Interactive Map
│                                             │
│    ●─────────────●                          │ ← Area Circles
│    │   50 km     │                          │
│    ●─────────────●                          │
│                                             │
│         📍 You                              │ ← Your Location
│                                             │
│  ┌─────────┐                  ┌─────────┐  │
│  │ Legend  │                  │📍 My Loc│  │ ← Legend & Controls
│  │ 🟢Inside│                  │🔄Refresh│  │
│  │ 🔵Outside│                 │⚙️Config │  │
│  └─────────┘                  └─────────┘  │
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │ 📌 Mumbai Coast                       │ │ ← Area Info Card
│  │ Status: ✅ Inside                     │ │   (when tapped)
│  │ Radius: 50.0 km                       │ │
│  │ Distance: 2.5 km away                 │ │
│  └───────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

---

## 💻 Full App.js Integration

```javascript
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import GeofenceMapScreen from './src/screens/GeofenceMapScreen';
import GeofenceConfigScreen from './src/screens/GeofenceConfigScreen';
import AlertsScreen from './src/screens/AlertsScreen';

// Import services
import geofenceService from './src/services/geofenceService';

const Tab = createBottomTabNavigator();

export default function App() {
  const [isInsideArea, setIsInsideArea] = useState(false);

  useEffect(() => {
    // Initialize geofence service
    const init = async () => {
      await geofenceService.initialize();
      
      const status = await geofenceService.getStatus();
      setIsInsideArea(status.isInsideArea);
    };
    
    init();

    // Listen to geofence events
    geofenceService.addListener((event, data) => {
      if (event === 'enteredArea') {
        setIsInsideArea(true);
      } else if (event === 'exitedArea') {
        setIsInsideArea(false);
      }
    });

    return () => {
      geofenceService.cleanup();
    };
  }, []);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#2196F3' },
          headerTintColor: '#fff',
          tabBarActiveTintColor: '#2196F3',
          headerRight: () => (
            <View style={{ marginRight: 16 }}>
              <Text style={{ fontSize: 16 }}>
                {isInsideArea ? '🟢' : '🔴'}
              </Text>
            </View>
          ),
        }}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>🏠</Text>
            )
          }}
        />

        <Tab.Screen 
          name="Map" 
          component={GeofenceMapScreen}
          options={{
            title: 'Areas Map',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>🗺️</Text>
            )
          }}
        />

        <Tab.Screen 
          name="Areas" 
          component={GeofenceConfigScreen}
          options={{
            title: 'Configure Areas',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>📍</Text>
            )
          }}
        />

        <Tab.Screen 
          name="Alerts" 
          component={AlertsScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>⚠️</Text>
            )
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

---

## 🧪 Testing the Map

### **Test 1: View Areas on Map**

```
1. Open app
2. Go to "Map" tab
3. You should see:
   - Your location marker
   - All configured area circles
   - Status banner at top
   - Legend at bottom
```

**Expected:**
- ✅ Map loads with your location
- ✅ Areas displayed as colored circles
- ✅ Status shows correct (inside/outside)

---

### **Test 2: Add Area and See on Map**

```
1. Go to "Areas" tab
2. Add a new area with current location
3. Go back to "Map" tab
4. Refresh if needed
```

**Expected:**
- ✅ New area appears on map
- ✅ Area circle is green (you're inside)
- ✅ Status banner shows "Inside Area"

---

### **Test 3: Interactive Features**

```
1. On map, tap an area marker (📌)
2. Info card appears at bottom
3. Tap elsewhere on map
4. Info card closes
```

**Expected:**
- ✅ Tapping marker shows info
- ✅ Info shows correct details
- ✅ Map zooms to area
- ✅ Tapping map closes info

---

### **Test 4: Navigation**

```
1. Click "⚙️ Configure" button
2. Should navigate to Areas config screen
3. Add/edit an area
4. Come back to map
5. Area updates
```

**Expected:**
- ✅ Navigation works
- ✅ Map updates after config changes
- ✅ No crashes

---

## 🎨 Customization

### **Change Circle Colors**

In `GeofenceMapScreen.js`, modify `getAreaColor()`:

```javascript
const getAreaColor = (area) => {
  if (!area.isActive) return '#999999';     // Gray - change this
  if (isInsideArea(area)) return '#4CAF50'; // Green - change this
  return '#2196F3';                         // Blue - change this
};
```

### **Change Map Type**

```javascript
<MapView
  mapType="hybrid"  // Options: standard, satellite, hybrid, terrain
  // ... other props
/>
```

### **Adjust Circle Transparency**

In `getAreaFillColor()`:

```javascript
return 'rgba(33, 150, 243, 0.2)'; // Last value (0.2) is transparency
```

### **Change Initial Zoom Level**

```javascript
const LATITUDE_DELTA = 0.5;  // Smaller = more zoomed in
```

---

## 🗺️ Map Provider Options

### **Default (Google Maps)**

```javascript
<MapView
  provider={PROVIDER_GOOGLE}
  // ...
/>
```

### **Apple Maps (iOS only)**

```javascript
import { PROVIDER_APPLE } from 'react-native-maps';

<MapView
  provider={Platform.OS === 'ios' ? PROVIDER_APPLE : PROVIDER_GOOGLE}
  // ...
/>
```

### **No Provider (Platform Default)**

```javascript
<MapView
  // No provider prop - uses platform default
  // ...
/>
```

---

## 🐛 Troubleshooting

### **Map Not Loading**

```javascript
// Check if react-native-maps is installed
npm list react-native-maps

// Reinstall if needed
npx expo install react-native-maps

// Clear cache and restart
npx expo start --clear
```

### **Circles Not Appearing**

```javascript
// Check if areas are loaded
console.log('Areas:', areas);

// Check if areas have valid coordinates
areas.forEach(area => {
  console.log(`${area.name}:`, area.latitude, area.longitude, area.radius);
});
```

### **Current Location Not Showing**

```javascript
// Check location permissions
const { status } = await Location.getForegroundPermissionsAsync();
console.log('Location permission:', status);

// Request if needed
if (status !== 'granted') {
  await Location.requestForegroundPermissionsAsync();
}
```

### **Map Performance Issues**

```javascript
// Reduce number of circles or increase updateInterval
// In MapView:
<MapView
  maxZoomLevel={18}  // Limit zoom
  minZoomLevel={5}   // Prevent too much zoom out
  // ...
/>
```

---

## 📊 Map Data Flow

```
User Opens Map Screen
        ↓
Load Current Location ← geofenceService
        ↓
Load Configured Areas ← geofenceService
        ↓
Check Inside/Outside ← geofenceService
        ↓
Render Map with:
  - User location marker
  - Area circles
  - Status banner
  - Controls
        ↓
User Interacts:
  - Tap marker → Show info
  - Use controls → Update view
  - Navigate away/back → Refresh
```

---

## ✅ Features Checklist

Map Screen features:

- [x] Display all configured areas as circles
- [x] Show user's current location
- [x] Color-code areas (inside/outside/inactive)
- [x] Status banner showing current state
- [x] Area info cards on marker tap
- [x] My Location button to center map
- [x] Refresh button to reload data
- [x] Configure button to edit areas
- [x] Legend explaining colors
- [x] Distance calculations
- [x] Auto-fit to show all areas
- [x] Zoom to area on marker tap
- [x] Real-time updates on geofence events

---

## 📱 Screenshots Description

**Main View:**
- Full-screen map showing all notification areas
- Colored circles representing area boundaries
- Current location marker in center
- Status banner at top (green/red)

**With Info Card:**
- Area details card at bottom
- Shows name, radius, distance, status
- Close button (✕) in top right

**Multiple Areas:**
- Multiple overlapping circles
- Each with unique center marker
- Different colors based on status

---

## 🎯 Use Cases

### **Coastal Monitoring**

View all monitored coastal areas on one map:
```
- Mumbai Harbor (50 km)
- Goa Beaches (40 km)
- Chennai Coast (30 km)
```

### **Fisherman Routes**

See notification zones along fishing routes:
```
- Launch area (5 km)
- Fishing grounds (20 km)
- Return harbor (10 km)
```

### **Tourist Safety**

Display all tourist beach areas:
```
- Popular beaches
- Water sports areas
- Safe swimming zones
```

---

## 📚 Additional Resources

**React Native Maps Documentation:**
https://github.com/react-native-maps/react-native-maps

**Expo Maps Guide:**
https://docs.expo.dev/versions/latest/sdk/map-view/

**Google Maps API:**
https://console.cloud.google.com/google/maps-apis/

---

## ✅ Summary

**Created:**
- ✅ `GeofenceMapScreen.js` - Interactive map screen

**Features:**
- ✅ Visual display of notification areas
- ✅ Real-time location tracking
- ✅ Color-coded status indicators
- ✅ Interactive area selection
- ✅ Distance calculations
- ✅ Auto-fitting to areas
- ✅ Navigation integration

**Setup:**
1. Install react-native-maps
2. Update app.json (optional API key)
3. Add to navigation
4. Test!

**The map is ready to use! 🗺️**
