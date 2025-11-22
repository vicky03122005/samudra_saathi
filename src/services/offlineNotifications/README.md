# 🔔 Offline Notification System

## 📁 File Structure

```
src/services/
├── offlineDatabase.js                 ← SQLite database (stores alerts locally)
├── offlineNotificationService.js      ← Push notifications (Expo Notifications)
├── offlineSyncService.js              ← Sync service (online/offline sync)
├── backgroundTaskService.js           ← Background tasks (runs every 15 min)
├── offlineAlertDeliveryService.js     ← Main orchestrator (USE THIS!)
└── offlineNotifications/
    ├── index.js                       ← Easy imports
    └── README.md                      ← This file
```

---

## 🚀 Quick Start

### **1. Import in Your App**

```javascript
// Method 1: Import main service (RECOMMENDED)
import offlineAlertDeliveryService from './services/offlineAlertDeliveryService';

// Method 2: Import from index
import { offlineAlertDelivery } from './services/offlineNotifications';

// Method 3: Import all services
import {
  offlineDatabase,
  offlineNotificationService,
  offlineSyncService,
  backgroundTaskService,
  offlineAlertDeliveryService
} from './services/offlineNotifications';
```

### **2. Initialize in App.js**

```javascript
import React, { useEffect } from 'react';
import offlineAlertDeliveryService from './src/services/offlineAlertDeliveryService';

export default function App() {
  useEffect(() => {
    // Initialize system
    offlineAlertDeliveryService.initialize();
    
    return () => {
      // Cleanup on app close
      offlineAlertDeliveryService.cleanup();
    };
  }, []);

  return (
    // Your app components
  );
}
```

### **3. Send Alerts**

```javascript
// Send a hazard alert
const result = await offlineAlertDeliveryService.createAndDeliverAlert({
  type: 'high_waves',
  severity: 'critical',
  title: 'Dangerous Waves Detected',
  description: 'High waves at Mumbai Harbor',
  location: {
    name: 'Mumbai Harbor',
    latitude: 19.0760,
    longitude: 72.8777
  },
  confidence: 0.92
});

if (result.success) {
  console.log('Alert delivered!');
}
```

---

## 📱 Use Demo Screen

A complete demo screen is available at:
```
src/components/OfflineNotificationDemo.js
```

### **Add to Your Navigation:**

```javascript
import OfflineNotificationDemo from './src/components/OfflineNotificationDemo';

// In your navigator
<Tab.Screen 
  name="Notifications Demo" 
  component={OfflineNotificationDemo} 
/>
```

---

## 🎯 What Each File Does

### **offlineAlertDeliveryService.js** ⭐ MAIN FILE
**Use this for:**
- Creating and sending alerts
- Getting system status
- Running tests
- Everything you need!

**Methods:**
```javascript
await offlineAlertDeliveryService.initialize();
await offlineAlertDeliveryService.createAndDeliverAlert(alert);
await offlineAlertDeliveryService.getSystemStatus();
await offlineAlertDeliveryService.runSystemTest();
```

---

### **offlineDatabase.js** 📦 DATABASE
**Use this for:**
- Direct database operations
- Querying alerts
- Advanced storage needs

**Methods:**
```javascript
await offlineDatabase.saveHazardAlert(alert);
await offlineDatabase.getActiveAlerts();
await offlineDatabase.getStats();
```

---

### **offlineNotificationService.js** 🔔 NOTIFICATIONS
**Use this for:**
- Low-level notification control
- Custom notification handling
- Permission management

**Methods:**
```javascript
await offlineNotificationService.sendHazardAlert(alert);
await offlineNotificationService.processPendingNotifications();
await offlineNotificationService.getNotificationStats();
```

---

### **offlineSyncService.js** 🔄 SYNC
**Use this for:**
- Force syncing
- Checking sync status
- Custom sync logic

**Methods:**
```javascript
await offlineSyncService.syncAll();
await offlineSyncService.forceSyncNow();
const status = offlineSyncService.getSyncStatus();
```

---

