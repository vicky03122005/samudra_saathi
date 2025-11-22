import { Platform, Alert } from 'react-native';

class RealTimeNotificationService {
  constructor() {
    this.listeners = [];
    this.lastNotificationTime = {};
    this.notificationQueue = [];
    this.init();
  }

  async init() {
    console.log('🔔 Simple notification service initialized (Alert-based for Expo Go)');
  }

  async sendSocialMediaAlert(alert) {
    const alertKey = `${alert.platform}_${alert.alert_level}`;
    const now = Date.now();
    const lastTime = this.lastNotificationTime[alertKey] || 0;
    
    // Rate limiting: 30 seconds between similar alerts
    if (now - lastTime < 30000) return;
    
    this.lastNotificationTime[alertKey] = now;

    const emoji = this.getAlertEmoji(alert.alert_level);
    const platformEmoji = this.getPlatformEmoji(alert.platform);
    
    const title = `${emoji} ${platformEmoji} ${alert.alert_level.toUpperCase()} Alert`;
    const body = `${alert.location?.name || 'Coastal Area'}\n${Math.round(alert.confidence * 100)}% confidence`;

    this.showAlert(title, body);
  }

  async sendFakeNewsAlert(alert) {
    if (alert.fake_score < 0.7) return;

    const title = '🚫 Fake News Detected';
    const body = `Suspicious ${alert.platform} content blocked\nFake score: ${Math.round(alert.fake_score * 100)}%`;
    
    this.showAlert(title, body);
  }

  async sendAnalyticsUpdate(stats) {
    const title = '📊 Real-time Analytics';
    const body = `${stats.totalAlerts} alerts • ${stats.fakeDetectionStats.fake} fake blocked`;
    
    this.showAlert(title, body);
  }

  showAlert(title, body) {
    try {
      Alert.alert(
        title,
        body,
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

  getAlertEmoji(severity) {
    const emojis = {
      critical: '🚨',
      high: '⚠️',
      medium: '🔔',
      low: '💡'
    };
    return emojis[severity] || '🔔';
  }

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
}

export default new RealTimeNotificationService();
