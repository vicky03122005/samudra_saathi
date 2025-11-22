# 🔧 Offline Notification System - Integration Guide

## 📦 Step 1: Install Dependencies

Run this command in your project directory:

```bash
npm install expo-notifications expo-task-manager expo-background-fetch expo-sqlite expo-secure-store @react-native-community/netinfo expo-device expo-location
```

**Dependencies installed:**
- `expo-notifications` - Push notification support
- `expo-task-manager` - Background task management
- `expo-background-fetch` - Background data fetching
- `expo-sqlite` - Local database storage
- `expo-secure-store` - Secure local storage
- `@react-native-community/netinfo` - Network status monitoring
- `expo-device` - Device information
- `expo-location` - Location services

---

## ⚙️ Step 2: Update app.json

Add the following configuration to your `app.json`:

```json
{
  "expo": {
    "name": "Samudra Saathi",
    "slug": "samudra-saathi",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#2196F3",
          "sounds": ["./assets/sounds/alert.wav"],
          "androidMode": "default",
          "androidCollapsedTitle": "#{unread_notifications} new hazard alerts"
        }
      ],
      [
        "expo-background-fetch",
        {
          "fetchInterval": 15
        }
      ],
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow Samudra Saathi to access your location to alert you about nearby ocean hazards."
        }
      ]
    ],
    "android": {
      "package": "com.samudrasaathi.app",
      "permissions": [
        "RECEIVE_BOOT_COMPLETED",
        "WAKE_LOCK",
        "VIBRATE",
        "POST_NOTIFICATIONS",
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION",
        "INTERNET",
        "ACCESS_NETWORK_STATE"
      ],
      "useNextNotificationsApi": true,
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFFFFF"
      }
    },
    "ios": {
      "bundleIdentifier": "com.samudrasaathi.app",
      "supportsTablet": true,
      "infoPlist": {
        "UIBackgroundModes": [
          "location",
          "fetch",
          "processing",
          "remote-notification"
        ],
        "NSLocationWhenInUseUsageDescription": "Samudra Saathi needs your location to alert you about nearby ocean hazards.",
        "NSLocationAlwaysAndWhenInUseUsageDescription": "Samudra Saathi needs background location access to monitor nearby hazards even when the app is closed, ensuring your safety at all times.",
        "NSLocationAlwaysUsageDescription": "Samudra Saathi uses your location in the background to provide timely hazard alerts."
      }
    }
  }
}
```

---

## 🔌 Step 3: Update App.js

Replace or update your `App.js` with the following:

```javascript
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Import offline notification system
import offlineAlertDeliveryService from './src/services/offlineAlertDeliveryService';

// Import your existing screens
import HomeScreen from './src/screens/HomeScreen';
import MapScreen from './src/screens/MapScreen';
import AlertsScreen from './src/screens/AlertsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const [isSystemReady, setIsSystemReady] = useState(false);
  const [systemStatus, setSystemStatus] = useState({
    isOnline: false,
    pendingNotifications: 0
  });

  useEffect(() => {
    initializeOfflineSystem();
    
    return () => {
      // Cleanup on app close
      offlineAlertDeliveryService.cleanup();
    };
  }, []);

  const initializeOfflineSystem = async () => {
    try {
      console.log('🚀 Initializing Offline Notification System...');

      // Initialize the system
      const success = await offlineAlertDeliveryService.initialize();

      if (!success) {
        Alert.alert(
          'System Warning',
          'Some features may not work properly. Please restart the app.',
          [{ text: 'OK' }]
        );
      }

      // Set up event listeners
      offlineAlertDeliveryService.addListener((event, data) => {
        console.log('📡 System event:', event);

        if (event === 'syncCompleted') {
          console.log('✅ Sync completed:', data);
          updateSystemStatus();
        } else if (event === 'networkStatusChanged') {
          console.log(`📡 Network: ${data.isOnline ? 'ONLINE' : 'OFFLINE'}`);
          updateSystemStatus();
        } else if (event === 'statsUpdated') {
          setSystemStatus(prevState => ({
            ...prevState,
            pendingNotifications: data.queuedNotifications
          }));
        }
      });

      // Get initial status
      await updateSystemStatus();

      setIsSystemReady(true);

      // Run system test (optional - remove in production)
      if (__DEV__) {
        setTimeout(() => {
          testSystem();
        }, 3000);
      }
    } catch (error) {
      console.error('❌ Failed to initialize system:', error);
      Alert.alert('Initialization Error', error.message);
      setIsSystemReady(true); // Continue anyway
    }
  };

  const updateSystemStatus = async () => {
    try {
      const status = await offlineAlertDeliveryService.getSystemStatus();
      setSystemStatus({
        isOnline: status.sync.isOnline,
        pendingNotifications: status.database.pendingNotifications,
        activeAlerts: status.database.activeAlerts
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const testSystem = async () => {
    console.log('🧪 Running system test...');
    const results = await offlineAlertDeliveryService.runSystemTest();
    
    if (results.success) {
      console.log(`✅ All tests passed (${results.passed}/${results.total})`);
    } else {
      console.warn(`⚠️ Some tests failed (${results.passed}/${results.total})`);
    }
  };

  if (!isSystemReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Initializing System...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2196F3',
          },
          headerTintColor: '#fff',
          tabBarActiveTintColor: '#2196F3',
        }}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            headerRight: () => (
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>
                  {systemStatus.isOnline ? '🟢' : '🔴'}
                </Text>
              </View>
            )
          }}
        />
        <Tab.Screen name="Map" component={MapScreen} />
        <Tab.Screen name="Alerts" component={AlertsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  statusBadge: {
    marginRight: 16,
  },
  statusText: {
    fontSize: 12,
  },
});
```

