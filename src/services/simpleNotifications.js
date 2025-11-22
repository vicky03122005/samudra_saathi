import { Alert } from 'react-native';

class SimpleNotificationService {
  constructor() {
    this.lastNotificationTime = {};
    this.isInitialized = false;
  }

  // Initialize the service
  async initialize() {
    try {
      this.isInitialized = true;
      console.log('✅ Simple notification service initialized (Alert-based for Expo Go)');
      return true;
    } catch (error) {
      console.error('Error initializing simple notifications:', error);
      return false;
    }
  }

  // Send ocean alert using Alert dialog
  async sendOceanAlert(alert) {
    const title = `🌊 ${alert.severity?.toUpperCase() || 'OCEAN'} Alert`;
    const message = `${alert.title || 'Ocean hazard detected'}\n📍 ${alert.location || 'Coastal area'}`;
    
    this.showAlert(title, message);
  }

  // Send social media alert
  async sendSocialMediaAlert(alert) {
    const alertKey = `${alert.platform}_${alert.alert_level}`;
    const now = Date.now();
    const lastTime = this.lastNotificationTime[alertKey] || 0;
    
    // Rate limiting: 30 seconds between similar alerts
    if (now - lastTime < 30000) return;
    
    this.lastNotificationTime[alertKey] = now;

    const emoji = this.getAlertEmoji(alert.alert_level);
    const platformEmoji = this.getPlatformEmoji(alert.platform);
    
    const title = `${emoji} ${platformEmoji} ${alert.alert_level?.toUpperCase()} Alert`;
    const message = `${alert.location?.name || 'Coastal Area'}\nConfidence: ${Math.round(alert.confidence * 100)}%`;

    this.showAlert(title, message);
  }

  // Send fake news alert
  async sendFakeNewsAlert(alert) {
    if (alert.fake_score < 0.7) return;

    const title = '🚫 Fake News Detected';
    const message = `Suspicious ${alert.platform} content blocked\nFake score: ${Math.round(alert.fake_score * 100)}%`;
    
    this.showAlert(title, message);
  }

  // Send analytics update
  async sendAnalyticsUpdate(stats) {
    const title = '📊 Analytics Update';
    const message = `${stats.totalAlerts} alerts monitored\n${stats.fakeDetectionStats?.fake || 0} fake alerts blocked`;
    
    this.showAlert(title, message);
  }

  // Send test notification
  async sendTestNotification() {
    this.showAlert(
      '🧪 Test Notification',
      'Samudra Saathi notifications are working!'
    );
  }

  // Show alert dialog
  showAlert(title, message) {
    try {
      Alert.alert(
        title,
        message,
        [
          { text: 'Dismiss', style: 'cancel' },
          { text: 'View Details', style: 'default' }
        ],
        { cancelable: true }
      );
      console.log('📱 Alert shown:', title);
    } catch (error) {
      console.error('Alert error:', error);
    }
  }

  // Get alert emoji based on severity
  getAlertEmoji(severity) {
    const emojis = {
      critical: '🚨',
      high: '⚠️',
      medium: '🔔',
      low: '💡'
    };
    return emojis[severity] || '🔔';
  }

  // Get platform emoji
  getPlatformEmoji(platform) {
    const emojis = {
      Twitter: '🐦',
      Facebook: '📘',
      Instagram: '📸',
      YouTube: '📺',
      TikTok: '🎵',
      News: '📰'
    };
    return emojis[platform] || '📱';
  }

  // Initialize (for compatibility)
  async initialize() {
    return true;
  }

  // Cleanup (for compatibility)
  cleanup() {
    this.lastNotificationTime = {};
  }
}

export default new SimpleNotificationService();
