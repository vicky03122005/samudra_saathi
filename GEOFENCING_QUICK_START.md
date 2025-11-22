# 🗺️ Geofencing Quick Start Guide

## ✅ What Was Created

I've added **location-based offline notifications** to your app. Notifications only work when you're in specific geographical areas (e.g., near the coast).

---

## 📁 New Files

### **1. Geofencing Service**
```
src/services/geofenceService.js
```
- Manages location-based notification activation
- Monitors when you enter/exit configured areas
- Works in background even when app is closed

### **2. Configuration Screen**
```
src/screens/GeofenceConfigScreen.js
```
- User-friendly UI to add/manage areas
- Shows current location and status
- Visual indicators for inside/outside areas

### **3. Updated App Template**
```
App_with_Geofencing.js
```
- Requests permissions at startup
- Initializes geofence service
- Shows status in header (🟢/🔴)

---

## 🚀 Setup (5 Minutes)

### **Step 1: Install Dependency**

```bash
npm install @react-native-async-storage/async-storage
```

### **Step 2: Update app.json**

Add this to your `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow Samudra Saathi to monitor nearby ocean hazards.",
          "isAndroidBackgroundLocationEnabled": true
        }
      ]
    ]
  }
}
```

### **Step 3: Update App.js**

**Option A: Replace completely**
```bash
# Backup current App.js
cp App.js App_backup.js

# Use new App.js
cp App_with_Geofencing.js App.js
```

**Option B: Add to your existing App.js**

Add this to your existing `App.js`:

```javascript
import geofenceService from './src/services/geofenceService';
import GeofenceConfigScreen from './src/screens/GeofenceConfigScreen';

// In your useEffect
useEffect(() => {
  const initGeofencing = async () => {
    await geofenceService.initialize();
  };
  initGeofencing();
}, []);

// Add to your Tab.Navigator
<Tab.Screen 
  name="Areas" 
  component={GeofenceConfigScreen}
  options={{ title: 'Notification Areas' }}
/>
```

### **Step 4: Run the App**

```bash
npx expo start
```

---

## 📱 How to Use

### **Configure Your First Area**

1. **Open the app**
2. **Navigate to "Areas" tab**
3. **Click the + button** (bottom right)
4. **Click "📍 Use Current Location"**
5. **Adjust radius if needed** (default: 10 km)
6. **Click "Add Area"**

**Done!** Notifications will now only work when you're in this area.

---

## 🎯 How It Works

```
Start App
    ↓
Request Location Permissions ← User approves
    ↓
Load Configured Areas (you add these)
    ↓
Check Current Location
    ↓
Inside Area? ──YES──► Activate Notifications 🟢
    │
    NO
    ↓
Notifications Paused 🔴
```

### **Background Monitoring**

The app monitors your location in the background:
- **Enter area** → Notifications activate automatically
- **Exit area** → Notifications pause
- **Works when app is closed** ✅

---

## 🎮 User Experience

### **Visual Indicators**

**Header Status:**
- 🟢 **Green dot** = Inside notification area (notifications active)
- 🔴 **Red dot** = Outside area (notifications paused)

**In Areas List:**
- **Green highlight** = You're currently inside this area
- **Distance shown** = "5.2 km away" or "✅ Inside (0.8 km away)"
- **Toggle switch** = Enable/disable area

### **User Flow**

```
1. User opens app → Permission request appears
2. User grants location → App checks current position
3. User goes to "Areas" tab → Sees status
4. User adds area → Notifications activate if inside
5. User leaves area → Alert: "Left notification area"
6. User enters area → Alert: "Entered notification area"
```

---

## 💻 Integration with CNN Detection

Update your `CNNVerificationScreen.js`:

