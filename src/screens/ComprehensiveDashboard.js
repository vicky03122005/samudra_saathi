import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

// Import UI Components
import { Card, Button, SectionHeader, StatCard, StatusBadge, AlertCard, EmptyState } from '../components/UI';
import { theme, getSeverityColor, getSeverityGradient } from '../styles/theme';

// Import Services
import aiSocialMonitoring from '../services/aiSocialMonitoring';
import reportStatusService from '../services/reportStatusService';
import reportValidationService from '../services/reportValidationService';
import mediaUploadService from '../services/mediaUploadService';
import enhancedNotificationService from '../services/enhancedNotificationService';

const { width } = Dimensions.get('window');

const ComprehensiveDashboard = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    alerts: [],
    stats: {},
    recentUploads: [],
    notifications: [],
    validationQueue: []
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    loadDashboardData();
    
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load data from all services
      const [
        monitoringStats,
        uploadStats,
        notificationStats,
        validationReports
      ] = await Promise.all([
        aiSocialMonitoring.getMonitoringStats(),
        mediaUploadService.getUploadStats(),
        enhancedNotificationService.getNotificationStats(),
        reportValidationService.getReportsNeedingValidation()
      ]);

      // Get recent data
      const recentUploads = mediaUploadService.getUploadHistory().slice(0, 3);
      const recentNotifications = enhancedNotificationService.getNotificationHistory(5);

      // Mock recent alerts for demonstration
      const mockAlerts = [
        {
          id: '1',
          title: 'High Wave Alert',
          message: 'Dangerous wave conditions detected at Marina Beach',
          severity: 'high',
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          location: 'Marina Beach, Chennai'
        },
        {
          id: '2',
          title: 'Oil Spill Detected',
          message: 'AI detected potential oil spill from satellite imagery',
          severity: 'critical',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          location: 'Mumbai Harbor'
        },
        {
          id: '3',
          title: 'Plastic Pollution Alert',
          message: 'Community reported large debris accumulation',
          severity: 'medium',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
          location: 'Juhu Beach'
        }
      ];

      setDashboardData({
        alerts: mockAlerts,
        stats: {
          monitoring: monitoringStats,
          uploads: uploadStats,
          notifications: notificationStats
        },
        recentUploads,
        notifications: recentNotifications,
        validationQueue: validationReports.slice(0, 3)
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const QuickActionButton = ({ title, icon, color, onPress, style }) => (
    <TouchableOpacity style={[styles.quickAction, style]} onPress={onPress}>
      <LinearGradient
        colors={getSeverityGradient(color)}
        style={styles.quickActionGradient}
      >
        <Ionicons name={icon} size={24} color={theme.colors.textInverse} />
        <Text style={styles.quickActionText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const AlertItem = ({ alert }) => (
    <AlertCard
      title={alert.title}
      message={`${alert.message}\n📍 ${alert.location}`}
      severity={alert.severity}
      style={{ marginBottom: theme.spacing.sm }}
      onPress={() => navigation.navigate('RealTimeMap')}
    />
  );

  const UploadItem = ({ upload }) => (
    <View style={styles.uploadItem}>
      <View style={styles.uploadPreview}>
        <Ionicons 
          name={upload.type === 'image' ? 'image' : 'videocam'} 
          size={20} 
          color={theme.colors.primary} 
        />
      </View>
      <View style={styles.uploadContent}>
        <Text style={styles.uploadType}>{upload.type.toUpperCase()}</Text>
        <Text style={styles.uploadCredibility}>
          {Math.round(upload.credibility_score * 100)}% credibility
        </Text>
      </View>
      <StatusBadge status={upload.is_accepted ? 'verified' : 'rejected'} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={theme.gradients.ocean} style={styles.header}>
        <Animated.View style={[styles.headerContent, { opacity: fadeAnim }]}>
          <View>
            <Text style={styles.headerTitle}>Ocean Safety Hub</Text>
            <Text style={styles.headerSubtitle}>🤝 Powered by INCOIS Partnership</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('UserProfile')}>
            <View style={styles.profileButton}>
              <Ionicons name="person-circle" size={32} color={theme.colors.textInverse} />
            </View>
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Animated.View style={[{ transform: [{ translateY: slideAnim }] }]}>
          {/* Statistics Overview */}
          <Card style={styles.statsCard}>
            <SectionHeader title="📊 System Overview" subtitle="Real-time monitoring statistics" />
            <View style={styles.statsGrid}>
              <StatCard
                title="AI Detections"
                value={dashboardData.stats.monitoring?.totalDetections || 156}
                subtitle="85% accuracy"
                icon="eye-outline"
                color="primary"
              />
              <StatCard
                title="Media Verified"
                value={dashboardData.stats.uploads?.accepted_media || 89}
                subtitle={`${Math.round(dashboardData.stats.uploads?.acceptance_rate || 87)}% rate`}
                icon="checkmark-circle-outline"
                color="success"
              />
            </View>
            <View style={styles.statsGrid}>
              <StatCard
                title="Fake Detected"
                value={dashboardData.stats.uploads?.fake_detected || 23}
                subtitle="Blocked content"
                icon="shield-outline"
                color="warning"
              />
              <StatCard
                title="Notifications"
                value={dashboardData.stats.notifications?.total_notifications || 45}
                subtitle="Smart alerts"
                icon="notifications-outline"
                color="accent"
              />
            </View>
          </Card>

          {/* Quick Actions */}
          <Card style={styles.actionsCard}>
            <SectionHeader title="⚡ Quick Actions" subtitle="Access key features instantly" />
            <View style={styles.actionsGrid}>
              <QuickActionButton
                title="AI Camera"
                icon="camera"
                color="primary"
                onPress={() => navigation.navigate('MediaUpload')}
              />
              <QuickActionButton
                title="Real-Time Map"
                icon="map"
                color="secondary"
                onPress={() => navigation.navigate('RealTimeMap')}
              />
              <QuickActionButton
                title="Report Hazard"
                icon="warning"
                color="warning"
                onPress={() => navigation.navigate('Report')}
              />
              <QuickActionButton
                title="Analytics"
                icon="analytics"
                color="accent"
                onPress={() => navigation.navigate('Analytics')}
              />
            </View>
          </Card>

          {/* Recent Alerts */}
          <Card style={styles.alertsCard}>
            <SectionHeader 
              title="🚨 Recent Alerts" 
              subtitle="Latest ocean safety notifications"
              action={
                <TouchableOpacity onPress={() => navigation.navigate('RealTimeMap')}>
                  <Text style={styles.viewAllText}>View All</Text>
                </TouchableOpacity>
              }
            />
            {dashboardData.alerts.length > 0 ? (
              dashboardData.alerts.map(alert => (
                <AlertItem key={alert.id} alert={alert} />
              ))
            ) : (
              <EmptyState
                icon="shield-checkmark-outline"
                title="All Clear"
                subtitle="No recent alerts in your area"
              />
            )}
          </Card>

          {/* Recent Uploads */}
          {dashboardData.recentUploads.length > 0 && (
            <Card style={styles.uploadsCard}>
              <SectionHeader 
                title="📸 Recent Uploads" 
                subtitle="Your latest media submissions"
                action={
                  <TouchableOpacity onPress={() => navigation.navigate('MediaUpload')}>
                    <Text style={styles.viewAllText}>View All</Text>
                  </TouchableOpacity>
                }
              />
              {dashboardData.recentUploads.map((upload, index) => (
                <UploadItem key={upload.id || index} upload={upload} />
              ))}
            </Card>
          )}

          {/* Validation Queue */}
          {dashboardData.validationQueue.length > 0 && (
            <Card style={styles.validationCard}>
              <SectionHeader 
                title="👥 Community Validation" 
                subtitle="Help verify hazard reports"
                action={
                  <TouchableOpacity>
                    <Text style={styles.viewAllText}>View All</Text>
                  </TouchableOpacity>
                }
              />
              {dashboardData.validationQueue.map((report, index) => (
                <View key={report.id || index} style={styles.validationItem}>
                  <View style={styles.validationContent}>
                    <Text style={styles.validationTitle}>{report.title}</Text>
                    <Text style={styles.validationLocation}>📍 {report.location}</Text>
                    <Text style={styles.validationStats}>
                      {report.validation_stats.confirmations} confirmations
                    </Text>
                  </View>
                  <Button
                    title="Validate"
                    variant="primary"
                    size="sm"
                    onPress={() => {/* Handle validation */}}
                  />
                </View>
              ))}
            </Card>
          )}

          {/* System Status */}
          <Card style={styles.statusCard}>
            <SectionHeader title="⚙️ System Status" subtitle="Service health monitoring" />
            <View style={styles.statusGrid}>
              <View style={styles.statusItem}>
                <View style={[styles.statusIndicator, { backgroundColor: theme.colors.success }]} />
                <Text style={styles.statusText}>AI Monitoring</Text>
              </View>
              <View style={styles.statusItem}>
                <View style={[styles.statusIndicator, { backgroundColor: theme.colors.success }]} />
                <Text style={styles.statusText}>Real-time Alerts</Text>
              </View>
              <View style={styles.statusItem}>
                <View style={[styles.statusIndicator, { backgroundColor: theme.colors.success }]} />
                <Text style={styles.statusText}>Media Processing</Text>
              </View>
              <View style={styles.statusItem}>
                <View style={[styles.statusIndicator, { backgroundColor: theme.colors.success }]} />
                <Text style={styles.statusText}>Community Validation</Text>
              </View>
            </View>
          </Card>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    ...theme.typography.h3,
    color: theme.colors.textInverse,
    fontWeight: '700',
  },
  headerSubtitle: {
    ...theme.typography.body2,
    color: 'rgba(255,255,255,0.95)',
    marginTop: theme.spacing.xs,
  },
  profileButton: {
    padding: theme.spacing.xs,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: 100,
  },
  statsCard: {
    marginTop: -theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  actionsCard: {
    marginBottom: theme.spacing.lg,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  quickAction: {
    width: '48%',
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  quickActionGradient: {
    padding: theme.spacing.lg,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  quickActionText: {
    ...theme.typography.caption,
    color: theme.colors.textInverse,
    marginTop: theme.spacing.sm,
    fontWeight: '600',
    textAlign: 'center',
  },
  alertsCard: {
    marginBottom: theme.spacing.lg,
  },
  uploadsCard: {
    marginBottom: theme.spacing.lg,
  },
  uploadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  uploadPreview: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  uploadContent: {
    flex: 1,
  },
  uploadType: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  uploadCredibility: {
    ...theme.typography.body2,
    color: theme.colors.text,
    fontWeight: '600',
  },
  validationCard: {
    marginBottom: theme.spacing.lg,
  },
  validationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  validationContent: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  validationTitle: {
    ...theme.typography.body1,
    color: theme.colors.text,
    fontWeight: '600',
  },
  validationLocation: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  validationStats: {
    ...theme.typography.caption,
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
  },
  statusCard: {
    marginBottom: theme.spacing['2xl'],
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: theme.spacing.sm,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: theme.spacing.sm,
  },
  statusText: {
    ...theme.typography.body2,
    color: theme.colors.text,
  },
  viewAllText: {
    ...theme.typography.body2,
    color: theme.colors.primary,
    fontWeight: '600',
  },
});

export default ComprehensiveDashboard;
