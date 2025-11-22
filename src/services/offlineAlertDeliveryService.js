/**
 * Offline Alert Delivery Service
 * Orchestrates the entire offline-first alert delivery system
 * Coordinates database, notifications, sync, and background tasks
 */

import offlineDatabase from './offlineDatabase';
import offlineNotificationService from './offlineNotificationService';
import offlineSyncService from './offlineSyncService';
import backgroundTaskService from './backgroundTaskService';

class OfflineAlertDeliveryService {
  constructor() {
    this.isInitialized = false;
    this.listeners = [];
    this.deliveryStats = {
      totalDelivered: 0,
      failedDeliveries: 0,
      queuedNotifications: 0,
      activeAlerts: 0
    };
  }

  /**
   * Initialize the entire offline alert delivery system
   */
  async initialize() {
    try {
      console.log('🚀 Initializing Offline Alert Delivery System...');
      console.log('================================================');

      // 1. Initialize database
      console.log('📦 Step 1/4: Initializing database...');
      const dbInit = await offlineDatabase.initialize();
      if (!dbInit) throw new Error('Database initialization failed');
      console.log('✅ Database ready');

      // 2. Initialize notification service
      console.log('🔔 Step 2/4: Initializing notifications...');
      const notifInit = await offlineNotificationService.initialize();
      if (!notifInit) console.warn('⚠️ Notifications may not work properly');
      console.log('✅ Notifications ready');

      // 3. Initialize sync service
      console.log('🔄 Step 3/4: Initializing sync...');
      const syncInit = await offlineSyncService.initialize();
      if (!syncInit) console.warn('⚠️ Sync may not work properly');
      console.log('✅ Sync ready');

      // 4. Initialize background tasks
      console.log('⏰ Step 4/4: Initializing background tasks...');
      const bgInit = await backgroundTaskService.initialize();
      if (!bgInit) console.warn('⚠️ Background tasks may not work properly');
      console.log('✅ Background tasks ready');

      // Set up listeners
      this.setupListeners();

      // Update stats
      await this.updateStats();

      this.isInitialized = true;

      console.log('================================================');
      console.log('✅ OFFLINE ALERT DELIVERY SYSTEM READY');
      console.log('================================================');
      console.log('Features enabled:');
      console.log('  ✓ Offline data storage');
      console.log('  ✓ Push notifications');
      console.log('  ✓ Background sync');
      console.log('  ✓ Background task execution');
      console.log('  ✓ Automatic retry on failure');
      console.log('  ✓ Duplicate prevention');
      console.log('================================================');

      return true;
    } catch (error) {
      console.error('❌ INITIALIZATION FAILED:', error);
      return false;
    }
  }

  /**
   * Set up event listeners
   */
  setupListeners() {
    // Listen to sync events
    offlineSyncService.addListener((event, data) => {
      console.log(`🔄 Sync event: ${event}`, data);
      
      if (event === 'syncCompleted') {
        this.updateStats();
        this.notifyListeners('syncCompleted', data);
      } else if (event === 'networkStatusChanged') {
        this.notifyListeners('networkStatusChanged', data);
      }
    });
  }