---

## 🔗 Step 4: Integrate with CNN Verification

Update your `CNNVerificationScreen.js` to send alerts:

```javascript
import offlineAlertDeliveryService from '../services/offlineAlertDeliveryService';

// After CNN analysis
const handleCNNResult = async (analysisResult) => {
  if (analysisResult.detected && analysisResult.confidence > 0.6) {
    // Create hazard alert
    const alert = {
      type: analysisResult.type,
      severity: analysisResult.severity,
      title: `${analysisResult.type.replace('_', ' ')} Detected`,
      description: analysisResult.description,
      location: {
        name: userLocation?.name || 'Current Location',
        latitude: userLocation?.latitude,
        longitude: userLocation?.longitude
      },
      confidence: analysisResult.confidence,
      is_verified: true,
      source: 'cnn_model',
      metadata: {
        imageUri: selectedImage,
        allPredictions: analysisResult.allPredictions
      }
    };

    // Send alert through offline system
    const result = await offlineAlertDeliveryService.createAndDeliverAlert(alert);

    if (result.success) {
      Alert.alert(
        '✅ Alert Created',
        `Hazard alert has been ${result.delivered ? 'sent' : 'queued'} successfully.`,
        [{ text: 'OK' }]
      );
    }
  }
};
```

---

## 📱 Step 5: Create Alerts Screen (Optional)

Create a new screen to display active alerts:

```javascript
// src/screens/AlertsScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import offlineAlertDeliveryService from '../services/offlineAlertDeliveryService';

export default function AlertsScreen() {
  const [alerts, setAlerts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({});

  useEffect(() => {
    loadAlerts();
    loadStats();
  }, []);

  const loadAlerts = async () => {
    const activeAlerts = await offlineAlertDeliveryService.getActiveAlerts();
    setAlerts(activeAlerts);
  };

  const loadStats = async () => {
    const systemStats = await offlineAlertDeliveryService.getStats();
    setStats(systemStats);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    await loadStats();
    setRefreshing(false);
  };

  const renderAlert = ({ item }) => {
    const severityColors = {
      critical: '#F44336',
      high: '#FF9800',
      medium: '#FFC107',
      low: '#4CAF50'
    };

    return (
      <TouchableOpacity style={styles.alertCard}>
        <View style={[styles.severityBar, { backgroundColor: severityColors[item.severity] }]} />
        <View style={styles.alertContent}>
          <Text style={styles.alertTitle}>{item.title}</Text>
          <Text style={styles.alertDescription}>{item.description}</Text>
          <View style={styles.alertMeta}>
            <Text style={styles.metaText}>
              📍 {item.location_name || 'Unknown location'}
            </Text>
            <Text style={styles.metaText}>
              🕒 {new Date(item.created_at).toLocaleTimeString()}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Active: {stats.activeAlerts || 0} | Pending: {stats.queuedNotifications || 0}
        </Text>
        <Text style={styles.statusText}>
          {stats.isOnline ? '🟢 Online' : '🔴 Offline'}
        </Text>
      </View>
      
      <FlatList
        data={alerts}
        renderItem={renderAlert}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No active alerts</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statsText: {
    fontSize: 14,
    color: '#666',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  severityBar: {
    width: 4,
  },
  alertContent: {
    flex: 1,
    padding: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  alertMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaText: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});
```

---

## 🧪 Step 6: Test the System

### **Quick Test Command**

Add this button to your HomeScreen:

