# 🗺️ Location-Based Offline Notifications - Geofencing Guide

## 📋 Overview

This system activates offline notifications **only when you're in specific geographical areas**. Perfect for coastal monitoring - notifications work when you're near the ocean, and pause when you're inland.

---

## ✨ Key Features

✅ **Area-Based Activation** - Notifications only work in configured areas  
✅ **Multiple Areas** - Set up multiple notification zones  
✅ **Automatic Detection** - App detects when you enter/exit areas  
✅ **Background Monitoring** - Works even when app is closed  
✅ **Permission Management** - Requests permissions at startup  
✅ **Visual Feedback** - Shows if you're inside or outside areas  
✅ **Easy Configuration** - Simple UI to add/edit areas  

---

## 🎯 How It Works

```
┌─────────────────────────────────────────┐
│  App Starts                              │
├─────────────────────────────────────────┤
│  1. Request Location Permissions        │
│  2. Initialize Geofence Service         │
│  3. Load Configured Areas               │
│  4. Check Current Location              │
│  5. Determine if Inside Area            │
└─────────────────────────────────────────┘
         │
         ├─── Inside Area ──────► Initialize Offline Notifications
         │                        Start Background Tasks
         │                        🟢 Notifications Active
         │
         └─── Outside Area ─────► Skip Notification Init
                                  📍 Notifications Paused

┌─────────────────────────────────────────┐
│  Background Monitoring (Geofencing)     │
├─────────────────────────────────────────┤
│  • Monitors user location continuously  │
│  • Triggers events on enter/exit        │
│  • Works even when app is closed        │
└─────────────────────────────────────────┘
```

---

## 🚀 Setup Instructions

### **Step 1: Install Dependencies**

```bash
npm install @react-native-async-storage/async-storage
```

All other dependencies (expo-location, expo-task-manager) are already installed.

### **Step 2: Update app.json**

Add geofencing permissions to your `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow Samudra Saathi to monitor nearby ocean hazards and send safety alerts based on your location, even when the app is closed.",
          "isAndroidBackgroundLocationEnabled": true,
          "isAndroidForegroundServiceEnabled": true
        }
      ]
    ],
    "android": {
      "permissions": [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION",
        "FOREGROUND_SERVICE",
        "FOREGROUND_SERVICE_LOCATION"
      ]
    },
    "ios": {
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "Samudra Saathi needs your location to monitor nearby ocean hazards and send timely safety alerts.",
        "NSLocationAlwaysAndWhenInUseUsageDescription": "Samudra Saathi monitors your location in the background to detect when you enter hazardous coastal areas, ensuring your safety even when the app is closed.",
        "NSLocationAlwaysUsageDescription": "Background location access allows Samudra Saathi to send critical safety alerts about nearby ocean hazards.",
        "UIBackgroundModes": [
          "location",
          "fetch",
          "processing"
        ]
      }
    }
  }
}
```

### **Step 3: Replace App.js**

Replace your existing `App.js` with `App_with_Geofencing.js`:

```bash
# Backup your current App.js
cp App.js App_backup.js

# Use the new App.js with geofencing
cp App_with_Geofencing.js App.js
```

Or manually integrate the geofence initialization from `App_with_Geofencing.js`.

### **Step 4: Run the App**

```bash
npx expo start
```

---

## 📱 Using the Geofence Config Screen

### **Configure Your First Area**

1. **Open the app** and navigate to "Areas" tab
2. **Click the + button** (floating action button)
3. **Fill in the details:**
   - **Name**: e.g., "Mumbai Coast"
   - **Latitude**: e.g., 19.0760
   - **Longitude**: e.g., 72.8777
   - **Radius**: e.g., 50000 (50 km)
4. **Or use current location** - Click "Use Current Location" button
5. **Click "Add Area"**

### **Quick Setup with Current Location**

```
1. Be at the location where you want notifications
2. Open "Areas" tab
3. Click + button
4. Click "📍 Use Current Location"
5. Adjust radius if needed
6. Click "Add Area"
```

### **Manage Areas**

- **Toggle On/Off**: Use the switch to enable/disable an area
- **Delete Area**: Click the 🗑️ button
- **View Distance**: See how far you are from each area
- **Inside Indicator**: Green highlight when inside an area

---

## 🎮 Screen Features

### **Status Section**

Shows your current status:
- **Location**: Your current coordinates
- **Inside Area**: Whether you're in a notification zone
- **Monitoring**: Whether geofence monitoring is active

### **Areas List**

Shows all configured areas with:
- **Name and coordinates**
- **Radius in kilometers**
- **Distance from your location**
- **Active/Inactive status**
- **Inside indicator** (green highlight)