### **backgroundTaskService.js** ⏰ BACKGROUND
**Use this for:**
- Background task control
- Location tracking
- Nearby hazard checks

**Methods:**
```javascript
await backgroundTaskService.initialize();
await backgroundTaskService.checkNearbyHazards();
await backgroundTaskService.getBackgroundFetchStatus();
```

---

## 📊 Complete Integration Example

```javascript
// src/screens/HazardDetectionScreen.js
import React, { useState } from 'react';
import { View, Button, Alert } from 'react-native';
import offlineAlertDeliveryService from '../services/offlineAlertDeliveryService';
import workingCNNVerification from '../services/workingCNNVerification';
import * as Location from 'expo-location';

export default function HazardDetectionScreen() {
  const [selectedImage, setSelectedImage] = useState(null);

  const analyzeAndAlert = async () => {
    // 1. Analyze image with CNN
    const cnnResult = await workingCNNVerification.verifyMedia(selectedImage);

    if (cnnResult.accepted && cnnResult.hazard.detected) {
      // 2. Get user location
      const location = await Location.getCurrentPositionAsync();
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      // 3. Create alert
      const alert = {
        type: cnnResult.hazard.type,
        severity: cnnResult.hazard.severity || 'medium',
        title: `${cnnResult.hazard.type} Detected`,
        description: cnnResult.hazard.description,
        location: {
          name: address[0]?.city || 'Current Location',
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        },
        confidence: cnnResult.hazard.confidence,
        is_verified: true,
        source: 'cnn_model'
      };

      // 4. Send alert (this handles everything!)
      const result = await offlineAlertDeliveryService.createAndDeliverAlert(alert);

      // 5. Show confirmation
      if (result.success) {
        Alert.alert(
          '✅ Alert Sent',
          `Status: ${result.delivered ? 'Delivered' : 'Queued'}`
        );
      }
    }
  };

  return (
    <View>
      <Button title="Analyze & Alert" onPress={analyzeAndAlert} />
    </View>
  );
}
```

---

## 🧪 Testing

### **Quick Test:**
```javascript
// Run system test
const results = await offlineAlertDeliveryService.runSystemTest();
console.log(`${results.passed}/${results.total} tests passed`);
```

### **Test Alert:**
```javascript
// Send test alert
await offlineAlertDeliveryService.createAndDeliverAlert({
  type: 'test',
  severity: 'high',
  title: 'Test Alert',
  description: 'Testing offline notification system',
  location: { name: 'Test', latitude: 19.0760, longitude: 72.8777 },
  confidence: 1.0
});
```

---

## 🎯 Key Features

✅ **Works Offline** - Stores data locally, syncs when online  
✅ **Background Tasks** - Runs every 15 minutes, even when app closed  
✅ **Smart Delivery** - Critical = immediate, Medium = queued  
✅ **No Duplicates** - Automatically prevents duplicate alerts  
✅ **Location-Aware** - Alerts for nearby hazards  
✅ **Auto-Sync** - Syncs every 5 minutes when online  
✅ **Built-in Testing** - Test system with one command  
✅ **Production Ready** - Error handling, retry logic, cleanup  

---

## 📚 Documentation

Full documentation available in:
- `OFFLINE_NOTIFICATION_SYSTEM.md` - Complete guide
- `OFFLINE_SYSTEM_INTEGRATION.md` - Setup instructions
- `OFFLINE_NOTIFICATION_IMPLEMENTATION_SUMMARY.md` - Quick reference

---

## 💡 Pro Tips

1. **Always use offlineAlertDeliveryService** - It's the main API
2. **Initialize once in App.js** - Don't initialize in every screen
3. **Let the system handle delivery** - Don't manually manage queues
4. **Use the demo screen** - Great for testing and understanding
5. **Check system status** - Monitor health with getSystemStatus()

---

## ✅ Ready to Use!

The system is **production-ready** and can be integrated into your Expo app immediately!

**Just 3 steps:**
1. Initialize in App.js
2. Send alerts with createAndDeliverAlert()
3. That's it! 🚀
