/**
 * Background Task Service
 * Uses Expo TaskManager and BackgroundFetch
 * Runs periodic checks for hazard alerts even when app is in background
 */

import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import * as Location from 'expo-location';
import offlineDatabase from './offlineDatabase';
import offlineNotificationService from './offlineNotificationService';
import offlineSyncService from './offlineSyncService';

// Task names
const BACKGROUND_FETCH_TASK = 'SAMUDRA_SAATHI_BACKGROUND_FETCH';
const LOCATION_TRACKING_TASK = 'SAMUDRA_SAATHI_LOCATION_TRACKING';

class BackgroundTaskService {
  constructor() {
    this.isRegistered = false;
    this.isLocationTrackingEnabled = false;
  }

  /**
   * Initialize background tasks
   */
  async initialize() {
    try {
      console.log('⏰ Initializing background tasks...');

      // Define tasks
      this.defineBackgroundFetchTask();
      this.defineLocationTrackingTask();

      // Register background fetch
      await this.registerBackgroundFetch();

      // Register location tracking (optional)
      // await this.registerLocationTracking();

      console.log('✅ Background tasks initialized');
      return true;
    } catch (error) {
      console.error('❌ Error initializing background tasks:', error);
      return false;
    }
  }

  /**
   * Define background fetch task
   */
  defineBackgroundFetchTask() {
    TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
      try {
        console.log('🔄 Background fetch task running...');

        const now = Date.now();
        
        // 1. Check for pending notifications
        const pendingNotifs = await offlineDatabase.getPendingNotifications();
        console.log(`📬 Found ${pendingNotifs.length} pending notifications`);

        // 2. Process and send notifications
        let processedCount = 0;
        for (const notif of pendingNotifs.slice(0, 5)) { // Process max 5 at a time
          try {
            await offlineNotificationService.sendLocalNotification(notif, notif.id);
            processedCount++;
          } catch (error) {
            console.error('Failed to send notification:', error);
          }
        }

        // 3. Check for nearby hazards (if location available)
        await this.checkNearbyHazards();

        // 4. Sync data if online
        const syncStatus = offlineSyncService.getSyncStatus();
        if (syncStatus.isOnline && !syncStatus.isSyncing) {
          const timeSinceLastSync = now - (syncStatus.lastSyncTime || 0);
          
          // Sync if more than 15 minutes since last sync
          if (timeSinceLastSync > 15 * 60 * 1000) {
            await offlineSyncService.syncAll();
          }
        }

        // 5. Cleanup old data
        const shouldCleanup = Math.random() < 0.1; // 10% chance
        if (shouldCleanup) {
          await offlineDatabase.cleanupOldData();
        }

        console.log(`✅ Background fetch completed (${processedCount} notifications sent)`);

        return BackgroundFetch.BackgroundFetchResult.NewData;
      } catch (error) {
        console.error('❌ Background fetch error:', error);
        return BackgroundFetch.BackgroundFetchResult.Failed;
      }
    });
  }

  /**
   * Define location tracking task
   */
  defineLocationTrackingTask() {
    TaskManager.defineTask(LOCATION_TRACKING_TASK, async ({ data, error }) => {
      if (error) {
        console.error('Location tracking error:', error);
        return;
      }

      if (data) {
        const { locations } = data;
        const location = locations[0];

        if (location) {
          console.log('📍 Background location update:', {
            lat: location.coords.latitude,
            lon: location.coords.longitude
          });

          // Check for nearby hazards
          await this.checkNearbyHazards(location.coords);
        }
      }
    });
  }

  /**
   * Register background fetch
   */
  async registerBackgroundFetch() {
    try {
      // Check if task is already registered
      const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_FETCH_TASK);

      if (isRegistered) {
        console.log('✓ Background fetch already registered');
        this.isRegistered = true;
        return true;
      }

      // Register the task
      await BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
        minimumInterval: 15 * 60, // 15 minutes (minimum allowed by iOS)
        stopOnTerminate: false, // Continue after app is killed
        startOnBoot: true, // Start on device boot (Android)
      });

      this.isRegistered = true;
      console.log('✅ Background fetch registered (interval: 15 minutes)');
      return true;
    } catch (error) {
      console.error('Error registering background fetch:', error);
      return false;
    }
  }

  /**
   * Unregister background fetch
   */
  async unregisterBackgroundFetch() {
    try {
      await BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
      this.isRegistered = false;
      console.log('✓ Background fetch unregistered');
    } catch (error) {
      console.error('Error unregistering background fetch:', error);
    }
  }

  /**
   * Register location tracking
   */
  async registerLocationTracking() {
    try {
      // Request location permissions
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        console.warn('⚠️ Foreground location permission not granted');
        return false;
      }

      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      
      if (backgroundStatus !== 'granted') {
        console.warn('⚠️ Background location permission not granted');
        return false;
      }

      // Check if already tracking
      const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TRACKING_TASK);
      
      if (hasStarted) {
        console.log('✓ Location tracking already active');
        this.isLocationTrackingEnabled = true;
        return true;
      }

      // Start background location tracking
      await Location.startLocationUpdatesAsync(LOCATION_TRACKING_TASK, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 30 * 60 * 1000, // 30 minutes
        distanceInterval: 1000, // 1 km
        foregroundService: {
          notificationTitle: 'Samudra Saathi',
          notificationBody: 'Monitoring ocean hazards in your area',
        },
      });

      this.isLocationTrackingEnabled = true;
      console.log('✅ Background location tracking started');
      return true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return false;
    }
  }

  /**
   * Stop location tracking
   */
  async stopLocationTracking() {
    try {
      const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TRACKING_TASK);
      
      if (hasStarted) {
        await Location.stopLocationUpdatesAsync(LOCATION_TRACKING_TASK);
        this.isLocationTrackingEnabled = false;
        console.log('✓ Location tracking stopped');
      }
    } catch (error) {
      console.error('Error stopping location tracking:', error);
    }
  }

  /**
   * Check for nearby hazards
   */
  async checkNearbyHazards(userLocation = null) {
    try {
      // Get user location if not provided
      if (!userLocation) {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced
          });
          userLocation = location.coords;
        }
      }

      if (!userLocation) {
        console.log('⚠️ No location available for hazard check');
        return;
      }

      // Get active alerts
      const alerts = await offlineDatabase.getActiveAlerts();

      if (alerts.length === 0) {
        console.log('✓ No active hazards');
        return;
      }

      // Check for nearby critical alerts
      const nearbyAlerts = alerts.filter(alert => {
        if (!alert.location) return false;

        // Calculate distance (simple approximation)
        const distance = this.calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          alert.latitude,
          alert.longitude
        );

        // Alert if within 10 km and critical/high severity
        return distance < 10 && (alert.severity === 'critical' || alert.severity === 'high');
      });

      console.log(`🚨 Found ${nearbyAlerts.length} nearby hazards`);

      // Send notification for nearby critical hazards
      for (const alert of nearbyAlerts.slice(0, 3)) { // Max 3 notifications
        await offlineNotificationService.sendHazardAlert({
          id: alert.id,
          type: alert.type,
          severity: alert.severity,
          title: `Nearby: ${alert.title}`,
          description: alert.description,
          location: alert.location,
          confidence: alert.confidence,
          metadata: {
            ...alert.metadata,
            distance: this.calculateDistance(
              userLocation.latitude,
              userLocation.longitude,
              alert.latitude,
              alert.longitude
            ).toFixed(1)
          }
        });
      }
    } catch (error) {
      console.error('Error checking nearby hazards:', error);
    }
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  }

  deg2rad(deg) {
    return deg * (Math.PI / 180);
  }

  /**
   * Get background fetch status
   */
  async getBackgroundFetchStatus() {
    try {
      const status = await BackgroundFetch.getStatusAsync();
      const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_FETCH_TASK);

      const statusMap = {
        [BackgroundFetch.BackgroundFetchStatus.Restricted]: 'Restricted',
        [BackgroundFetch.BackgroundFetchStatus.Denied]: 'Denied',
        [BackgroundFetch.BackgroundFetchStatus.Available]: 'Available',
      };

      return {
        status: statusMap[status] || 'Unknown',
        isRegistered,
        isLocationTrackingEnabled: this.isLocationTrackingEnabled
      };
    } catch (error) {
      console.error('Error getting background fetch status:', error);
      return null;
    }
  }

  /**
   * Test background fetch manually
   */
  async testBackgroundFetch() {
    try {
      console.log('🧪 Testing background fetch...');
      
      // This will trigger the background fetch task immediately
      await BackgroundFetch.setMinimumIntervalAsync(1); // 1 minute for testing
      
      console.log('✓ Background fetch interval set to 1 minute for testing');
      console.log('⏰ Task should run within 1-2 minutes');
      
      return true;
    } catch (error) {
      console.error('Error testing background fetch:', error);
      return false;
    }
  }

  /**
   * Reset background fetch to normal interval
   */
  async resetBackgroundFetchInterval() {
    try {
      await BackgroundFetch.setMinimumIntervalAsync(15 * 60); // 15 minutes
      console.log('✓ Background fetch interval reset to 15 minutes');
    } catch (error) {
      console.error('Error resetting interval:', error);
    }
  }

  /**
   * Cleanup
   */
  async cleanup() {
    await this.unregisterBackgroundFetch();
    await this.stopLocationTracking();
    console.log('✓ Background tasks cleaned up');
  }
}

export default new BackgroundTaskService();