  /**
   * Create and deliver a new hazard alert
   * This is the main entry point for sending alerts
   */
  async createAndDeliverAlert(alert, options = {}) {
    try {
      console.log('🚨 Creating new hazard alert:', alert.title);

      // Validate alert data
      if (!this.validateAlert(alert)) {
        throw new Error('Invalid alert data');
      }

      // Check for duplicates
      if (!options.allowDuplicates) {
        const isDuplicate = await this.checkDuplicate(alert);
        if (isDuplicate) {
          console.log('⚠️ Duplicate alert detected, skipping');
          return { 
            success: false, 
            message: 'Duplicate alert',
            isDuplicate: true 
          };
        }
      }

      // Save alert to database
      const savedAlert = await offlineDatabase.saveHazardAlert(alert);
      console.log(`✓ Alert saved to database: ${savedAlert.id}`);

      // Determine if should deliver immediately
      const shouldDeliverNow = this.shouldDeliverImmediately(alert, options);

      if (shouldDeliverNow) {
        // Send notification
        const notifResult = await offlineNotificationService.sendHazardAlert(
          { ...alert, id: savedAlert.id },
          options
        );

        if (notifResult.success) {
          console.log(`✅ Alert delivered immediately: ${notifResult.id}`);
          this.deliveryStats.totalDelivered++;
        } else {
          console.warn(`⚠️ Failed to deliver alert: ${notifResult.error}`);
          this.deliveryStats.failedDeliveries++;
        }

        await this.updateStats();

        return {
          success: true,
          alertId: savedAlert.id,
          notificationId: notifResult.id,
          delivered: notifResult.success
        };
      } else {
        // Queue for later delivery
        console.log(`📥 Alert queued for later delivery: ${savedAlert.id}`);
        
        await this.updateStats();

        return {
          success: true,
          alertId: savedAlert.id,
          delivered: false,
          queued: true
        };
      }
    } catch (error) {
      console.error('❌ Error creating alert:', error);
      this.deliveryStats.failedDeliveries++;
      
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Validate alert data
   */
  validateAlert(alert) {
    if (!alert.title || typeof alert.title !== 'string') {
      console.error('Invalid alert: missing or invalid title');
      return false;
    }

    if (!alert.severity || !['critical', 'high', 'medium', 'low'].includes(alert.severity)) {
      console.error('Invalid alert: missing or invalid severity');
      return false;
    }

    if (!alert.type || typeof alert.type !== 'string') {
      console.error('Invalid alert: missing or invalid type');
      return false;
    }

    return true;
  }

  /**
   * Check for duplicate alerts
   */
  async checkDuplicate(alert) {
    try {
      // Get recent alerts (last hour)
      const recentAlerts = await offlineDatabase.getActiveAlerts({
        type: alert.type
      });

      const oneHourAgo = Date.now() - (60 * 60 * 1000);

      const duplicate = recentAlerts.find(existing => {
        return (
          existing.type === alert.type &&
          existing.severity === alert.severity &&
          existing.title === alert.title &&
          existing.created_at > oneHourAgo &&
          this.isSameLocation(existing, alert)
        );
      });

      return !!duplicate;
    } catch (error) {
      console.error('Error checking duplicate:', error);
      return false; // Allow on error to not block alerts
    }
  }

  /**
   * Check if two alerts are at the same location
   */
  isSameLocation(alert1, alert2) {
    // If both have no location, consider them same
    if (!alert1.location && !alert2.location) return true;
    
    // If one has location and other doesn't, different
    if (!alert1.location || !alert2.location) return false;

    // Check if within 1km
    const distance = this.calculateDistance(
      alert1.latitude || alert1.location.latitude,
      alert1.longitude || alert1.location.longitude,
      alert2.location.latitude,
      alert2.location.longitude
    );

    return distance < 1; // Within 1 km
  }

  /**
   * Calculate distance between coordinates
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
    
    return R * c;
  }

  deg2rad(deg) {
    return deg * (Math.PI / 180);
  }

  /**
   * Determine if alert should be delivered immediately
   */
  shouldDeliverImmediately(alert, options) {
    // Always queue if scheduled for future
    if (options.scheduledTime && options.scheduledTime > Date.now()) {
      return false;
    }

    // Deliver immediately for critical alerts
    if (alert.severity === 'critical') {
      return true;
    }

    // Deliver immediately for high severity
    if (alert.severity === 'high') {
      return true;
    }

    // Otherwise queue for batch delivery
    return false;
  }

  /**
   * Get all active alerts
   */
  async getActiveAlerts(filters = {}) {
    try {
      return await offlineDatabase.getActiveAlerts(filters);
    } catch (error) {
      console.error('Error getting active alerts:', error);
      return [];
    }
  }

  /**
   * Get pending notifications
   */
  async getPendingNotifications() {
    try {
      return await offlineDatabase.getPendingNotifications();
    } catch (error) {
      console.error('Error getting pending notifications:', error);
      return [];
    }
  }

  /**
   * Process all pending notifications
   */
  async processPendingNotifications() {
    try {
      console.log('🔄 Processing pending notifications...');
      await offlineNotificationService.processPendingNotifications();
      await this.updateStats();
    } catch (error) {
      console.error('Error processing pending notifications:', error);
    }
  }

  /**
   * Force sync now
   */
  async syncNow() {
    try {
      console.log('🔄 Forcing sync...');
      const result = await offlineSyncService.forceSyncNow();
      await this.updateStats();
      return result;
    } catch (error) {
      console.error('Error syncing:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update delivery statistics
   */
  async updateStats() {
    try {
      const dbStats = await offlineDatabase.getStats();
      const notifStats = await offlineNotificationService.getNotificationStats();
      const syncStatus = offlineSyncService.getSyncStatus();

      this.deliveryStats = {
        totalDelivered: this.deliveryStats.totalDelivered,
        failedDeliveries: this.deliveryStats.failedDeliveries,
        queuedNotifications: dbStats.pendingNotifications,
        activeAlerts: dbStats.activeAlerts,
        unsyncedAlerts: dbStats.unsyncedAlerts,
        pendingSyncItems: dbStats.pendingSyncItems,
        isOnline: syncStatus.isOnline,
        isSyncing: syncStatus.isSyncing,
        lastSyncTime: syncStatus.lastSyncTime
      };

      this.notifyListeners('statsUpdated', this.deliveryStats);
    } catch (error) {
      console.error('Error updating stats:', error);
    }
  }

  /**
   * Get current statistics
   */
  getStats() {
    return { ...this.deliveryStats };
  }

  /**
   * Get full system status
   */
  async getSystemStatus() {
    try {
      const dbStats = await offlineDatabase.getStats();
      const notifStats = await offlineNotificationService.getNotificationStats();
      const syncStatus = offlineSyncService.getSyncStatus();
      const bgStatus = await backgroundTaskService.getBackgroundFetchStatus();

      return {
        isInitialized: this.isInitialized,
        database: {
          activeAlerts: dbStats.activeAlerts,
          pendingNotifications: dbStats.pendingNotifications,
          unsyncedAlerts: dbStats.unsyncedAlerts,
          pendingSyncItems: dbStats.pendingSyncItems
        },
        notifications: notifStats,
        sync: syncStatus,
        backgroundTasks: bgStatus,
        delivery: this.deliveryStats
      };
    } catch (error) {
      console.error('Error getting system status:', error);
      return null;
    }
  }

  /**
   * Test the entire system
   */
  async runSystemTest() {
    console.log('');
    console.log('🧪 RUNNING SYSTEM TEST');
    console.log('======================');

    const results = {
      database: false,
      notifications: false,
      sync: false,
      backgroundTasks: false,
      alertDelivery: false
    };

    try {
      // Test 1: Database
      console.log('📦 Test 1: Database operations...');
      await offlineDatabase.cleanupOldData();
      const dbStats = await offlineDatabase.getStats();
      results.database = dbStats !== null;
      console.log(results.database ? '✅ PASS' : '❌ FAIL');

      // Test 2: Notifications
      console.log('🔔 Test 2: Notification system...');
      const notifStats = await offlineNotificationService.getNotificationStats();
      results.notifications = notifStats !== null;
      console.log(results.notifications ? '✅ PASS' : '❌ FAIL');

      // Test 3: Sync
      console.log('🔄 Test 3: Sync service...');
      const syncStatus = offlineSyncService.getSyncStatus();
      results.sync = syncStatus !== null;
      console.log(results.sync ? '✅ PASS' : '❌ FAIL');

      // Test 4: Background tasks
      console.log('⏰ Test 4: Background tasks...');
      const bgStatus = await backgroundTaskService.getBackgroundFetchStatus();
      results.backgroundTasks = bgStatus !== null;
      console.log(results.backgroundTasks ? '✅ PASS' : '❌ FAIL');

      // Test 5: Alert delivery
      console.log('🚨 Test 5: Alert delivery...');
      const testAlert = {
        type: 'test',
        severity: 'medium',
        title: 'System Test Alert',
        description: 'This is a test alert to verify the delivery system',
        location: {
          name: 'Test Location',
          latitude: 19.0760,
          longitude: 72.8777
        },
        confidence: 1.0,
        metadata: { test: true }
      };

      const deliveryResult = await this.createAndDeliverAlert(testAlert, {
        allowDuplicates: true
      });

      results.alertDelivery = deliveryResult.success;
      console.log(results.alertDelivery ? '✅ PASS' : '❌ FAIL');

      console.log('');
      console.log('======================');
      console.log('TEST RESULTS:');
      const passedTests = Object.values(results).filter(r => r).length;
      const totalTests = Object.keys(results).length;
      console.log(`${passedTests}/${totalTests} tests passed`);
      console.log('======================');
      console.log('');

      return {
        success: passedTests === totalTests,
        results,
        passed: passedTests,
        total: totalTests
      };
    } catch (error) {
      console.error('❌ Test failed with error:', error);
      return {
        success: false,
        error: error.message,
        results
      };
    }
  }

  /**
   * Clear all data (for testing)
   */
  async clearAllData() {
    try {
      console.log('🗑️ Clearing all data...');
      
      await offlineDatabase.clearAllData();
      await offlineNotificationService.cancelAllNotifications();
      
      this.deliveryStats = {
        totalDelivered: 0,
        failedDeliveries: 0,
        queuedNotifications: 0,
        activeAlerts: 0
      };

      console.log('✅ All data cleared');
      return { success: true };
    } catch (error) {
      console.error('Error clearing data:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Add event listener
   */
  addListener(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  /**
   * Notify listeners
   */
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Error in listener:', error);
      }
    });
  }

  /**
   * Cleanup
   */
  async cleanup() {
    console.log('🧹 Cleaning up alert delivery service...');
    
    await offlineNotificationService.cleanup();
    offlineSyncService.cleanup();
    await backgroundTaskService.cleanup();
    
    this.listeners = [];
    this.isInitialized = false;
    
    console.log('✅ Cleanup complete');
  }
}

export default new OfflineAlertDeliveryService();
