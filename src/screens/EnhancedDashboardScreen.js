import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { RealSocialAnalyticsService } from '../services/realSocialAnalyticsService';
import { RealOceanDataService } from '../services/realOceanDataService';
import { RealNotificationService } from '../services/realNotificationService';
import { DatabaseService } from '../services/databaseService';

const { width } = Dimensions.get('window');

const EnhancedDashboardScreen = ({ navigation }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    stats: {},
    fakeNewsStats: {},
    oceanConditions: [],
    recentAlerts: [],
    systemHealth: {}
  });

  useEffect(() => {
    loadDashboardData();
    
    // Set up real-time updates every 5 minutes
    const interval = setInterval(loadDashboardData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedPeriod]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load data from multiple sources in parallel
      const [
        socialAlertsResult,
        fakeNewsStatsResult,
        oceanDataResult,
        hazardStatsResult
      ] = await Promise.allSettled([
        RealSocialAnalyticsService.getRealSocialMediaAlerts({ includeFakeDetection: true }),
        RealSocialAnalyticsService.getFakeNewsStatistics(),
        RealOceanDataService.getAllStationsData(),
        DatabaseService.getDashboardStats()
      ]);

      // Process results
      const socialAlerts = socialAlertsResult.status === 'fulfilled' ? socialAlertsResult.value.data : [];
      const fakeNewsStats = fakeNewsStatsResult.status === 'fulfilled' ? fakeNewsStatsResult.value.data : {};
      const oceanData = oceanDataResult.status === 'fulfilled' ? oceanDataResult.value.data : [];
      const hazardStats = hazardStatsResult.status === 'fulfilled' ? hazardStatsResult.value.data : {};

      // Calculate dashboard statistics
      const stats = calculateDashboardStats(socialAlerts, hazardStats, selectedPeriod);
      const systemHealth = calculateSystemHealth(oceanData, socialAlerts);
      
      setDashboardData({
        stats,
        fakeNewsStats,
        oceanConditions: oceanData.slice(0, 6), // Top 6 stations
        recentAlerts: socialAlerts.slice(0, 10), // Latest 10 alerts
        systemHealth
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Alert.alert('Error', 'Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateDashboardStats = (socialAlerts, hazardStats, period) => {
    const now = new Date();
    let cutoffTime;
    
    switch (period) {
      case 'today':
        cutoffTime = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        cutoffTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        cutoffTime = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        cutoffTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }

    const recentAlerts = socialAlerts.filter(alert => 
      new Date(alert.timestamp) >= cutoffTime
    );

    const criticalAlerts = recentAlerts.filter(alert => alert.alertLevel === 'critical').length;
    const highAlerts = recentAlerts.filter(alert => alert.alertLevel === 'high').length;
    const verifiedAlerts = recentAlerts.filter(alert => alert.verified || alert.credibilityScore > 0.8).length;
    const suspiciousAlerts = recentAlerts.filter(alert => alert.fakeScore > 0.7).length;

    return {
      totalAlerts: recentAlerts.length,
      criticalAlerts,
      highAlerts,
      verifiedAlerts,
      suspiciousAlerts,
      hazardReports: hazardStats.totalHazards || 0,
      activeHazards: hazardStats.activeHazards || 0,
      resolvedHazards: hazardStats.resolvedHazards || 0,
      dataPoints: recentAlerts.length * 15, // Simulated data points
      usersOnline: Math.floor(Math.random() * 5000) + 1000 // Simulated online users
    };
  };

  const calculateSystemHealth = (oceanData, socialAlerts) => {
    const activeStations = oceanData.filter(station => station.data).length;
    const totalStations = oceanData.length;
    const recentAlerts = socialAlerts.filter(alert => 
      new Date(alert.timestamp) > new Date(Date.now() - 60 * 60 * 1000)
    ).length;

    const stationHealth = totalStations > 0 ? (activeStations / totalStations) * 100 : 0;
    const alertProcessing = recentAlerts < 50 ? 100 : Math.max(0, 100 - (recentAlerts - 50));
    const dataQuality = socialAlerts.filter(alert => alert.credibilityScore > 0.7).length / Math.max(socialAlerts.length, 1) * 100;

    return {
      overall: Math.round((stationHealth + alertProcessing + dataQuality) / 3),
      stationHealth: Math.round(stationHealth),
      alertProcessing: Math.round(alertProcessing),
      dataQuality: Math.round(dataQuality),
      activeStations,
      totalStations
    };
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleTestNotification = async () => {
    try {
      const result = await RealNotificationService.sendTestNotification();
      if (result) {
        Alert.alert('Success', 'Test notification sent successfully!');
      } else {
        Alert.alert('Error', 'Failed to send test notification. Please check permissions.');
      }
    } catch (error) {
      Alert.alert('Error', 'Notification service error: ' + error.message);
    }
  };

  const renderStatCard = (title, value, icon, color, subtitle) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <Ionicons name={icon} size={24} color={color} />
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  const renderFakeDetectionCard = () => (
    <View style={styles.fakeDetectionCard}>
      <View style={styles.cardHeader}>
        <Ionicons name="shield-checkmark" size={24} color="#FF6B6B" />
        <Text style={styles.cardTitle}>Fake News Detection</Text>
      </View>
      
      <View style={styles.fakeStatsContainer}>
        <View style={styles.fakeStatItem}>
          <Text style={styles.fakeStatValue}>{dashboardData.fakeNewsStats.totalAlerts || 0}</Text>
          <Text style={styles.fakeStatLabel}>Total Analyzed</Text>
        </View>
        <View style={styles.fakeStatItem}>
          <Text style={[styles.fakeStatValue, { color: '#FF6B6B' }]}>
            {dashboardData.fakeNewsStats.suspiciousAlerts || 0}
          </Text>
          <Text style={styles.fakeStatLabel}>Suspicious</Text>
        </View>
        <View style={styles.fakeStatItem}>
          <Text style={[styles.fakeStatValue, { color: '#4CAF50' }]}>
            {dashboardData.fakeNewsStats.highlyCredibleAlerts || 0}
          </Text>
          <Text style={styles.fakeStatLabel}>Verified</Text>
        </View>
      </View>
      
      <View style={styles.accuracyContainer}>
        <Text style={styles.accuracyLabel}>Detection Accuracy</Text>
        <View style={styles.accuracyBar}>
          <View style={[styles.accuracyFill, { width: `${dashboardData.fakeNewsStats.credibilityPercentage || 85}%` }]} />
        </View>
        <Text style={styles.accuracyText}>{dashboardData.fakeNewsStats.credibilityPercentage || 85}%</Text>
      </View>
    </View>
  );

  const renderSystemHealthCard = () => (
    <View style={styles.systemHealthCard}>
      <View style={styles.cardHeader}>
        <Ionicons name="pulse" size={24} color="#2196F3" />
        <Text style={styles.cardTitle}>System Health</Text>
      </View>
      
      <View style={styles.healthMetrics}>
        <View style={styles.healthMetric}>
          <Text style={styles.healthLabel}>Overall</Text>
          <View style={styles.healthCircle}>
            <Text style={[styles.healthValue, { 
              color: dashboardData.systemHealth.overall > 80 ? '#4CAF50' : 
                     dashboardData.systemHealth.overall > 60 ? '#FF9800' : '#FF6B6B' 
            }]}>
              {dashboardData.systemHealth.overall || 0}%
            </Text>
          </View>
        </View>
        
        <View style={styles.healthDetails}>
          <View style={styles.healthDetailItem}>
            <Text style={styles.healthDetailLabel}>Stations Active</Text>
            <Text style={styles.healthDetailValue}>
              {dashboardData.systemHealth.activeStations}/{dashboardData.systemHealth.totalStations}
            </Text>
          </View>
          <View style={styles.healthDetailItem}>
            <Text style={styles.healthDetailLabel}>Data Quality</Text>
            <Text style={styles.healthDetailValue}>{dashboardData.systemHealth.dataQuality || 0}%</Text>
          </View>
          <View style={styles.healthDetailItem}>
            <Text style={styles.healthDetailLabel}>Alert Processing</Text>
            <Text style={styles.healthDetailValue}>{dashboardData.systemHealth.alertProcessing || 0}%</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderRecentAlert = (alert, index) => {
    const alertColors = {
      critical: '#FF6B6B',
      high: '#FF9800',
      medium: '#FFC107',
      low: '#4CAF50'
    };

    const isSuspicious = alert.fakeScore > 0.7;
    const isVerified = alert.credibilityScore > 0.8;

    return (
      <TouchableOpacity key={alert.id || index} style={styles.alertItem}>
        <View style={styles.alertHeader}>
          <View style={[styles.alertIndicator, { backgroundColor: alertColors[alert.alertLevel] }]} />
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle} numberOfLines={2}>
              {alert.content || alert.description}
            </Text>
            <Text style={styles.alertMeta}>
              {alert.source} • {new Date(alert.timestamp).toLocaleTimeString()}
            </Text>
          </View>
          <View style={styles.alertBadges}>
            {isSuspicious && (
              <View style={[styles.alertBadge, { backgroundColor: '#FF6B6B' }]}>
                <Ionicons name="warning" size={12} color="#fff" />
              </View>
            )}
            {isVerified && (
              <View style={[styles.alertBadge, { backgroundColor: '#4CAF50' }]}>
                <Ionicons name="checkmark-circle" size={12} color="#fff" />
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Loading Dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Enhanced Dashboard</Text>
          <Text style={styles.headerSubtitle}>Real-time Ocean Safety Analytics</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton} onPress={handleTestNotification}>
          <Ionicons name="notifications" size={24} color="#ffffff" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {['today', 'week', 'month'].map((period) => (
            <TouchableOpacity
              key={period}
              style={[styles.periodButton, selectedPeriod === period && styles.activePeriodButton]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[styles.periodText, selectedPeriod === period && styles.activePeriodText]}>
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Main Statistics */}
        <View style={styles.statsGrid}>
          {renderStatCard(
            'Total Alerts', 
            dashboardData.stats.totalAlerts || 0, 
            'notifications', 
            '#2196F3',
            `${dashboardData.stats.criticalAlerts || 0} critical`
          )}
          {renderStatCard(
            'Hazard Reports', 
            dashboardData.stats.hazardReports || 0, 
            'warning', 
            '#FF9800',
            `${dashboardData.stats.activeHazards || 0} active`
          )}
          {renderStatCard(
            'Verified Alerts', 
            dashboardData.stats.verifiedAlerts || 0, 
            'checkmark-circle', 
            '#4CAF50',
            'High credibility'
          )}
          {renderStatCard(
            'Suspicious Content', 
            dashboardData.stats.suspiciousAlerts || 0, 
            'shield-outline', 
            '#FF6B6B',
            'Needs review'
          )}
        </View>

        {/* Fake Detection Analytics */}
        {renderFakeDetectionCard()}

        {/* System Health */}
        {renderSystemHealthCard()}

        {/* Recent Alerts */}
        <View style={styles.recentAlertsCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="time" size={24} color="#666" />
            <Text style={styles.cardTitle}>Recent Alerts</Text>
          </View>
          
          {dashboardData.recentAlerts.length > 0 ? (
            dashboardData.recentAlerts.map(renderRecentAlert)
          ) : (
            <Text style={styles.noDataText}>No recent alerts</Text>
          )}
        </View>

        {/* Ocean Conditions Summary */}
        <View style={styles.oceanConditionsCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="water" size={24} color="#2196F3" />
            <Text style={styles.cardTitle}>Ocean Conditions</Text>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {dashboardData.oceanConditions.map((station, index) => (
              <View key={station.stationId || index} style={styles.stationCard}>
                <Text style={styles.stationName}>{station.stationName}</Text>
                {station.data ? (
                  <>
                    <Text style={styles.stationTemp}>
                      {station.data.weather?.temperature?.toFixed(1) || 'N/A'}°C
                    </Text>
                    <Text style={styles.stationWind}>
                      Wind: {station.data.weather?.windSpeed?.toFixed(1) || 'N/A'} m/s
                    </Text>
                    <View style={[styles.stationStatus, { 
                      backgroundColor: station.data.overallSafety?.alertLevel === 'critical' ? '#FF6B6B' :
                                     station.data.overallSafety?.alertLevel === 'high' ? '#FF9800' :
                                     station.data.overallSafety?.alertLevel === 'medium' ? '#FFC107' : '#4CAF50'
                    }]}>
                      <Text style={styles.stationStatusText}>
                        {station.data.overallSafety?.alertLevel?.toUpperCase() || 'UNKNOWN'}
                      </Text>
                    </View>
                  </>
                ) : (
                  <Text style={styles.stationOffline}>Offline</Text>
                )}
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
    marginTop: 4,
  },
  notificationButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 4,
    marginTop: -15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  activePeriodButton: {
    backgroundColor: '#2196F3',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activePeriodText: {
    color: '#ffffff',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: (width - 50) / 2,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginLeft: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  fakeDetectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  fakeStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  fakeStatItem: {
    alignItems: 'center',
  },
  fakeStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  fakeStatLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  accuracyContainer: {
    marginTop: 10,
  },
  accuracyLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  accuracyBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  accuracyFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  accuracyText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 4,
  },
  systemHealthCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  healthMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  healthMetric: {
    alignItems: 'center',
    marginRight: 20,
  },
  healthLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  healthCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  healthValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  healthDetails: {
    flex: 1,
  },
  healthDetailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  healthDetailLabel: {
    fontSize: 14,
    color: '#666',
  },
  healthDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  recentAlertsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  alertItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  alertIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    lineHeight: 20,
  },
  alertMeta: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  alertBadges: {
    flexDirection: 'row',
    marginLeft: 8,
  },
  alertBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  noDataText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  oceanConditionsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  stationCard: {
    width: 120,
    padding: 12,
    marginRight: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    alignItems: 'center',
  },
  stationName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  stationTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  stationWind: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
  },
  stationStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
  },
  stationStatusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  stationOffline: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default EnhancedDashboardScreen;
