import { Alert, Platform } from 'react-native';
import * as Location from 'expo-location';
import simpleNotifications from './simpleNotifications';

class EnhancedNotificationService {
  constructor() {
    this.notificationQueue = [];
    this.userLocation = null;
    this.notificationHistory = [];
    this.alertSettings = {
      proximityRadius: 10, // km
      severityFilter: ['critical', 'high', 'medium'],
      platforms: ['twitter', 'instagram', 'facebook', 'news'],
      enableSocialMediaAlerts: true,
      enableProximityAlerts: true,
      enableFakeNewsAlerts: true,
      enableSystemAlerts: true,
      soundEnabled: true,
      vibrationEnabled: true
    };
    
    this.rateLimiting = {
      maxAlertsPerHour: 20,
      cooldownPeriod: 300000, // 5 minutes
      lastAlertTimes: new Map()
    };
  }

  // Initialize notification service
  async initialize() {
    try {
      console.log('🔔 Initializing Enhanced Notification Service...');
      
      // Get user location for proximity alerts
      await this.updateUserLocation();
      
      // Initialize notification categories
      this.setupNotificationCategories();
      
      console.log('✅ Enhanced Notification Service initialized');
      return true;
    } catch (error) {
      console.error('Error initializing notification service:', error);
      return false;
    }
  }

  // Update user location for proximity calculations
  async updateUserLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Location permission not granted for proximity alerts');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });

      this.userLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: new Date().toISOString()
      };

      console.log('📍 User location updated for proximity alerts');
    } catch (error) {
      console.error('Error updating user location:', error);
    }
  }

  // Setup notification categories
  setupNotificationCategories() {
    this.notificationCategories = {
      social_media_alert: {
        title: 'Social Media Alert',
        icon: '📱',
        priority: 'high',
        sound: true
      },
      proximity_alert: {
        title: 'Proximity Alert',
        icon: '📍',
        priority: 'critical',
        sound: true
      },
      fake_news_detected: {
        title: 'Fake News Detected',
        icon: '🚫',
        priority: 'medium',
        sound: false
      },
      hazard_verified: {
        title: 'Hazard Verified',
        icon: '✅',
        priority: 'medium',
        sound: false
      },
      system_update: {
        title: 'System Update',
        icon: '⚙️',
        priority: 'low',
        sound: false
      },
      media_processed: {
        title: 'Media Processed',
        icon: '📸',
        priority: 'medium',
        sound: false
      }
    };
  }

  // Send social media analytics alert
  async sendSocialMediaAlert(alertData) {
    if (!this.alertSettings.enableSocialMediaAlerts) return;
    
    try {
      // Check rate limiting
      if (!this.checkRateLimit('social_media', alertData.platform)) {
        return;
      }

      // Check severity filter
      if (!this.alertSettings.severityFilter.includes(alertData.severity)) {
        return;
      }

      // Check platform filter
      if (!this.alertSettings.platforms.includes(alertData.platform.toLowerCase())) {
        return;
      }

      const notification = {
        id: `social_${Date.now()}`,
        category: 'social_media_alert',
        title: `${this.getPlatformEmoji(alertData.platform)} ${alertData.severity.toUpperCase()} Alert`,
        body: this.formatSocialMediaAlertBody(alertData),
        data: alertData,
        timestamp: new Date().toISOString(),
        priority: this.getSeverityPriority(alertData.severity)
      };

      await this.sendNotification(notification);
      
      // Check for proximity alert
      if (alertData.location && this.alertSettings.enableProximityAlerts) {
        await this.checkProximityAlert(alertData);
      }

    } catch (error) {
      console.error('Error sending social media alert:', error);
    }
  }

  // Send proximity alert for nearby hazards
  async checkProximityAlert(alertData) {
    if (!this.userLocation || !alertData.location) return;

    const distance = this.calculateDistance(
      this.userLocation.latitude,
      this.userLocation.longitude,
      alertData.location.latitude,
      alertData.location.longitude
    );

    if (distance <= this.alertSettings.proximityRadius) {
      const notification = {
        id: `proximity_${Date.now()}`,
        category: 'proximity_alert',
        title: '🚨 PROXIMITY ALERT',
        body: `${alertData.severity.toUpperCase()} hazard detected ${distance.toFixed(1)}km from your location!\n\n${alertData.title}\n\n⚠️ Exercise extreme caution in this area.`,
        data: { ...alertData, distance },
        timestamp: new Date().toISOString(),
        priority: 'critical'
      };

      await this.sendNotification(notification);
      
      // Also send immediate alert dialog for critical proximity alerts
      if (alertData.severity === 'critical') {
        Alert.alert(
          '🚨 CRITICAL PROXIMITY ALERT',
          `DANGER: ${alertData.title} detected ${distance.toFixed(1)}km from your location. Avoid the area immediately!`,
          [
            { text: 'View Details', onPress: () => this.openHazardDetails(alertData) },
            { text: 'Dismiss', style: 'cancel' }
          ],
          { cancelable: false }
        );
      }
    }
  }

  // Send fake news detection alert
  async sendFakeNewsAlert(fakeNewsData) {
    if (!this.alertSettings.enableFakeNewsAlerts) return;

    const notification = {
      id: `fake_${Date.now()}`,
      category: 'fake_news_detected',
      title: '🚫 Fake News Detected',
      body: `Suspicious content blocked on ${fakeNewsData.platform}\n\nFake probability: ${Math.round(fakeNewsData.fake_score * 100)}%\n\nContent: "${fakeNewsData.content.substring(0, 100)}..."`,
      data: fakeNewsData,
      timestamp: new Date().toISOString(),
      priority: 'medium'
    };

    await this.sendNotification(notification);
  }

  // Send media processing result notification
  async sendMediaProcessingAlert(mediaData) {
    const isAccepted = mediaData.is_accepted;
    const credibility = Math.round(mediaData.credibility_score * 100);
    
    const notification = {
      id: `media_${Date.now()}`,
      category: 'media_processed',
      title: isAccepted ? '✅ Media Verified' : '🚫 Media Rejected',
      body: isAccepted 
        ? `Your ${mediaData.type} has been verified and accepted!\n\nCredibility Score: ${credibility}%\nHazards Detected: ${mediaData.hazard_analysis?.detections?.length || 0}`
        : `Your ${mediaData.type} was rejected due to authenticity concerns.\n\nFake Probability: ${Math.round(mediaData.authenticity_analysis.fake_probability * 100)}%\n\nPlease submit only authentic, unedited content.`,
      data: mediaData,
      timestamp: new Date().toISOString(),
      priority: isAccepted ? 'medium' : 'high'
    };

    await this.sendNotification(notification);
  }

  // Send hazard verification notification
  async sendHazardVerificationAlert(hazardData) {
    const notification = {
      id: `verified_${Date.now()}`,
      category: 'hazard_verified',
      title: '✅ Hazard Verified by Community',
      body: `"${hazardData.title}" has been verified by ${hazardData.confirmations} community members.\n\nLocation: ${hazardData.location}\nSeverity: ${hazardData.severity.toUpperCase()}`,
      data: hazardData,
      timestamp: new Date().toISOString(),
      priority: 'medium'
    };

    await this.sendNotification(notification);
  }

  // Send system update notification
  async sendSystemAlert(title, message, data = {}) {
    if (!this.alertSettings.enableSystemAlerts) return;

    const notification = {
      id: `system_${Date.now()}`,
      category: 'system_update',
      title: `⚙️ ${title}`,
      body: message,
      data: data,
      timestamp: new Date().toISOString(),
      priority: 'low'
    };

    await this.sendNotification(notification);
  }

  // Core notification sending method
  async sendNotification(notification) {
    try {
      // Add to history
      this.notificationHistory.push(notification);
      
      // Keep only last 100 notifications
      if (this.notificationHistory.length > 100) {
        this.notificationHistory = this.notificationHistory.slice(-100);
      }

      // Send via simple notifications (Alert-based for Expo Go)
      await simpleNotifications.showAlert(notification.title, notification.body);
      
      // Log notification
      console.log(`📱 Notification sent: ${notification.title}`);
      
      // Update rate limiting
      this.updateRateLimit(notification.category, notification.data?.platform);
      
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Rate limiting check
  checkRateLimit(category, platform = 'general') {
    const key = `${category}_${platform}`;
    const lastTime = this.rateLimiting.lastAlertTimes.get(key) || 0;
    const now = Date.now();
    
    // Check cooldown period
    if (now - lastTime < this.rateLimiting.cooldownPeriod) {
      console.log(`Rate limit: Skipping ${category} notification (cooldown)`);
      return false;
    }

    // Check hourly limit
    const hourAgo = now - 3600000; // 1 hour
    const recentAlerts = this.notificationHistory.filter(n => 
      n.category === category && 
      new Date(n.timestamp).getTime() > hourAgo
    ).length;

    if (recentAlerts >= this.rateLimiting.maxAlertsPerHour) {
      console.log(`Rate limit: Hourly limit reached for ${category}`);
      return false;
    }

    return true;
  }

  // Update rate limiting
  updateRateLimit(category, platform = 'general') {
    const key = `${category}_${platform}`;
    this.rateLimiting.lastAlertTimes.set(key, Date.now());
  }

  // Calculate distance between two coordinates
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  // Format social media alert body
  formatSocialMediaAlertBody(alertData) {
    const platform = this.getPlatformEmoji(alertData.platform);
    const confidence = Math.round(alertData.confidence * 100);
    const location = alertData.location?.name || 'Coastal Area';
    
    return `${platform} ${alertData.platform.toUpperCase()}\n\n${alertData.title}\n\nLocation: ${location}\nConfidence: ${confidence}%\n\nTap to view details`;
  }

  // Get platform emoji
  getPlatformEmoji(platform) {
    const emojis = {
      twitter: '🐦',
      facebook: '📘',
      instagram: '📸',
      youtube: '📺',
      tiktok: '🎵',
      news: '📰'
    };
    return emojis[platform.toLowerCase()] || '📱';
  }

  // Get severity priority
  getSeverityPriority(severity) {
    const priorities = {
      critical: 'critical',
      high: 'high',
      medium: 'medium',
      low: 'low'
    };
    return priorities[severity] || 'medium';
  }

  // Update notification settings
  updateSettings(newSettings) {
    this.alertSettings = { ...this.alertSettings, ...newSettings };
    console.log('⚙️ Notification settings updated');
  }

  // Get notification settings
  getSettings() {
    return { ...this.alertSettings };
  }

  // Get notification history
  getNotificationHistory(limit = 50) {
    return this.notificationHistory
      .slice(-limit)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // Get notification statistics
  getNotificationStats() {
    const total = this.notificationHistory.length;
    const categories = {};
    
    this.notificationHistory.forEach(notification => {
      categories[notification.category] = (categories[notification.category] || 0) + 1;
    });

    return {
      total_notifications: total,
      categories: categories,
      settings: this.alertSettings,
      rate_limiting: {
        max_per_hour: this.rateLimiting.maxAlertsPerHour,
        cooldown_minutes: this.rateLimiting.cooldownPeriod / 60000
      }
    };
  }

  // Clear notification history
  clearHistory() {
    this.notificationHistory = [];
    this.rateLimiting.lastAlertTimes.clear();
    console.log('🗑️ Notification history cleared');
  }

  // Open hazard details (placeholder for navigation)
  openHazardDetails(hazardData) {
    console.log('Opening hazard details:', hazardData.title);
    // This would navigate to hazard details screen
  }

  // Test notification system
  async testNotifications() {
    console.log('🧪 Testing notification system...');
    
    // Test different notification types
    await this.sendSocialMediaAlert({
      platform: 'Twitter',
      severity: 'high',
      title: 'Test Ocean Hazard Alert',
      confidence: 0.85,
      location: { name: 'Mumbai Harbor', latitude: 19.0760, longitude: 72.8777 }
    });

    await this.sendFakeNewsAlert({
      platform: 'Facebook',
      fake_score: 0.92,
      content: 'This is a test fake news detection alert for demonstration purposes.'
    });

    await this.sendSystemAlert(
      'Test Complete',
      'Notification system test completed successfully!'
    );
  }
}

export default new EnhancedNotificationService();