```javascript
import { Button } from 'react-native';
import offlineAlertDeliveryService from '../services/offlineAlertDeliveryService';

// In your component
<Button
  title="🧪 Test System"
  onPress={async () => {
    const results = await offlineAlertDeliveryService.runSystemTest();
    Alert.alert(
      'Test Results',
      `${results.passed}/${results.total} tests passed\n\n` +
      `Database: ${results.results.database ? '✅' : '❌'}\n` +
      `Notifications: ${results.results.notifications ? '✅' : '❌'}\n` +
      `Sync: ${results.results.sync ? '✅' : '❌'}\n` +
      `Background: ${results.results.backgroundTasks ? '✅' : '❌'}\n` +
      `Delivery: ${results.results.alertDelivery ? '✅' : '❌'}`,
      [{ text: 'OK' }]
    );
  }}
/>

<Button
  title="🚨 Send Test Alert"
  onPress={async () => {
    const result = await offlineAlertDeliveryService.createAndDeliverAlert({
      type: 'test',
      severity: 'high',
      title: 'Test Ocean Hazard',
      description: 'This is a test alert to verify the notification system.',
      location: {
        name: 'Test Location',
        latitude: 19.0760,
        longitude: 72.8777
      },
      confidence: 1.0
    });
    
    Alert.alert(
      result.success ? '✅ Success' : '❌ Failed',
      result.success 
        ? `Alert ${result.delivered ? 'delivered' : 'queued'}!`
        : result.error
    );
  }}
/>
```

---

## 📊 Step 7: Monitor System Health

Create a debug/admin screen:

```javascript
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Button } from 'react-native';
import offlineAlertDeliveryService from '../services/offlineAlertDeliveryService';

export default function SystemStatusScreen() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadStatus = async () => {
    const systemStatus = await offlineAlertDeliveryService.getSystemStatus();
    setStatus(systemStatus);
  };

  const handleSync = async () => {
    await offlineAlertDeliveryService.syncNow();
    loadStatus();
  };

  const handleClearData = async () => {
    await offlineAlertDeliveryService.clearAllData();
    loadStatus();
  };

  if (!status) return <Text>Loading...</Text>;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>System Status</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Database</Text>
        <Text>Active Alerts: {status.database.activeAlerts}</Text>
        <Text>Pending Notifications: {status.database.pendingNotifications}</Text>
        <Text>Unsynced Alerts: {status.database.unsyncedAlerts}</Text>
        <Text>Pending Sync Items: {status.database.pendingSyncItems}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Network & Sync</Text>
        <Text>Status: {status.sync.isOnline ? '🟢 Online' : '🔴 Offline'}</Text>
        <Text>Syncing: {status.sync.isSyncing ? 'Yes' : 'No'}</Text>
        <Text>Last Sync: {status.sync.lastSyncTime ? new Date(status.sync.lastSyncTime).toLocaleString() : 'Never'}</Text>
        <Text>Total Synced: {status.sync.stats.totalSynced}</Text>
        <Text>Failed Syncs: {status.sync.stats.failedSyncs}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Background Tasks</Text>
        <Text>Status: {status.backgroundTasks.status}</Text>
        <Text>Registered: {status.backgroundTasks.isRegistered ? 'Yes' : 'No'}</Text>
        <Text>Location Tracking: {status.backgroundTasks.isLocationTrackingEnabled ? 'Yes' : 'No'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Delivery Stats</Text>
        <Text>Total Delivered: {status.delivery.totalDelivered}</Text>
        <Text>Failed Deliveries: {status.delivery.failedDeliveries}</Text>
        <Text>Queued: {status.delivery.queuedNotifications}</Text>
      </View>

      <View style={styles.actions}>
        <Button title="🔄 Force Sync" onPress={handleSync} />
        <Button title="🗑️ Clear Data" onPress={handleClearData} color="#F44336" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#2196F3',
  },
  actions: {
    gap: 12,
    marginTop: 16,
  },
});
```

---

## 📋 Checklist

Before deploying to production:

- [ ] All dependencies installed
- [ ] `app.json` updated with permissions
- [ ] System initialized in `App.js`
- [ ] CNN integration complete
- [ ] Alerts screen created
- [ ] System test passes
- [ ] Online delivery works
- [ ] Offline delivery works
- [ ] Background tasks running
- [ ] Sync working properly
- [ ] No duplicate alerts
- [ ] Location-based alerts working
- [ ] Tested on physical device
- [ ] Tested app kill scenario
- [ ] Tested network transitions

---

## 🎯 Next Steps

1. **Build and test on physical device:**
   ```bash
   expo build:android
   # or
   expo build:ios
   ```

2. **Test background functionality:**
   - Send alerts
   - Close app completely
   - Wait 15-30 minutes
   - Check notifications

3. **Monitor in production:**
   - Add analytics tracking
   - Monitor sync failures
   - Track notification delivery rates
   - Monitor background task execution

---

## ✅ Success Criteria

Your system is working properly if:
- ✅ Notifications appear immediately when online
- ✅ Notifications queue when offline
- ✅ Queued notifications deliver after reconnect
- ✅ Background tasks run every 15 minutes
- ✅ Duplicates are prevented
- ✅ Data syncs to backend
- ✅ No data loss during offline period
- ✅ System survives app restarts

**System is ready for production! 🚀**