### **Visual Feedback**

```
🟢 Green dot in header: Inside notification area
🔴 Red dot in header: Outside all areas

📍 Icon on area name: You're currently inside this area
📏 Distance indicator: Shows how far away you are
```

---

## 💻 Code Integration

### **Send Alerts Only When Inside Area**

```javascript
import geofenceService from '../services/geofenceService';
import offlineAlertDeliveryService from '../services/offlineAlertDeliveryService';

const sendHazardAlert = async (hazard) => {
  // Check if inside notification area
  const status = await geofenceService.getStatus();
  
  if (!status.isInsideArea) {
    console.log('Outside notification area - alert not sent');
    Alert.alert(
      'Outside Notification Area',
      'You are not in a configured notification area. Alerts will be sent when you enter one.',
      [{ text: 'OK' }]
    );
    return;
  }

  // Inside area - send alert
  const result = await offlineAlertDeliveryService.createAndDeliverAlert({
    type: hazard.type,
    severity: hazard.severity,
    title: hazard.title,
    description: hazard.description,
    location: userLocation,
    confidence: hazard.confidence
  });

  if (result.success) {
    Alert.alert('✅ Alert Sent', 'Hazard alert delivered');
  }
};
```

### **Listen to Geofence Events**

```javascript
useEffect(() => {
  // Listen to area enter/exit events
  const unsubscribe = geofenceService.addListener((event, data) => {
    if (event === 'enteredArea') {
      console.log('Entered notification area!');
      // Update UI
      setIsInsideArea(true);
      
      // Show notification
      Alert.alert(
        '📍 Notification Area',
        'You entered a notification zone. Ocean hazard alerts are now active.',
        [{ text: 'OK' }]
      );
    } else if (event === 'exitedArea') {
      console.log('Exited notification area');
      // Update UI
      setIsInsideArea(false);
      
      Alert.alert(
        '👋 Left Notification Area',
        'You left the notification zone. Alerts will resume when you return.',
        [{ text: 'OK' }]
      );
    }
  });

  return () => unsubscribe();
}, []);
```

### **Get Current Area Status**

```javascript
const checkAreaStatus = async () => {
  const status = await geofenceService.getStatus();
  
  console.log('Is inside area:', status.isInsideArea);
  console.log('Current location:', status.currentLocation);
  console.log('Active areas:', status.activeAreasCount);
  console.log('Is monitoring:', status.isMonitoring);
};
```

---

## 🧪 Testing Guide

### **Test 1: Add Area with Current Location**

```
1. Open app
2. Go to "Areas" tab
3. Click + button
4. Click "Use Current Location"
5. Review auto-filled coordinates
6. Click "Add Area"
7. Expected: Area added, you should be "Inside"
```

**Expected Result:**
- ✅ Area appears in list
- ✅ Green highlight (inside indicator)
- ✅ Status shows "Inside Area: ✅ Yes"
- ✅ Header shows 🟢 green dot

---

### **Test 2: Add Area at Different Location**

```
1. Go to "Areas" tab
2. Click + button
3. Enter coordinates far away (e.g., 0, 0)
4. Set radius: 1000 (1 km)
5. Click "Add Area"
6. Expected: Area added, you should be "Outside"
```

**Expected Result:**
- ✅ Area appears in list
- ✅ Shows distance (e.g., "5000 km away")
- ✅ Status shows "Inside Area: ❌ No"
- ✅ Header shows 🔴 red dot

---

### **Test 3: Simulated Entry (Change Coordinates)**

Since you can't physically move in testing:

```
1. Add an area with your current location
2. Set a small radius (e.g., 100 meters)
3. Delete and re-add with coordinates 1km away
4. Manually trigger location check
5. Expected: Status changes to "Outside"
```

---

### **Test 4: Multiple Areas**

```
1. Add 3 different areas
2. Each at different locations
3. Set different radii
4. Toggle some on/off
5. Check which areas you're inside
```

**Expected Result:**
- ✅ Can add multiple areas
- ✅ Each shows correct distance
- ✅ Inside indicator on relevant areas
- ✅ Toggle works to enable/disable

---

### **Test 5: Background Monitoring**

```
1. Configure an area
2. Start inside the area
3. Close the app completely
4. Move outside the area (or wait for simulated movement)
5. Expected: System detects exit
```

**For Real Testing:**
- Use physical device
- Grant background location permission
- Drive/walk across area boundary
- Should see notification when entering/exiting

---

## 📊 File Structure

