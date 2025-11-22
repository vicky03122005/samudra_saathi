import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Animated,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
// import socialMediaAnalytics from '../services/socialMediaAnalytics';
import simpleNotifications from '../services/simpleNotifications';

const { width, height } = Dimensions.get('window');

const AnalyticsScreen = () => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [recentAlerts, setRecentAlerts] = useState([]);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadAnalyticsData();
    startAnimations();
    
    // Set up real-time listener (commented out for now)
    // socialMediaAnalytics.addListener(handleRealTimeUpdate);
    
    return () => {
      // socialMediaAnalytics.removeListener(handleRealTimeUpdate);
    };
  }, []);

  const startAnimations = () => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Pulse animation for monitoring indicator
    const pulse = () => {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start(() => pulse());
    };
    pulse();
  };

  const loadAnalyticsData = async () => {
    try {
      // Mock data for now since socialMediaAnalytics is commented out
      const data = {
        totalAlerts: 156,
        platformStats: {
          Twitter: 45,
          Facebook: 32,
          Instagram: 28,
          News: 25,
          YouTube: 15,
          TikTok: 11
        },
        severityStats: { critical: 8, high: 23, medium: 67, low: 58 },
        fakeDetectionStats: { genuine: 112, suspicious: 32, fake: 12 },
        averageConfidence: 0.78,
        recentAlerts: []
      };
      setAnalyticsData(data);
      setRecentAlerts(data.recentAlerts || []);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  const handleRealTimeUpdate = (event, data) => {
    if (event === 'new_alert') {
      setRecentAlerts(prev => [data, ...prev.slice(0, 9)]);
      simpleNotifications.sendSocialMediaAlert(data);
    }
  };

  const toggleMonitoring = async () => {
    if (isMonitoring) {
      // socialMediaAnalytics.stopRealTimeMonitoring();
      setIsMonitoring(false);
      console.log('⏹️ Monitoring stopped');
    } else {
      // await socialMediaAnalytics.startRealTimeMonitoring();
      setIsMonitoring(true);
      console.log('🔴 Monitoring started');
      
      // Show test notification
      simpleNotifications.showAlert(
        '🔴 Live Monitoring Started',
        'Social media analytics monitoring is now active'
      );
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    setRefreshing(false);
  };

  const data = analyticsData || {
    totalAlerts: 0,
    platformStats: {},
    severityStats: { critical: 0, high: 0, medium: 0, low: 0 },
    fakeDetectionStats: { genuine: 0, suspicious: 0, fake: 0 },
    averageConfidence: 0,
  };

  const MetricCard = ({ title, value, subtitle, colors, icon, trend }) => (
    <Animated.View style={[styles.metricCard, { opacity: fadeAnim }]}>
      <LinearGradient colors={colors} style={styles.metricGradient}>
        <View style={styles.metricHeader}>
          <Ionicons name={icon} size={24} color="#fff" />
          {trend !== undefined && trend !== null && (
            <View style={styles.trendIndicator}>
              <Ionicons 
                name={trend > 0 ? 'trending-up' : trend < 0 ? 'trending-down' : 'remove-outline'} 
                size={16} 
                color={trend > 0 ? '#4CAF50' : trend < 0 ? '#FF5722' : '#9E9E9E'} 
              />
            </View>
          )}
        </View>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricTitle}>{title}</Text>
        {subtitle && <Text style={styles.metricSubtitle}>{subtitle}</Text>}
      </LinearGradient>
    </Animated.View>
  );

  const PlatformCard = ({ platform, count, percentage }) => (
    <View style={styles.platformCard}>
      <Text style={styles.platformEmoji}>
        {platform === 'Twitter' ? '🐦' :
         platform === 'Facebook' ? '📘' :
         platform === 'Instagram' ? '📸' :
         platform === 'News' ? '📰' :
         platform === 'YouTube' ? '📺' : '🎵'}
      </Text>
      <Text style={styles.platformName}>{platform}</Text>
      <Text style={styles.platformCount}>{count}</Text>
      <View style={styles.platformBar}>
        <View style={[styles.platformBarFill, { width: `${percentage}%` }]} />
      </View>
    </View>
  );

  const AlertItem = ({ alert, index }) => (
    <Animated.View 
      style={[
        styles.alertItem,
        {
          opacity: fadeAnim,
          transform: [{
            translateX: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [50, 0],
            })
          }]
        }
      ]}
    >
      <View style={styles.alertIcon}>
        <Text style={styles.alertEmoji}>
          {alert.platform === 'Twitter' ? '🐦' :
           alert.platform === 'Facebook' ? '📘' :
           alert.platform === 'Instagram' ? '📸' : '📰'}
        </Text>
      </View>
      <View style={styles.alertContent}>
        <Text style={styles.alertTitle} numberOfLines={2}>
          {alert.content?.substring(0, 60)}...
        </Text>
        <Text style={styles.alertLocation}>
          📍 {alert.location?.name || 'Unknown'}
        </Text>
        <Text style={styles.alertTime}>
          {new Date(alert.timestamp).toLocaleTimeString()}
        </Text>
      </View>
      <View style={[
        styles.alertSeverity,
        { backgroundColor: 
          alert.alert_level === 'critical' ? '#FF5722' :
          alert.alert_level === 'high' ? '#FF9800' :
          alert.alert_level === 'medium' ? '#2196F3' : '#4CAF50'
        }
      ]}>
        <Text style={styles.alertSeverityText}>
          {alert.alert_level?.toUpperCase()}
        </Text>
      </View>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Unique Header with Dark Theme */}
      <LinearGradient colors={['#0A0A0A', '#1A1A1A', '#2A2A2A']} style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>🌊 Social Media Analytics</Text>
          <Text style={styles.headerSubtitle}>Real-time Ocean Safety Monitoring</Text>
          
          {/* Monitoring Toggle */}
          <TouchableOpacity 
            style={styles.monitoringButton}
            onPress={toggleMonitoring}
          >
            <Animated.View style={[styles.monitoringIndicator, { transform: [{ scale: isMonitoring ? pulseAnim : 1 }] }]}>
              <View style={[styles.monitoringDot, { backgroundColor: isMonitoring ? '#4CAF50' : '#FF5722' }]} />
            </Animated.View>
            <Text style={styles.monitoringText}>
              {isMonitoring ? 'LIVE MONITORING' : 'START MONITORING'}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Key Metrics */}
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>📊 Key Metrics</Text>
          <View style={styles.metricsGrid}>
            <MetricCard
              title="Total Alerts"
              value={data.totalAlerts}
              subtitle="Last 24h"
              colors={['#667eea', '#764ba2']}
              icon="notifications-outline"
              trend={1}
            />
            <MetricCard
              title="Fake Detected"
              value={data.fakeDetectionStats.fake}
              subtitle={`${Math.round((data.fakeDetectionStats.fake / data.totalAlerts) * 100 || 0)}% blocked`}
              colors={['#f093fb', '#f5576c']}
              icon="shield-checkmark-outline"
              trend={-1}
            />
            <MetricCard
              title="Avg Confidence"
              value={`${Math.round(data.averageConfidence * 100)}%`}
              subtitle="AI Accuracy"
              colors={['#4facfe', '#00f2fe']}
              icon="analytics-outline"
              trend={1}
            />
            <MetricCard
              title="Critical Alerts"
              value={data.severityStats.critical}
              subtitle="Immediate action"
              colors={['#fa709a', '#fee140']}
              icon="warning-outline"
              trend={0}
            />
          </View>
        </View>

        {/* Platform Distribution */}
        <View style={styles.platformSection}>
          <Text style={styles.sectionTitle}>📱 Platform Distribution</Text>
          <View style={styles.platformGrid}>
            {Object.entries(data.platformStats).map(([platform, count]) => {
              const percentage = (count / data.totalAlerts) * 100 || 0;
              return (
                <PlatformCard
                  key={platform}
                  platform={platform}
                  count={count}
                  percentage={percentage}
                />
              );
            })}
          </View>
        </View>

        {/* Real-time Alerts Feed */}
        <View style={styles.alertsSection}>
          <Text style={styles.sectionTitle}>🔴 Live Alert Feed</Text>
          {recentAlerts.length > 0 ? (
            recentAlerts.slice(0, 10).map((alert, index) => (
              <AlertItem key={alert.id || index} alert={alert} index={index} />
            ))
          ) : (
            <View style={styles.noAlertsContainer}>
              <Text style={styles.noAlertsText}>No recent alerts</Text>
              <Text style={styles.noAlertsSubtext}>Start monitoring to see live data</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A', // Dark theme for contrast
  },
  header: {
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#B0BEC5',
    marginBottom: 20,
    textAlign: 'center',
  },
  monitoringButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  monitoringIndicator: {
    marginRight: 10,
  },
  monitoringDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  monitoringText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#F5F5F5', // Light background for contrast
  },
  metricsSection: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: (width - 60) / 2,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  metricGradient: {
    padding: 20,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trendIndicator: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 4,
  },
  metricValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginVertical: 8,
  },
  metricTitle: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  metricSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  platformSection: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginTop: 2,
  },
  platformGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  platformCard: {
    width: (width - 80) / 3,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  platformEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  platformName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 4,
  },
  platformCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  platformBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#DEE2E6',
    borderRadius: 2,
  },
  platformBarFill: {
    height: '100%',
    backgroundColor: '#007BFF',
    borderRadius: 2,
  },
  alertsSection: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginTop: 2,
    paddingBottom: 120, // Space for floating tab bar
  },
  alertItem: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007BFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertEmoji: {
    fontSize: 18,
  },
  alertContent: {
    flex: 1,
    marginRight: 12,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
    lineHeight: 18,
  },
  alertLocation: {
    fontSize: 12,
    color: '#6C757D',
    marginBottom: 2,
  },
  alertTime: {
    fontSize: 11,
    color: '#ADB5BD',
  },
  alertSeverity: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  alertSeverityText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  noAlertsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noAlertsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6C757D',
    marginBottom: 8,
  },
  noAlertsSubtext: {
    fontSize: 14,
    color: '#ADB5BD',
  },
});

export default AnalyticsScreen;
