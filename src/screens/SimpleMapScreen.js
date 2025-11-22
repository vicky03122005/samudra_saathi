import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  Dimensions,
  FlatList,
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { MAP_CONFIG } from '../config/maps';
import { SocialAnalyticsService } from '../services/socialAnalyticsService';

const { width, height } = Dimensions.get('window');

const SimpleMapScreen = ({ navigation }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterLevel, setFilterLevel] = useState('all');
  const [trendingLocations, setTrendingLocations] = useState([]);

  useEffect(() => {
    initializeLocation();
    loadAlerts();
    loadTrendingLocations();

    // Set up real-time updates
    const subscription = SocialAnalyticsService.subscribeToAlerts(() => {
      loadAlerts();
    });

    return () => {
      if (subscription) {
        SocialAnalyticsService.unsubscribe?.(subscription);
      }
    };
  }, []);

  const initializeLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Location permission is required to show your position.',
          [{ text: 'OK' }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const userPos = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setUserLocation(userPos);
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const result = await SocialAnalyticsService.getMapAlerts({
        maxAge: 24,
        minConfidence: 0.3,
      });

      if (result.success) {
        setAlerts(result.data);
      } else {
        Alert.alert('Error', 'Failed to load alerts: ' + result.error);
      }
    } catch (error) {
      console.error('Error loading alerts:', error);
      Alert.alert('Error', 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  const loadTrendingLocations = async () => {
    try {
      const result = await SocialAnalyticsService.getTrendingLocations();
      if (result.success) {
        setTrendingLocations(result.data);
      }
    } catch (error) {
      console.error('Error loading trending locations:', error);
    }
  };

  const getAlertColor = (alertLevel) => {
    return MAP_CONFIG.alertColors[alertLevel] || MAP_CONFIG.alertColors.low;
  };

  const getAlertIcon = (alertLevel) => {
    switch (alertLevel) {
      case 'critical': return 'warning';
      case 'high': return 'alert-circle';
      case 'medium': return 'information-circle';
      case 'low': return 'checkmark-circle';
      default: return 'radio-button-on';
    }
  };

  const filteredAlerts = alerts.filter(alert => 
    filterLevel === 'all' || alert.alertLevel === filterLevel
  );

  const handleAlertPress = (alert) => {
    setSelectedAlert(alert);
    setModalVisible(true);
  };

  const AlertCard = ({ alert }) => (
    <TouchableOpacity 
      style={styles.alertCard}
      onPress={() => handleAlertPress(alert)}
    >
      <View style={styles.alertHeader}>
        <View style={[styles.alertBadge, { backgroundColor: getAlertColor(alert.alertLevel) }]}>
          <Ionicons 
            name={getAlertIcon(alert.alertLevel)} 
            size={16} 
            color="#ffffff" 
          />
          <Text style={styles.alertBadgeText}>
            {alert.alertLevel.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.alertTime}>
          {new Date(alert.timestamp).toLocaleTimeString()}
        </Text>
      </View>
      
      <Text style={styles.alertTitle}>{alert.title}</Text>
      <Text style={styles.alertDescription} numberOfLines={2}>
        {alert.description}
      </Text>
      
      <View style={styles.alertFooter}>
        <View style={styles.locationInfo}>
          <Ionicons name="location" size={14} color="#666" />
          <Text style={styles.locationText}>
            {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
          </Text>
        </View>
        <View style={styles.sourceInfo}>
          <Text style={styles.sourceText}>{alert.source}</Text>
          {alert.verified && (
            <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const AlertDetailModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {selectedAlert && (
            <>
              <View style={styles.modalHeader}>
                <View style={[styles.alertBadge, { backgroundColor: getAlertColor(selectedAlert.alertLevel) }]}>
                  <Ionicons 
                    name={getAlertIcon(selectedAlert.alertLevel)} 
                    size={20} 
                    color="#ffffff" 
                  />
                  <Text style={styles.alertBadgeText}>
                    {selectedAlert.alertLevel.toUpperCase()}
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody}>
                <Text style={styles.modalTitle}>{selectedAlert.title}</Text>
                <Text style={styles.modalDescription}>{selectedAlert.description}</Text>

                <View style={styles.modalDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="location" size={16} color="#666" />
                    <Text style={styles.detailText}>
                      {selectedAlert.latitude.toFixed(4)}, {selectedAlert.longitude.toFixed(4)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="time" size={16} color="#666" />
                    <Text style={styles.detailText}>
                      {new Date(selectedAlert.timestamp).toLocaleString()}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="person" size={16} color="#666" />
                    <Text style={styles.detailText}>
                      {selectedAlert.source}
                      {selectedAlert.verified && (
                        <Text> ✓</Text>
                      )}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="analytics" size={16} color="#666" />
                    <Text style={styles.detailText}>
                      Confidence: {Math.round(selectedAlert.confidence * 100)}%
                    </Text>
                  </View>

                  {selectedAlert.engagement && (
                    <View style={styles.detailRow}>
                      <Ionicons name="heart" size={16} color="#666" />
                      <Text style={styles.detailText}>
                        {selectedAlert.engagement} interactions
                      </Text>
                    </View>
                  )}
                </View>
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#2196F3', '#1976D2']}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ocean Alerts</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={loadAlerts}
        >
          <Ionicons name="refresh" size={24} color="#ffffff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Location Info */}
      {userLocation && (
        <View style={styles.locationBar}>
          <Ionicons name="location" size={16} color="#2196F3" />
          <Text style={styles.locationBarText}>
            Your Location: {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
          </Text>
        </View>
      )}

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'critical', 'high', 'medium', 'low'].map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.filterButton,
                filterLevel === level && styles.filterButtonActive,
                level !== 'all' && { backgroundColor: getAlertColor(level) + '20' }
              ]}
              onPress={() => setFilterLevel(level)}
            >
              <Text style={[
                styles.filterButtonText,
                filterLevel === level && styles.filterButtonTextActive
              ]}>
                {level === 'all' ? 'All Alerts' : level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{filteredAlerts.length}</Text>
          <Text style={styles.statLabel}>Active Alerts</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{trendingLocations.length}</Text>
          <Text style={styles.statLabel}>Hot Spots</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {filteredAlerts.filter(a => a.alertLevel === 'critical').length}
          </Text>
          <Text style={styles.statLabel}>Critical</Text>
        </View>
      </View>

      {/* Alerts List */}
      <View style={styles.alertsContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Loading alerts...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredAlerts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <AlertCard alert={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.alertsList}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="information-circle-outline" size={48} color="#ccc" />
                <Text style={styles.emptyText}>No alerts found</Text>
                <Text style={styles.emptySubtext}>Try adjusting your filters or check back later</Text>
              </View>
            }
          />
        )}
      </View>

      <AlertDetailModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    flex: 1,
    textAlign: 'center',
  },
  refreshButton: {
    padding: 5,
  },
  locationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  locationBarText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 5,
  },
  filterBar: {
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 10,
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  alertsContainer: {
    flex: 1,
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
  alertsList: {
    padding: 15,
  },
  alertCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  alertBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  alertTime: {
    fontSize: 12,
    color: '#666',
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  alertDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 10,
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  sourceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sourceText: {
    fontSize: 12,
    color: '#666',
    marginRight: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 15,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  closeButton: {
    padding: 5,
  },
  modalBody: {
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  modalDetails: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    flex: 1,
  },
});

export default SimpleMapScreen;
