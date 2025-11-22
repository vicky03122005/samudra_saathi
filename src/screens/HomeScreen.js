import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import appInitializer from '../services/appInitializer';
import realSocialAnalytics from '../services/realSocialAnalytics';
import emergencyCallService from '../services/emergencyCallService';
import { containers, typography, spacing, buttons, deviceInfo } from '../styles/mobileLayout';

const { width, height } = Dimensions.get('window');

const HomeScreen = () => {
  const navigation = useNavigation();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [emergencyAlerts, setEmergencyAlerts] = useState([]);
  // Mock data for now
  const hazards = [
    { id: '1', severity: 'high', type: 'tsunami', title: 'High Waves Alert' },
    { id: '2', severity: 'medium', type: 'storm', title: 'Storm Warning' },
    { id: '3', severity: 'low', type: 'debris', title: 'Debris Spotted' }
  ];
  const notifications = [];
  const getRecentHazards = () => hazards;
  
  const scrollY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Initialize app services
    const initializeApp = async () => {
      try {
        await appInitializer.initialize();
      } catch (error) {
        console.error('App initialization error:', error);
      }
    };

    initializeApp();

    // Entrance animations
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
  }, []);

  const recentHazards = getRecentHazards();

  const StatCard = ({ number, label, colors, icon }) => (
    <Animated.View
      style={[
        styles.statCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <LinearGradient
        colors={colors}
        style={styles.statGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* 3D Shadow Effect */}
        <View style={styles.cardShadow} />
        
        {/* Card Content */}
        <View style={styles.cardContent}>
          <View style={styles.iconContainer}>
            <Ionicons name={icon} size={28} color="#fff" />
          </View>
          <Text style={styles.statNumber}>{number}</Text>
          <Text style={styles.statLabel}>{label}</Text>
        </View>
        
        {/* 3D Highlight */}
        <View style={styles.cardHighlight} />
      </LinearGradient>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Hero Section with Parallax */}
        <Animated.View
          style={[
            styles.heroSection,
            {
              transform: [
                {
                  translateY: scrollY.interpolate({
                    inputRange: [0, 300],
                    outputRange: [0, -150],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={['#0D47A1', '#1565C0', '#1976D2', '#2196F3', '#42A5F5']}
            style={styles.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Ocean Wave Pattern Background */}
            <View style={styles.wavePattern}>
              <Text style={styles.waveEmoji1}>🌊</Text>
              <Text style={styles.waveEmoji2}>🌊</Text>
              <Text style={styles.waveEmoji3}>🌊</Text>
            </View>
            <Animated.View
              style={[
                styles.heroContent,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Text style={styles.heroEmoji}>🌊</Text>
              <Text style={styles.heroTitle}>Samudra Saathi</Text>
              <Text style={styles.heroSubtitle}>Ocean Guardian Platform</Text>
              
              {/* INCOIS Partnership Badge */}
              <View style={styles.partnershipBadge}>
                <Text style={styles.partnershipText}>🤝 In Partnership with</Text>
                <Text style={styles.incoisText}>INCOIS</Text>
                <Text style={styles.incoisSubtext}>Indian National Centre for Ocean Information Services</Text>
              </View>
              
              <Text style={styles.heroDescription}>
                Integrated Platform for Crowdsourced Ocean Hazard Reporting and Social Media Analytics
              </Text>
              
              <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => navigation.navigate('Report')}
              >
                <LinearGradient
                  colors={['#FF5722', '#FF7043']}
                  style={styles.ctaGradient}
                >
                  <Ionicons name="add-circle" size={20} color="#fff" />
                  <Text style={styles.ctaText}>Report Hazard</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </LinearGradient>
        </Animated.View>

        {/* Stats Section */}
        <View style={styles.statsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🌊 Live Ocean Status</Text>
            <Text style={styles.sectionSubtitle}>Real-time monitoring powered by INCOIS</Text>
          </View>
          <View style={styles.statsGrid}>
            <StatCard
              number={hazards.length}
              label="Total Hazards"
              colors={['#1E88E5', '#42A5F5', '#64B5F6']}
              icon="warning-outline"
            />
            <StatCard
              number={recentHazards.length}
              label="Recent Alerts"
              colors={['#FB8C00', '#FFA726', '#FFB74D']}
              icon="time-outline"
            />
            <StatCard
              number={hazards.filter(h => h.severity === 'high').length}
              label="Critical"
              colors={['#E53935', '#EF5350', '#F44336']}
              icon="alert-circle-outline"
            />
            <StatCard
              number={notifications.length}
              label="Notifications"
              colors={['#43A047', '#66BB6A', '#81C784']}
              icon="notifications-outline"
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⚡ Quick Actions</Text>
            <Text style={styles.sectionSubtitle}>Access key features instantly</Text>
          </View>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('RealTimeMap')}
            >
              <LinearGradient 
                colors={['#1565C0', '#1976D2', '#2196F3']} 
                style={styles.actionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.actionHighlight} />
                <View style={styles.actionContent}>
                  <Ionicons name="map" size={24} color="#fff" />
                  <Text style={styles.actionText}>Real-Time Map</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Analytics')}
            >
              <LinearGradient 
                colors={['#2E7D32', '#388E3C', '#4CAF50']} 
                style={styles.actionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.actionHighlight} />
                <View style={styles.actionContent}>
                  <Ionicons name="analytics" size={24} color="#fff" />
                  <Text style={styles.actionText}>AI Analytics</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('UserProfile')}
            >
              <LinearGradient 
                colors={['#7B1FA2', '#8E24AA', '#9C27B0']} 
                style={styles.actionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.actionHighlight} />
                <View style={styles.actionContent}>
                  <Ionicons name="person-circle" size={24} color="#fff" />
                  <Text style={styles.actionText}>Profile</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('MediaUpload')}
            >
              <LinearGradient 
                colors={['#D84315', '#F4511E', '#FF5722']} 
                style={styles.actionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.actionHighlight} />
                <View style={styles.actionContent}>
                  <Ionicons name="camera" size={24} color="#fff" />
                  <Text style={styles.actionText}>AI Camera</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingBottom: 120, // Add padding for floating tab bar
  },
  heroSection: {
    height: height * 0.65,
  },
  heroGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  wavePattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  waveEmoji1: {
    position: 'absolute',
    fontSize: 80,
    top: '20%',
    left: '10%',
    opacity: 0.3,
  },
  waveEmoji2: {
    position: 'absolute',
    fontSize: 60,
    top: '60%',
    right: '15%',
    opacity: 0.2,
  },
  waveEmoji3: {
    position: 'absolute',
    fontSize: 100,
    bottom: '10%',
    left: '60%',
    opacity: 0.15,
  },
  heroContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 1,
  },
  partnershipBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  partnershipText: {
    fontSize: 12,
    color: '#E3F2FD',
    marginBottom: 4,
  },
  incoisText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 2,
  },
  incoisSubtext: {
    fontSize: 10,
    color: '#BBDEFB',
    textAlign: 'center',
    marginTop: 2,
  },
  heroEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 18,
    color: '#E3F2FD',
    textAlign: 'center',
    marginBottom: 16,
  },
  heroDescription: {
    fontSize: 16,
    color: '#BBDEFB',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  ctaButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsSection: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 60) / 2,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 15,
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
    position: 'relative',
    minHeight: 120,
    justifyContent: 'center',
  },
  cardShadow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  cardContent: {
    alignItems: 'center',
    zIndex: 2,
  },
  cardHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  iconContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  statLabel: {
    fontSize: 13,
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  quickActions: {
    padding: 20,
    backgroundColor: '#f8fafc',
    marginBottom: 40, // Extra space for floating tab bar
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 12,
  },
  actionGradient: {
    paddingVertical: 18,
    position: 'relative',
    minHeight: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  actionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default HomeScreen;
