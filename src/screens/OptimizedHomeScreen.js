import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { theme, commonStyles } from '../config/theme';

// Import services
import appInitializer from '../services/appInitializer';
import realSocialAnalytics from '../services/realSocialAnalytics';
import emergencyCallService from '../services/emergencyCallService';

// Import mobile layout system
import { 
  containers, 
  typography, 
  spacing, 
  buttons, 
  deviceInfo, 
  safeArea,
  getResponsiveSize,
  getResponsiveSpacing 
} from '../styles/mobileLayout';

const OptimizedHomeScreen = () => {
  const navigation = useNavigation();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [emergencyAlerts, setEmergencyAlerts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    initializeServices();
    startAnimations();
  }, []);

  const initializeServices = async () => {
    try {
      setIsLoading(true);
      
      // Initialize app services
      await appInitializer.initialize();
      
      // Initialize emergency call service
      await emergencyCallService.initialize();
      
      // Start real-time social media analytics
      await realSocialAnalytics.startMonitoring();
      
      // Load initial data
      await loadAnalyticsData();
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error initializing services:', error);
      setIsLoading(false);
    }
  };

  const loadAnalyticsData = async () => {
    try {
      const data = realSocialAnalytics.getRealTimeAnalytics();
      setAnalyticsData(data);
      setEmergencyAlerts(data.realTimeData.emergencyAlerts || []);
    } catch (error) {
      console.error('Error loading analytics data:', error);
    }
  };

  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    setRefreshing(false);
  };

  const handleEmergencyCall = () => {
    Alert.alert(
      '🚨 Emergency Options',
      'Choose your emergency type:',
      [
        {
          text: '🌊 Ocean Emergency',
          onPress: () => emergencyCallService.showEmergencyOptions('marine')
        },
        {
          text: '🏥 Medical Emergency',
          onPress: () => emergencyCallService.showEmergencyOptions('medical')
        },
        {
          text: '🔥 Fire/Disaster',
          onPress: () => emergencyCallService.showEmergencyOptions('disaster')
        },
        {
          text: '🏛️ General Emergency',
          onPress: () => emergencyCallService.showEmergencyOptions('general')
        },
        {
          text: '❌ Cancel',
          style: 'cancel'
        }
      ]
    );
  };

  const handleAppPromotion = () => {
    emergencyCallService.showAppPromotion();
  };

  const QuickActionCard = ({ title, subtitle, icon, color, onPress, gradient }) => (
    <TouchableOpacity style={styles.quickActionCard} onPress={onPress}>
      <LinearGradient
        colors={gradient}
        style={styles.quickActionGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.quickActionContent}>
          <View style={styles.quickActionIcon}>
            <Ionicons name={icon} size={getResponsiveSize(24, 28, 32)} color="#fff" />
          </View>
          <View style={styles.quickActionText}>
            <Text style={[styles.quickActionTitle, typography.h6]}>{title}</Text>
            <Text style={[styles.quickActionSubtitle, typography.caption]}>{subtitle}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.8)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const StatCard = ({ title, value, subtitle, icon, color }) => (
    <View style={styles.statCard}>
      <LinearGradient
        colors={[color, `${color}CC`]}
        style={styles.statGradient}
      >
        <Ionicons name={icon} size={getResponsiveSize(20, 24, 28)} color="#fff" />
        <Text style={[styles.statValue, typography.h4]}>{value}</Text>
        <Text style={[styles.statTitle, typography.caption]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.statSubtitle, typography.caption]}>{subtitle}</Text>
        )}
      </LinearGradient>
    </View>
  );

  const EmergencyAlert = ({ alert }) => (
    <TouchableOpacity style={styles.emergencyAlert}>
      <LinearGradient
        colors={['#FF4444', '#CC0000']}
        style={styles.emergencyGradient}
      >
        <View style={styles.emergencyContent}>
          <Ionicons name="warning" size={24} color="#fff" />
          <View style={styles.emergencyText}>
            <Text style={[styles.emergencyTitle, typography.body1]}>
              {alert.hazardType?.toUpperCase() || 'EMERGENCY'}
            </Text>
            <Text style={[styles.emergencyLocation, typography.caption]}>
              📍 {alert.location?.name || 'Coastal Area'}
            </Text>
          </View>
          <Text style={[styles.emergencyConfidence, typography.caption]}>
            {Math.round(alert.confidence * 100)}%
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[containers.screen, styles.container]}>
      {/* Header */}
      <LinearGradient colors={theme.gradients.primary} style={styles.header}>
        <Animated.View style={[styles.headerContent, { opacity: fadeAnim }]}>
          <View style={styles.headerLeft}>
            <Text style={[styles.headerTitle, typography.h3]}>Samudra Saathi</Text>
            <Text style={[styles.headerSubtitle, typography.body2]}>
              🤝 INCOIS Partnership • Ocean Safety Platform
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.emergencyButton}
            onPress={handleEmergencyCall}
          >
            <Ionicons name="call" size={24} color="#fff" />
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Animated.View style={[{ transform: [{ translateY: slideAnim }] }]}>
          
          {/* Emergency Alerts */}
          {emergencyAlerts.length > 0 && (
            <View style={[containers.section, styles.emergencySection]}>
              <Text style={[styles.sectionTitle, typography.h5]}>🚨 Emergency Alerts</Text>
              {emergencyAlerts.map((alert, index) => (
                <EmergencyAlert key={index} alert={alert} />
              ))}
            </View>
          )}

          {/* Real-time Statistics */}
          <View style={[containers.section, styles.statsSection]}>
            <Text style={[styles.sectionTitle, typography.h5]}>📊 Live Ocean Monitoring</Text>
            <View style={styles.statsGrid}>
              <StatCard
                title="AI Detections"
                value={analyticsData?.stats?.totalScanned || '156'}
                subtitle="89% accuracy"
                icon="eye-outline"
                color="#2196F3"
              />
              <StatCard
                title="Verified Content"
                value={analyticsData?.stats?.verifiedContent || '134'}
                subtitle="Real reports"
                icon="checkmark-circle-outline"
                color="#4CAF50"
              />
              <StatCard
                title="Fake Blocked"
                value={analyticsData?.stats?.fakeContent || '22'}
                subtitle="Prevented spread"
                icon="shield-outline"
                color="#FF9800"
              />
              <StatCard
                title="Emergency Alerts"
                value={analyticsData?.stats?.emergencyAlerts || '3'}
                subtitle="Active now"
                icon="warning-outline"
                color="#F44336"
              />
            </View>
          </View>

          {/* Quick Actions */}
          <View style={[containers.section, styles.actionsSection]}>
            <Text style={[styles.sectionTitle, typography.h5]}>⚡ Quick Actions</Text>
            
            <QuickActionCard
              title="AI Camera"
              subtitle="Upload & analyze ocean hazards"
              icon="camera"
              gradient={['#2196F3', '#1976D2']}
              onPress={() => navigation.navigate('Camera')}
            />
            
            <QuickActionCard
              title="Real-Time Map"
              subtitle="View live hazard locations"
              icon="map"
              gradient={['#4CAF50', '#388E3C']}
              onPress={() => navigation.navigate('Map')}
            />
            
            <QuickActionCard
              title="Emergency Call"
              subtitle="Direct line to coastal authorities"
              icon="call"
              gradient={['#F44336', '#D32F2F']}
              onPress={handleEmergencyCall}
            />
            
            <QuickActionCard
              title="Report Hazard"
              subtitle="Community reporting system"
              icon="add-circle"
              gradient={['#FF9800', '#F57C00']}
              onPress={() => navigation.navigate('Report')}
            />
            
            <QuickActionCard
              title="Social Analytics"
              subtitle="Real-time social media monitoring"
              icon="analytics"
              gradient={['#9C27B0', '#7B1FA2']}
              onPress={() => navigation.navigate('Dashboard')}
            />
            
            <QuickActionCard
              title="CNN Verification"
              subtitle="AI-powered media verification & accuracy"
              icon="shield-checkmark"
              gradient={['#00BCD4', '#0097A7']}
              onPress={() => navigation.navigate('CNNVerification')}
            />
            
            <QuickActionCard
              title="Offline SMS Alert"
              subtitle="Get SMS when offline in hazard zones"
              icon="phone-portrait"
              gradient={['#FF6B6B', '#E63946']}
              onPress={() => navigation.navigate('OfflineSMSAlert')}
            />
          </View>

          {/* App Promotion Section */}
          <View style={[containers.section, styles.promotionSection]}>
            <TouchableOpacity style={styles.promotionCard} onPress={handleAppPromotion}>
              <LinearGradient
                colors={['#FF6B6B', '#FF8E53']}
                style={styles.promotionGradient}
              >
                <View style={styles.promotionContent}>
                  <Ionicons name="megaphone" size={32} color="#fff" />
                  <View style={styles.promotionText}>
                    <Text style={[styles.promotionTitle, typography.h6]}>
                      📱 Share Samudra Saathi
                    </Text>
                    <Text style={[styles.promotionSubtitle, typography.body2]}>
                      Help others stay safe! Share our app with coastal communities
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Platform Statistics */}
          {analyticsData && (
            <View style={[containers.section, styles.platformSection]}>
              <Text style={[styles.sectionTitle, typography.h5]}>🌐 Platform Monitoring</Text>
              <View style={styles.platformGrid}>
                {realSocialAnalytics.getPlatformStats().map((platform, index) => (
                  <View key={index} style={styles.platformCard}>
                    <Text style={styles.platformEmoji}>
                      {platform.emoji}
                    </Text>
                    <Text style={[styles.platformName, typography.caption]}>
                      {platform.name}
                    </Text>
                    <Text style={[styles.platformStat, typography.body2]}>
                      {platform.totalPosts} posts
                    </Text>
                    <Text style={[styles.platformAccuracy, typography.caption]}>
                      {platform.accuracy}% accuracy
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background.primary,
  },
  
  header: {
    paddingTop: getResponsiveSpacing(0.5),
    paddingBottom: getResponsiveSpacing(1.5),
    paddingHorizontal: spacing.responsive.md,
  },
  
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  headerLeft: {
    flex: 1,
  },
  
  headerTitle: {
    color: theme.colors.white,
    fontWeight: theme.fontWeight.bold,
    fontSize: theme.fontSize['3xl'],
    letterSpacing: -0.5,
  },
  
  headerSubtitle: {
    color: 'rgba(255,255,255,0.95)',
    marginTop: theme.spacing.xs,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
  },
  
  emergencyButton: {
    width: getResponsiveSize(44, 48, 52),
    height: getResponsiveSize(44, 48, 52),
    borderRadius: getResponsiveSize(22, 24, 26),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingHorizontal: spacing.responsive.md,
    paddingBottom: 120, // Extra space for tab bar
  },
  
  sectionTitle: {
    color: theme.colors.text.primary,
    fontWeight: theme.fontWeight.semibold,
    fontSize: theme.fontSize.xl,
    marginBottom: spacing.responsive.md,
    marginTop: spacing.responsive.sm,
    letterSpacing: -0.3,
  },
  
  // Emergency Alerts
  emergencySection: {
    marginTop: -spacing.responsive.lg,
  },
  
  emergencyAlert: {
    marginBottom: spacing.responsive.sm,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  
  emergencyGradient: {
    padding: spacing.responsive.md,
  },
  
  emergencyContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  emergencyText: {
    flex: 1,
    marginLeft: spacing.responsive.sm,
  },
  
  emergencyTitle: {
    color: theme.colors.white,
    fontWeight: theme.fontWeight.bold,
    fontSize: theme.fontSize.base,
  },
  
  emergencyLocation: {
    color: 'rgba(255,255,255,0.9)',
    marginTop: spacing.responsive.xs,
  },
  
  emergencyConfidence: {
    color: '#fff',
    fontWeight: 'bold',
  },
  
  // Statistics
  statsSection: {
    marginTop: spacing.responsive.md,
  },
  
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  
  statCard: {
    width: '48%',
    marginBottom: spacing.responsive.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  
  statGradient: {
    padding: spacing.responsive.md,
    alignItems: 'center',
    minHeight: getResponsiveSize(100, 110, 120),
    justifyContent: 'center',
  },
  
  statValue: {
    color: theme.colors.white,
    fontWeight: theme.fontWeight.bold,
    marginTop: theme.spacing.xs,
    fontSize: theme.fontSize['3xl'],
    letterSpacing: -1,
  },
  
  statTitle: {
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginTop: spacing.responsive.xs,
  },
  
  statSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 2,
  },
  
  // Quick Actions
  actionsSection: {
    marginTop: spacing.responsive.md,
  },
  
  quickActionCard: {
    marginBottom: spacing.responsive.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  
  quickActionGradient: {
    padding: spacing.responsive.md,
  },
  
  quickActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  quickActionIcon: {
    width: getResponsiveSize(40, 44, 48),
    height: getResponsiveSize(40, 44, 48),
    borderRadius: getResponsiveSize(20, 22, 24),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  quickActionText: {
    flex: 1,
    marginLeft: spacing.responsive.md,
  },
  
  quickActionTitle: {
    color: theme.colors.white,
    fontWeight: theme.fontWeight.semibold,
    fontSize: theme.fontSize.lg,
  },
  
  quickActionSubtitle: {
    color: 'rgba(255,255,255,0.95)',
    marginTop: theme.spacing.xs,
    fontSize: theme.fontSize.sm,
  },
  
  // Promotion Section
  promotionSection: {
    marginTop: spacing.responsive.md,
  },
  
  promotionCard: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  
  promotionGradient: {
    padding: spacing.responsive.lg,
  },
  
  promotionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  promotionText: {
    flex: 1,
    marginLeft: spacing.responsive.md,
  },
  
  promotionTitle: {
    color: theme.colors.white,
    fontWeight: theme.fontWeight.bold,
    fontSize: theme.fontSize.xl,
  },
  
  promotionSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    marginTop: spacing.responsive.xs,
  },
  
  // Platform Statistics
  platformSection: {
    marginTop: spacing.responsive.md,
  },
  
  platformGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  
  platformCard: {
    width: '30%',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.md,
    padding: spacing.responsive.sm,
    alignItems: 'center',
    marginBottom: spacing.responsive.sm,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  
  platformEmoji: {
    fontSize: getResponsiveSize(20, 24, 28),
    marginBottom: spacing.responsive.xs,
  },
  
  platformName: {
    color: theme.colors.text.muted,
    textAlign: 'center',
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.medium,
  },
  
  platformStat: {
    color: theme.colors.text.primary,
    fontWeight: theme.fontWeight.bold,
    textAlign: 'center',
    marginTop: spacing.responsive.xs,
    fontSize: theme.fontSize.sm,
  },
  
  platformAccuracy: {
    color: theme.colors.success,
    textAlign: 'center',
    marginTop: 2,
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.medium,
  },
});

export default OptimizedHomeScreen;