```javascript
import geofenceService from '../services/geofenceService';
import offlineAlertDeliveryService from '../services/offlineAlertDeliveryService';

const handleHazardDetected = async (cnnResult) => {
  // Check if inside notification area
  const status = await geofenceService.getStatus();
  
  if (!status.isInsideArea) {
    Alert.alert(
      'Outside Notification Area',
      'You are not in a configured notification area. Please add your current location in the Areas tab.',
      [{ text: 'OK' }]
    );
    return;
  }

  // Inside area - send alert
  const alert = {
    type: cnnResult.hazard.type,
    severity: cnnResult.hazard.severity,
    title: `${cnnResult.hazard.type} Detected`,
    description: cnnResult.hazard.description,
    location: userLocation,
    confidence: cnnResult.hazard.confidence,
    source: 'cnn_model'
  };

  const result = await offlineAlertDeliveryService.createAndDeliverAlert(alert);
  
  if (result.success) {
    Alert.alert('✅ Alert Sent', 'Hazard alert delivered');
  }
};
```

---

## 🧪 Quick Test

### **Test Area Setup:**

1. **Open "Areas" tab**
2. **Click + button**
3. **Click "📍 Use Current Location"**
4. **Set radius: 50000** (50 km - large area for testing)
5. **Click "Add Area"**
6. **Check status:** Should show "Inside Area: ✅ Yes"
7. **Check header:** Should show 🟢 green dot

### **Test Notification:**

1. **Go to any screen that sends alerts** (e.g., CNN Detection)
2. **Trigger an alert**
3. **Expected:** Alert is sent and notification appears
4. **Disable the area** (toggle switch)
5. **Try sending alert again**
6. **Expected:** Alert should be prevented or queued

---

## 📊 Example Areas

### **For Mumbai Coastal Monitoring:**

```
Area Name: Mumbai Coast
Latitude: 19.0760
Longitude: 72.8777
Radius: 50000 (50 km)
```

### **For Chennai Beaches:**

```
Area Name: Chennai Beaches
Latitude: 13.0827
Longitude: 80.2707
Radius: 30000 (30 km)
```

### **For Goa Tourism:**

```
Area Name: Goa Beaches
Latitude: 15.2993
Longitude: 74.1240
Radius: 40000 (40 km)
```

---

## 🎨 Customization

### **Change Default Radius**

In `GeofenceConfigScreen.js`, line ~30:

```javascript
const [newArea, setNewArea] = useState({
  name: '',
  latitude: '',
  longitude: '',
  radius: '50000' // Change this default (in meters)
});
```

### **Change Default Area**

In `geofenceService.js`, line ~80:

```javascript
this.configuredAreas = [
  {
    id: 'default_1',
    name: 'Your Area Name',      // Change this
    latitude: 19.0760,            // Change this
    longitude: 72.8777,           // Change this
    radius: 50000,                // Change this
    isActive: true
  }
];
```

---

## ✅ Features Summary

| Feature | Status |
|---------|--------|
| Permission request at startup | ✅ |
| Add custom notification areas | ✅ |
| Use current location | ✅ |
| Multiple areas support | ✅ |
| Background monitoring | ✅ |
| Enter/exit notifications | ✅ |
| Visual status indicators | ✅ |
| Toggle areas on/off | ✅ |
| Distance calculation | ✅ |
| Works when app closed | ✅ |

---

## 📞 Commands to Run

```bash
# 1. Install dependency
npm install @react-native-async-storage/async-storage

# 2. Update app.json (manual)

# 3. Update App.js (manual or copy)
cp App_with_Geofencing.js App.js

# 4. Run the app
npx expo start

# 5. Test on device
# Scan QR code with Expo Go app
```

---

## 🎉 You're Done!

**What you have now:**
- ✅ Location-based notification activation
- ✅ User can configure notification areas
- ✅ Background monitoring with geofencing
- ✅ Visual feedback (🟢/🔴 indicators)
- ✅ Automatic enter/exit detection

**Next steps:**
1. Run the app
2. Grant location permissions
3. Go to "Areas" tab
4. Add your first area
5. Test it!

**Read `GEOFENCING_GUIDE.md` for complete documentation.**

---

## 💡 Key Points

1. **Permissions are required** - App requests at startup
2. **Areas are local** - Stored on device (not server)
3. **Multiple areas work** - Can overlap, all active
4. **Background works** - Monitors even when closed
5. **User control** - User adds/removes areas

**The system is ready to use! 🚀**