```
src/
├── services/
│   ├── geofenceService.js                 ← Geofencing logic
│   ├── offlineAlertDeliveryService.js     ← Notifications (triggered in area)
│   ├── offlineDatabase.js
│   ├── offlineNotificationService.js
│   ├── offlineSyncService.js
│   └── backgroundTaskService.js
│
└── screens/
    ├── GeofenceConfigScreen.js            ← UI to configure areas
    └── (your other screens)

App_with_Geofencing.js                      ← Updated App.js
```

---

## ⚙️ Configuration Options

### **Default Area Settings**

Edit in `geofenceService.js`:

```javascript
// Default areas (line ~80)
this.configuredAreas = [
  {
    id: 'default_1',
    name: 'Mumbai Coastal Area',
    latitude: 19.0760,
    longitude: 72.8777,
    radius: 50000, // 50 km - CHANGE THIS
    isActive: true
  }
];
```

### **Change Default Radius**

```javascript
// In GeofenceConfigScreen.js (line ~30)
const [newArea, setNewArea] = useState({
  name: '',
  latitude: '',
  longitude: '',
  radius: '10000' // Default 10 km - CHANGE THIS
});
```

### **Adjust Monitoring Accuracy**

```javascript
// In geofenceService.js, updateCurrentLocation method
const location = await Location.getCurrentPositionAsync({
  accuracy: Location.Accuracy.Balanced // Options: Low, Balanced, High, Highest
});
```

---

## 🔒 Privacy & Permissions

### **Why Background Location?**

- **Safety**: Monitor hazards even when app is closed
- **Real-time**: Instant alerts when entering danger zones
- **Battery-efficient**: Uses geofencing (not continuous tracking)

### **What's Stored?**

- **Configured areas**: Stored locally in AsyncStorage
- **Current location**: Only checked when needed
- **No tracking**: Location not sent to servers

### **User Control**

- ✅ User configures areas manually
- ✅ User can disable areas
- ✅ User can delete areas anytime
- ✅ Clear visual feedback of status

---

## 💡 Use Cases

### **1. Coastal Safety**

```
Areas: Beaches, harbors, coastal towns
Radius: 5-10 km
Use: Alert fishermen and beachgoers of hazards
```

### **2. Tourist Areas**

```
Areas: Popular beach destinations
Radius: 20-50 km
Use: Notify tourists of ocean conditions
```

### **3. Fishing Communities**

```
Areas: Fishing villages and harbors
Radius: 10-30 km
Use: Alert fishermen before going to sea
```

### **4. Research Areas**

```
Areas: Marine research stations
Radius: 50-100 km
Use: Monitor specific coastal regions
```

---

## 🐛 Troubleshooting

### **Permissions Not Granted**

```javascript
// Check permission status
const { status } = await Location.getForegroundPermissionsAsync();
console.log('Foreground permission:', status);

const { status: bgStatus } = await Location.getBackgroundPermissionsAsync();
console.log('Background permission:', bgStatus);

// Request again if needed
await Location.requestForegroundPermissionsAsync();
await Location.requestBackgroundPermissionsAsync();
```

### **Geofencing Not Working**

```javascript
// Check if geofencing is active
const isActive = await Location.hasStartedGeofencingAsync('SAMUDRA_SAATHI_GEOFENCE');
console.log('Geofencing active:', isActive);

// Restart geofencing
await geofenceService.stopGeofenceMonitoring();
await geofenceService.startGeofenceMonitoring();
```

### **Not Detecting Area Entry**

1. **Check radius**: Make sure it's large enough
2. **Check accuracy**: Use Balanced or High accuracy
3. **Check device**: Geofencing works best on physical devices
4. **Check permissions**: Ensure background location is granted
5. **Force check**: Use "Refresh Status" button

---

## 📈 Performance

### **Battery Impact**

- **Geofencing**: Very low (iOS/Android optimized)
- **Background monitoring**: Minimal (~1-2% per day)
- **Location checks**: Only when needed

### **Network Usage**

- **Configuration**: None (stored locally)
- **Monitoring**: No network required
- **Sync**: Only when inside area and online

### **Storage**

- **Per area**: ~200 bytes
- **100 areas**: ~20 KB
- **Total**: Negligible

---

## ✅ Summary

**Created Files:**
1. ✅ `src/services/geofenceService.js` - Geofencing logic
2. ✅ `src/screens/GeofenceConfigScreen.js` - Configuration UI
3. ✅ `App_with_Geofencing.js` - Updated App.js

**Features:**
- ✅ Location-based notification activation
- ✅ Multiple notification areas
- ✅ Background monitoring with geofencing
- ✅ Permission management at startup
- ✅ Visual status indicators
- ✅ Easy area configuration

**Setup Steps:**
1. Install AsyncStorage
2. Update app.json
3. Replace App.js
4. Run app
5. Configure areas
6. Test!

**The geofencing system is ready to use! 🎉**
