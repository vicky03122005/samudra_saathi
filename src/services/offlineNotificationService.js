/**
 * Offline Notification Service
 * Handles push notifications with offline support
 * Uses Expo Notifications API
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform, Alert } from 'react-native';
import offlineDatabase from './offlineDatabase';
import NetInfo from '@react-native-community/netinfo';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const { data } = notification.request.content;
    
    // Determine if notification should show based on priority
    const priority = data?.priority || 'default';
    
    return {
      shouldShowAlert: true,
      shouldPlaySound: priority === 'high' || priority === 'critical',
      shouldSetBadge: true,
      priority: priority === 'critical' 
        ? Notifications.AndroidNotificationPriority.MAX
        : priority === 'high'
        ? Notifications.AndroidNotificationPriority.HIGH
        : Notifications.AndroidNotificationPriority.DEFAULT,
    };
  },
});

class OfflineNotificationService {
  constructor() {
    this.expoPushToken = null;
    this.notificationListener = null;
    this.responseListener = null;
    this.isInitialized = false;
    this.isOnline = true;
    this.processingQueue = false;
  }

  /**
   * Initialize notification service
   */
  async initialize() {
    try {
      console.log('🔔 Initializing offline notification service...');

      // Initialize database
      await offlineDatabase.initialize();

      // Request permissions
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        console.warn('⚠️ Notification permissions not granted');
        return false;
      }

      // Get push token (if on physical device)
      if (Device.isDevice) {
        await this.registerForPushNotifications();
      }

      // Set up listeners
      this.setupNotificationListeners();

      // Monitor network status
      this.setupNetworkMonitoring();

      // Set up notification categories
      await this.setupNotificationCategories();

      // Process any pending notifications
      await this.processPendingNotifications();

      this.isInitialized = true;
      console.log('✅ Offline notification service initialized');
      return true;
    } catch (error) {
      console.error('❌ Error initializing notification service:', error);
      return false;
    }
  }

  /**
   * Request notification permissions
   */
  async requestPermissions() {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        Alert.alert(
          'Notifications Disabled',
          'Please enable notifications to receive ocean hazard alerts.',
          [{ text: 'OK' }]
        );
        return false;
      }

      console.log('✓ Notification permissions granted');
      return true;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  /**
   * Register for push notifications and get Expo Push Token
   */
  async registerForPushNotifications() {
    try {
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: 'your-expo-project-id', // Replace with your project ID
      });

      this.expoPushToken = token.data;
      console.log('✓ Expo Push Token:', this.expoPushToken);

      // Save token to database or send to backend
      await this.saveExpoPushToken(this.expoPushToken);

      return this.expoPushToken;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  }

  /**
   * Save Expo Push Token
   */
  async saveExpoPushToken(token) {
    try {
      // Save to local storage for backup
      await offlineDatabase.db?.transaction((tx) => {
        tx.executeSql(
          `INSERT OR REPLACE INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)`,
          ['expo_push_token', token, Date.now()]
        );
      });

      // Add to sync queue to send to backend when online
      if (this.isOnline) {
        await offlineDatabase.addToSyncQueue(
          'device_token',
          token,
          'register',
          { token, platform: Platform.OS }
        );
      }
    } catch (error) {
      console.error('Error saving push token:', error);
    }
  }

  /**
   * Set up notification categories for iOS
   */
  async setupNotificationCategories() {
    try {
      await Notifications.setNotificationCategoryAsync('hazard_alert', [
        {
          identifier: 'view_details',
          buttonTitle: 'View Details',
          options: {
            opensAppToForeground: true,
          },
        },
        {
          identifier: 'dismiss',
          buttonTitle: 'Dismiss',
          options: {
            opensAppToForeground: false,
          },
        },
      ]);

      await Notifications.setNotificationCategoryAsync('critical_alert', [
        {
          identifier: 'emergency_call',
          buttonTitle: 'Call Emergency',
          options: {
            opensAppToForeground: true,
          },
        },
        {
          identifier: 'view_map',
          buttonTitle: 'View Map',
          options: {
            opensAppToForeground: true,
          },
        },
        {
          identifier: 'dismiss',
          buttonTitle: 'Dismiss',
          options: {
            opensAppToForeground: false,
          },
        },
      ]);

      console.log('✓ Notification categories configured');
    } catch (error) {
      console.error('Error setting up categories:', error);
    }
  }

  /**
   * Set up notification listeners
   */
  setupNotificationListeners() {
    // Listener for notifications received while app is foregrounded
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('📬 Notification received:', notification);
        this.handleNotificationReceived(notification);
      }
    );

    // Listener for user interactions with notifications
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('👆 Notification tapped:', response);
        this.handleNotificationResponse(response);
      }
    );
  }

  /**
   * Handle notification received
   */
  async handleNotificationReceived(notification) {
    const { request } = notification;
    const { content, identifier } = request;

    // Log notification delivery
    if (content.data?.notificationId) {
      await offlineDatabase.markNotificationDelivered(content.data.notificationId);
    }

    // Track in analytics
    console.log(`✓ Notification delivered: ${content.title}`);
  }

  /**
   * Handle notification response (user tap)
   */
  async handleNotificationResponse(response) {
    const { notification, actionIdentifier } = response;
    const { data } = notification.request.content;

    // Handle different action identifiers
    switch (actionIdentifier) {
      case 'view_details':
        // Navigate to hazard details
        console.log('Navigate to details:', data.alertId);
        break;

      case 'emergency_call':
        // Initiate emergency call
        console.log('Emergency call initiated');
        break;

      case 'view_map':
        // Navigate to map
        console.log('Navigate to map:', data.location);
        break;

      case 'dismiss':
        // Just dismiss
        console.log('Notification dismissed');
        break;

      default:
        // Default tap action - navigate to alerts screen
        console.log('Default notification tap');
        break;
    }

    // Track user action
    await offlineDatabase.db?.transaction((tx) => {
      tx.executeSql(
        `INSERT INTO user_actions (id, action_type, entity_id, data, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [
          `action_${Date.now()}`,
          'notification_tap',
          data.alertId,
          JSON.stringify({ actionIdentifier }),
          Date.now()
        ]
      );
    });
  }

  /**
   * Set up network monitoring
   */
  setupNetworkMonitoring() {
    NetInfo.addEventListener((state) => {
      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected && state.isInternetReachable;

      console.log(`📡 Network status: ${this.isOnline ? 'ONLINE' : 'OFFLINE'}`);

      // If just came online, trigger sync
      if (!wasOnline && this.isOnline) {
        console.log('🔄 Connection restored, triggering sync...');
        this.processPendingNotifications();
      }
    });
  }

  /**
   * Send hazard alert notification
   */
  async sendHazardAlert(alert, options = {}) {
    try {
      console.log('🚨 Sending hazard alert:', alert.title);

      // Save alert to database first
      const savedAlert = await offlineDatabase.saveHazardAlert(alert);

      // Determine priority based on severity
      const priority = this.getPriorityFromSeverity(alert.severity);

      // Create notification content
      const notification = {
        alert_id: savedAlert.id,
        title: this.formatAlertTitle(alert),
        body: alert.description || alert.title,
        data: {
          alertId: savedAlert.id,
          type: 'hazard_alert',
          severity: alert.severity,
          location: alert.location,
          ...alert.metadata
        },
        priority: priority,
        scheduled_time: options.scheduledTime || Date.now()
      };

      // Queue notification
      const queuedNotif = await offlineDatabase.queueNotification(notification);

      // Try to send immediately if online
      if (this.isOnline && !options.scheduledTime) {
        await this.sendLocalNotification(notification, queuedNotif.id);
      } else {
        console.log(`📥 Notification queued for later delivery: ${queuedNotif.id}`);
      }

      return { success: true, id: queuedNotif.id, alertId: savedAlert.id };
    } catch (error) {
      console.error('Error sending hazard alert:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send local notification
   */
  async sendLocalNotification(notification, notificationId) {
    try {
      const { title, body, data, priority } = notification;

      // Determine notification category
      const categoryIdentifier = priority === 'critical' 
        ? 'critical_alert' 
        : 'hazard_alert';

      // Schedule notification
      const notifId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            ...data,
            notificationId
          },
          sound: priority === 'critical' || priority === 'high',
          priority: this.getAndroidPriority(priority),
          categoryIdentifier,
          badge: 1,
        },
        trigger: notification.scheduled_time > Date.now() 
          ? { date: new Date(notification.scheduled_time) }
          : null, // Send immediately
      });

      // Mark as delivered
      await offlineDatabase.markNotificationDelivered(notificationId);

      console.log(`✓ Local notification sent: ${notifId}`);
      return notifId;
    } catch (error) {
      console.error('Error sending local notification:', error);
      
      // Increment failed attempts
      await offlineDatabase.incrementNotificationFailedAttempts(notificationId);
      
      throw error;
    }
  }

  /**
   * Process pending notifications from queue
   */
  async processPendingNotifications() {
    if (this.processingQueue) {
      console.log('⏳ Already processing notification queue');
      return;
    }

    try {
      this.processingQueue = true;
      console.log('🔄 Processing pending notifications...');

      const pendingNotifications = await offlineDatabase.getPendingNotifications();
      
      if (pendingNotifications.length === 0) {
        console.log('✓ No pending notifications');
        return;
      }

      console.log(`📬 Found ${pendingNotifications.length} pending notifications`);

      for (const notification of pendingNotifications) {
        try {
          await this.sendLocalNotification(notification, notification.id);
          
          // Small delay between notifications
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
          console.error(`Failed to send notification ${notification.id}:`, error);
        }
      }

      console.log('✅ Finished processing notification queue');
    } catch (error) {
      console.error('Error processing pending notifications:', error);
    } finally {
      this.processingQueue = false;
    }
  }

  /**
   * Schedule recurring notification check
   */
  scheduleNotificationCheck() {
    // This will be called by BackgroundFetch
    return this.processPendingNotifications();
  }

  /**
   * Get priority from severity
   */
  getPriorityFromSeverity(severity) {
    const severityMap = {
      critical: 'critical',
      high: 'high',
      medium: 'default',
      low: 'low'
    };
    return severityMap[severity] || 'default';
  }

  /**
   * Get Android notification priority
   */
  getAndroidPriority(priority) {
    const priorityMap = {
      critical: Notifications.AndroidNotificationPriority.MAX,
      high: Notifications.AndroidNotificationPriority.HIGH,
      default: Notifications.AndroidNotificationPriority.DEFAULT,
      low: Notifications.AndroidNotificationPriority.LOW
    };
    return priorityMap[priority] || Notifications.AndroidNotificationPriority.DEFAULT;
  }

  /**
   * Format alert title with emoji
   */
  formatAlertTitle(alert) {
    const emojiMap = {
      critical: '🚨',
      high: '⚠️',
      medium: '🔔',
      low: '💡'
    };

    const emoji = emojiMap[alert.severity] || '🔔';
    return `${emoji} ${alert.title}`;
  }

  /**
   * Cancel all notifications
   */
  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('✓ All scheduled notifications cancelled');
    } catch (error) {
      console.error('Error cancelling notifications:', error);
    }
  }

  /**
   * Get notification statistics
   */
  async getNotificationStats() {
    try {
      const dbStats = await offlineDatabase.getStats();
      const scheduledNotifs = await Notifications.getAllScheduledNotificationsAsync();

      return {
        pending: dbStats.pendingNotifications,
        scheduled: scheduledNotifs.length,
        isOnline: this.isOnline,
        hasPermission: this.isInitialized
      };
    } catch (error) {
      console.error('Error getting notification stats:', error);
      return null;
    }
  }

  /**
   * Cleanup
   */
  async cleanup() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
    console.log('✓ Notification service cleaned up');
  }
}

export default new OfflineNotificationService();
