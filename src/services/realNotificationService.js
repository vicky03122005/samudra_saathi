import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { supabase } from '../config/supabase';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class RealNotificationService {
  static expoPushToken = null;
  static notificationListener = null;
  static responseListener = null;

  // Initialize real push notification service
  static async initialize() {
    try {
      // Check if device supports push notifications
      if (!Device.isDevice) {
        console.log('Push notifications only work on physical devices');
        return false;
      }

      // Get existing permission status
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Request permission if not granted
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Push notification permission denied');
        return false;
      }

      // Get Expo push token
      this.expoPushToken = await this.getExpoPushToken();
      
      if (this.expoPushToken) {
        console.log('✅ Real push notification service initialized');
        console.log('Push token:', this.expoPushToken);
        
        // Save token to database for server-side notifications
        await this.savePushToken(this.expoPushToken);
        
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error initializing push notifications:', error);
      return false;
    }
  }

  // Get Expo push token
  static async getExpoPushToken() {
    try {
      const token = (await Notifications.getExpoPushTokenAsync()).data;
      return token;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  }

  // Save push token to database
  static async savePushToken(token) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('user_push_tokens')
        .upsert({
          user_id: user.id,
          push_token: token,
          platform: Platform.OS,
          device_info: {
            brand: Device.brand,
            modelName: Device.modelName,
            osName: Device.osName,
            osVersion: Device.osVersion
          },
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) throw error;
      console.log('Push token saved to database');
    } catch (error) {
      console.error('Error saving push token:', error);
    }
  }

  // Send local notification
  static async sendLocalNotification(title, body, data = {}) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Send immediately
      });

      return notificationId;
    } catch (error) {
      console.error('Error sending local notification:', error);
      return null;
    }
  }

  // Send ocean alert with enhanced features
  static async sendOceanAlert(alert) {
    try {
      const alertEmojis = {
        critical: '🚨',
        high: '⚠️',
        medium: '⚡',
        low: '💙'
      };

      const emoji = alertEmojis[alert.alertLevel] || '🌊';
      const title = `${emoji} ${alert.alertLevel.toUpperCase()} Ocean Alert`;
      
      let body = alert.description || alert.content;
      
      // Add fake detection warning if applicable
      if (alert.fakeScore && alert.fakeScore > 0.7) {
        body = `⚠️ UNVERIFIED: ${body}\n\nThis alert may contain misinformation. Verify with official sources.`;
      } else if (alert.credibilityScore && alert.credibilityScore > 0.8) {
        body = `✅ VERIFIED: ${body}`;
      }

      const notificationData = {
        type: 'ocean_alert',
        alertLevel: alert.alertLevel,
        alertId: alert.id,
        location: alert.location,
        timestamp: alert.timestamp,
        fakeScore: alert.fakeScore,
        credibilityScore: alert.credibilityScore
      };

      const notificationId = await this.sendLocalNotification(title, body, notificationData);
      
      // Log notification for analytics
      await this.logNotification({
        type: 'ocean_alert',
        title,
        body,
        alert_level: alert.alertLevel,
        notification_id: notificationId,
        sent_at: new Date().toISOString()
      });

      return notificationId;
    } catch (error) {
      console.error('Error sending ocean alert:', error);
      return null;
    }
  }

  // Send weather warning with location-based targeting
  static async sendWeatherWarning(warning, userLocation = null) {
    try {
      const title = '🌩️ Weather Warning';
      let body = warning.message;

      // Add distance information if user location is available
      if (userLocation && warning.location) {
        const distance = this.calculateDistance(
          userLocation.latitude, userLocation.longitude,
          warning.location.latitude, warning.location.longitude
        );
        
        if (distance < 50) { // Within 50km
          body = `⚠️ NEARBY (${distance.toFixed(1)}km): ${body}`;
        } else {
          body = `📍 ${distance.toFixed(0)}km away: ${body}`;
        }
      }

      const notificationData = {
        type: 'weather_warning',
        severity: warning.severity,
        location: warning.location,
        distance: userLocation ? this.calculateDistance(
          userLocation.latitude, userLocation.longitude,
          warning.location.latitude, warning.location.longitude
        ) : null
      };

      return await this.sendLocalNotification(title, body, notificationData);
    } catch (error) {
      console.error('Error sending weather warning:', error);
      return null;
    }
  }

  // Send safety reminder with personalization
  static async sendSafetyReminder(message, category = 'general') {
    try {
      const categoryEmojis = {
        general: '🛡️',
        swimming: '🏊‍♂️',
        boating: '⛵',
        fishing: '🎣',
        surfing: '🏄‍♂️',
        diving: '🤿'
      };

      const emoji = categoryEmojis[category] || '🛡️';
      const title = `${emoji} Safety Reminder`;

      const notificationData = {
        type: 'safety_reminder',
        category,
        timestamp: new Date().toISOString()
      };

      return await this.sendLocalNotification(title, message, notificationData);
    } catch (error) {
      console.error('Error sending safety reminder:', error);
      return null;
    }
  }

  // Schedule daily safety tips
  static async scheduleDailySafetyTip() {
    try {
      // Cancel existing daily notifications
      await Notifications.cancelAllScheduledNotificationsAsync();

      const safetyTips = [
        "Always check weather conditions before entering the water",
        "Never swim alone - use the buddy system",
        "Be aware of rip currents and how to escape them",
        "Wear appropriate safety gear for water activities",
        "Know your limits and stay within safe areas",
        "Keep emergency contacts readily available",
        "Monitor tide times and water levels"
      ];

      // Schedule for 8 AM daily
      const trigger = {
        hour: 8,
        minute: 0,
        repeats: true,
      };

      const randomTip = safetyTips[Math.floor(Math.random() * safetyTips.length)];

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '💡 Daily Safety Tip',
          body: randomTip,
          data: { type: 'daily_tip' },
          sound: 'default',
        },
        trigger,
      });

      console.log('Daily safety tip scheduled:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Error scheduling daily safety tip:', error);
      return null;
    }
  }

  // Send test notification with device info
  static async sendTestNotification() {
    try {
      const deviceInfo = `${Device.brand} ${Device.modelName} (${Device.osName} ${Device.osVersion})`;
      const title = '🧪 Test Notification';
      const body = `Samudra Saathi notifications are working correctly!\n\nDevice: ${deviceInfo}`;

      const notificationData = {
        type: 'test',
        deviceInfo,
        timestamp: new Date().toISOString(),
        pushToken: this.expoPushToken
      };

      return await this.sendLocalNotification(title, body, notificationData);
    } catch (error) {
      console.error('Error sending test notification:', error);
      return null;
    }
  }

  // Process alerts with intelligent filtering and fake detection
  static async processAlertsForNotifications(alerts, userPreferences = {}) {
    try {
      const {
        minCredibilityScore = 0.5,
        maxFakeScore = 0.7,
        alertLevels = ['critical', 'high'],
        enableFakeDetection = true
      } = userPreferences;

      // Filter alerts based on user preferences
      let filteredAlerts = alerts.filter(alert => {
        // Filter by alert level
        if (!alertLevels.includes(alert.alertLevel)) return false;
        
        // Filter by fake detection if enabled
        if (enableFakeDetection) {
          if (alert.fakeScore && alert.fakeScore > maxFakeScore) return false;
          if (alert.credibilityScore && alert.credibilityScore < minCredibilityScore) return false;
        }
        
        return true;
      });

      // Check for rate limiting (don't spam users)
      filteredAlerts = await this.applyRateLimiting(filteredAlerts);

      // Send notifications for filtered alerts
      for (const alert of filteredAlerts) {
        await this.sendOceanAlert(alert);
        
        // Add delay between notifications to avoid overwhelming user
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      return filteredAlerts.length;
    } catch (error) {
      console.error('Error processing alerts for notifications:', error);
      return 0;
    }
  }

  // Apply rate limiting to prevent notification spam
  static async applyRateLimiting(alerts) {
    try {
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;
      
      // Get recent notifications from database
      const { data: recentNotifications } = await supabase
        .from('notification_log')
        .select('alert_id, sent_at')
        .gte('sent_at', new Date(now - oneHour).toISOString());

      if (!recentNotifications) return alerts;

      // Filter out alerts that were already notified recently
      const recentAlertIds = new Set(recentNotifications.map(n => n.alert_id));
      
      return alerts.filter(alert => !recentAlertIds.has(alert.id));
    } catch (error) {
      console.error('Error applying rate limiting:', error);
      return alerts; // Return all alerts if rate limiting fails
    }
  }

  // Log notification for analytics and rate limiting
  static async logNotification(notificationData) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const logEntry = {
        ...notificationData,
        user_id: user?.id,
        push_token: this.expoPushToken,
        created_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('notification_log')
        .insert([logEntry]);

      if (error) throw error;
    } catch (error) {
      console.error('Error logging notification:', error);
    }
  }

  // Calculate distance between two coordinates
  static calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  static toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }

  // Set up notification listeners
  static setupNotificationListeners(onNotificationReceived, onNotificationResponse) {
    // Listen for notifications received while app is foregrounded
    this.notificationListener = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
      if (onNotificationReceived) {
        onNotificationReceived(notification);
      }
    });

    // Listen for user interactions with notifications
    this.responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response);
      if (onNotificationResponse) {
        onNotificationResponse(response);
      }
    });

    return {
      notificationListener: this.notificationListener,
      responseListener: this.responseListener
    };
  }

  // Clean up listeners
  static removeNotificationListeners() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
      this.notificationListener = null;
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
      this.responseListener = null;
    }
  }

  // Cancel all notifications
  static async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.dismissAllNotificationsAsync();
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling notifications:', error);
    }
  }

  // Cancel specific notification
  static async cancelNotification(notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log('Notification cancelled:', notificationId);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  // Get notification permission status
  static async getPermissionStatus() {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status;
    } catch (error) {
      console.error('Error getting permission status:', error);
      return 'undetermined';
    }
  }

  // Send push notification via Expo's push service (for server-side use)
  static async sendPushNotification(expoPushToken, title, body, data = {}) {
    const message = {
      to: expoPushToken,
      sound: 'default',
      title,
      body,
      data,
      priority: 'high',
      channelId: 'ocean-alerts',
    };

    try {
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      const result = await response.json();
      console.log('Push notification sent:', result);
      return result;
    } catch (error) {
      console.error('Error sending push notification:', error);
      return null;
    }
  }

  // Batch send notifications to multiple users
  static async sendBatchNotifications(notifications) {
    try {
      const messages = notifications.map(notification => ({
        to: notification.pushToken,
        sound: 'default',
        title: notification.title,
        body: notification.body,
        data: notification.data || {},
        priority: 'high',
        channelId: 'ocean-alerts',
      }));

      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messages),
      });

      const results = await response.json();
      console.log('Batch notifications sent:', results);
      return results;
    } catch (error) {
      console.error('Error sending batch notifications:', error);
      return null;
    }
  }
}
