/**
 * Offline Notification Demo Screen
 * Example integration of the offline notification system
 * Use this screen to test and understand the offline notification features
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator
} from 'react-native';
import offlineAlertDeliveryService from '../services/offlineAlertDeliveryService';
import * as Location from 'expo-location';

export default function OfflineNotificationDemo() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [systemStatus, setSystemStatus] = useState(null);
  const [stats, setStats] = useState({});
  const [isOnline, setIsOnline] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeSystem();
  }, []);

  const initializeSystem = async () => {
    try {
      console.log('🚀 Initializing offline notification demo...');
      
      // Initialize the offline system
      const success = await offlineAlertDeliveryService.initialize();
      setIsInitialized(success);

      if (success) {
        // Get system status
        await updateStatus();

        // Request location permission
        await requestLocation();

        // Set up listener for system events
        offlineAlertDeliveryService.addListener((event, data) => {
          console.log('System event:', event);
          if (event === 'networkStatusChanged') {
            setIsOnline(data.isOnline);
            updateStatus();
          } else if (event === 'statsUpdated') {
            setStats(data);
          }
        });
      }
    } catch (error) {
      console.error('Initialization error:', error);
      Alert.alert('Error', 'Failed to initialize offline notification system');
    } finally {
      setLoading(false);
    }
  };

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });

        const address = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        });

        setUserLocation({
          name: address[0]?.city || address[0]?.district || 'Current Location',
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        });
      }
    } catch (error) {
      console.error('Location error:', error);
    }
  };

  const updateStatus = async () => {
    try {
      const status = await offlineAlertDeliveryService.getSystemStatus();
      setSystemStatus(status);
      setStats(status.delivery);
      setIsOnline(status.sync.isOnline);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const sendTestAlert = async (severity) => {
    try {
      const alert = {
        type: 'test',
        severity: severity,
        title: `Test ${severity.toUpperCase()} Alert`,
        description: `This is a test ${severity} severity ocean hazard alert from the offline notification system.`,
        location: userLocation || {
          name: 'Test Location',
          latitude: 19.0760,
          longitude: 72.8777
        },
        confidence: 0.95,
        is_verified: true,
        source: 'demo_screen',
        metadata: {
          testAlert: true,
          timestamp: new Date().toISOString()
        }
      };

      const result = await offlineAlertDeliveryService.createAndDeliverAlert(alert);

      if (result.success) {
        Alert.alert(
          '✅ Alert Sent!',
          `Status: ${result.delivered ? 'Delivered Immediately' : 'Queued for Delivery'}\n\n` +
          `Alert ID: ${result.alertId}\n` +
          `Location: ${userLocation?.name || 'Test Location'}\n` +
          `Network: ${isOnline ? 'Online' : 'Offline'}`,
          [{ text: 'OK', onPress: updateStatus }]
        );
      } else {
        Alert.alert('❌ Failed', result.error);
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const runSystemTest = async () => {
    setLoading(true);
    try {
      const results = await offlineAlertDeliveryService.runSystemTest();
      
      Alert.alert(
        'System Test Results',
        `${results.passed}/${results.total} tests passed\n\n` +
        `Database: ${results.results.database ? '✅' : '❌'}\n` +
        `Notifications: ${results.results.notifications ? '✅' : '❌'}\n` +
        `Sync: ${results.results.sync ? '✅' : '❌'}\n` +
        `Background: ${results.results.backgroundTasks ? '✅' : '❌'}\n` +
        `Delivery: ${results.results.alertDelivery ? '✅' : '❌'}`,
        [{ text: 'OK', onPress: updateStatus }]
      );
    } catch (error) {
      Alert.alert('Test Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const forceSyncNow = async () => {
    setLoading(true);
    try {
      const result = await offlineAlertDeliveryService.syncNow();
      
      if (result.success) {
        Alert.alert(
          '✅ Sync Complete',
          `Alerts synced: ${result.results.alerts.pushed}\n` +
          `Alerts fetched: ${result.results.alerts.pulled}\n` +
          `Queue items synced: ${result.results.queue.synced}`,
          [{ text: 'OK', onPress: updateStatus }]
        );
      } else {
        Alert.alert('Sync Failed', result.message || result.error);
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data?',
      'This will delete all alerts, notifications, and sync data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await offlineAlertDeliveryService.clearAllData();
            await updateStatus();
            Alert.alert('✅ Success', 'All data cleared');
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Initializing System...</Text>
      </View>
    );
  }

  if (!isInitialized) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>❌ System Failed to Initialize</Text>
        <TouchableOpacity style={styles.button} onPress={initializeSystem}>
          <Text style={styles.buttonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🔔 Offline Notification System</Text>
        <Text style={styles.subtitle}>Demo & Testing Interface</Text>
      </View>

      {/* Status Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>System Status</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Network:</Text>
          <Text style={[styles.statusValue, { color: isOnline ? '#4CAF50' : '#F44336' }]}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Location:</Text>
          <Text style={styles.statusValue}>
            {userLocation ? `📍 ${userLocation.name}` : '❌ Not available'}
          </Text>
        </View>
      </View>

      {/* Statistics Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Statistics</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.activeAlerts || 0}</Text>
            <Text style={styles.statLabel}>Active Alerts</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.queuedNotifications || 0}</Text>
            <Text style={styles.statLabel}>Queued</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalDelivered || 0}</Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.unsyncedAlerts || 0}</Text>
            <Text style={styles.statLabel}>Unsynced</Text>
          </View>
        </View>
      </View>

      {/* Test Alerts Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Send Test Alerts</Text>
        <Text style={styles.cardSubtitle}>Test different severity levels</Text>
        
        <TouchableOpacity 
          style={[styles.alertButton, styles.criticalButton]}
          onPress={() => sendTestAlert('critical')}
        >
          <Text style={styles.alertButtonText}>🚨 Send CRITICAL Alert</Text>
          <Text style={styles.alertButtonSubtext}>Immediate delivery</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.alertButton, styles.highButton]}
          onPress={() => sendTestAlert('high')}
        >
          <Text style={styles.alertButtonText}>⚠️ Send HIGH Alert</Text>
          <Text style={styles.alertButtonSubtext}>High priority</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.alertButton, styles.mediumButton]}
          onPress={() => sendTestAlert('medium')}
        >
          <Text style={styles.alertButtonText}>🔔 Send MEDIUM Alert</Text>
          <Text style={styles.alertButtonSubtext}>Normal priority</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.alertButton, styles.lowButton]}
          onPress={() => sendTestAlert('low')}
        >
          <Text style={styles.alertButtonText}>💡 Send LOW Alert</Text>
          <Text style={styles.alertButtonSubtext}>Low priority</Text>
        </TouchableOpacity>
      </View>

      {/* Actions Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>System Actions</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={runSystemTest}>
          <Text style={styles.actionButtonText}>🧪 Run System Test</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={forceSyncNow}>
          <Text style={styles.actionButtonText}>🔄 Force Sync Now</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={requestLocation}>
          <Text style={styles.actionButtonText}>📍 Update Location</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={updateStatus}>
          <Text style={styles.actionButtonText}>♻️ Refresh Status</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.dangerButton]} 
          onPress={clearAllData}
        >
          <Text style={styles.actionButtonText}>🗑️ Clear All Data</Text>
        </TouchableOpacity>
      </View>

      {/* Info Section */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ How It Works</Text>
        <Text style={styles.infoText}>
          • Critical/High alerts: Delivered immediately{'\n'}
          • Medium/Low alerts: Queued for batch delivery{'\n'}
          • Offline alerts: Saved and sent when online{'\n'}
          • Background sync: Every 5 minutes{'\n'}
          • Background tasks: Every 15 minutes{'\n'}
          • Nearby hazards: Within 10 km radius
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Offline Notification System v1.0{'\n'}
          Ready for Production 🚀
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 18,
    color: '#F44336',
    marginBottom: 24,
    textAlign: 'center',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  card: {
    backgroundColor: '#fff',
    margin: 12,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statusLabel: {
    fontSize: 16,
    color: '#666',
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    padding: 12,
    minWidth: '45%',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  alertButton: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  criticalButton: {
    backgroundColor: '#F44336',
  },
  highButton: {
    backgroundColor: '#FF9800',
  },
  mediumButton: {
    backgroundColor: '#FFC107',
  },
  lowButton: {
    backgroundColor: '#4CAF50',
  },
  alertButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  alertButtonSubtext: {
    fontSize: 12,
    color: '#fff',
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.9,
  },
  actionButton: {
    backgroundColor: '#2196F3',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    margin: 12,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#1565C0',
    lineHeight: 22,
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
