import React, { useState, useEffect, useRef } from 'react';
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
} from 'react-native';
import ExpoMapView, { Marker, Circle } from 'expo-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { MAP_CONFIG } from '../config/maps';
import { SocialAnalyticsService } from '../services/socialAnalyticsService';

const { width, height } = Dimensions.get('window');

const MapScreen = ({ navigation }) => {
  const [region, setRegion] = useState(MAP_CONFIG.initialRegion);
  const [userLocation, setUserLocation] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterLevel, setFilterLevel] = useState('all');
  const [trendingLocations, setTrendingLocations] = useState([]);
  const mapRef = useRef(null);

  useEffect(() => {
    initializeMap();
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

  const initializeMap = async () => {
    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Location permission is required to show your position on the map.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Get user's current location
      const location = await Location.getCurrentPositionAsync({});
      const userPos = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setUserLocation(userPos);

      // Update region to user's location if they're near the coast
      const isNearCoast = MAP_CONFIG.coastalRegions.some(coast => {
        const distance = calculateDistance(userPos, coast);
        return distance < 100; // Within 100km of coast
      });

      if (isNearCoast) {
        setRegion({
          ...userPos,
          latitudeDelta: 2.0,
          longitudeDelta: 2.0,
        });
      }
    } catch (error) {
      console.error('Error initializing map:', error);
    }
  };

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const result = await SocialAnalyticsService.getMapAlerts({
        maxAge: 24, // Last 24 hours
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

  const calculateDistance = (point1, point2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (point2.latitude - point1.latitude) * Math.PI / 180;
    const dLon = (point2.longitude - point1.longitude) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(point1.latitude * Math.PI / 180) * Math.cos(point2.latitude * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getMarkerColor = (alertLevel) => {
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

  const handleMarkerPress = (alert) => {
    setSelectedAlert(alert);
    setModalVisible(true);
  };

  const centerOnLocation = (location) => {
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 1.0,
        longitudeDelta: 1.0,
      }, 1000);
    }
  };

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
                <View style={[styles.alertBadge, { backgroundColor: getMarkerColor(selectedAlert.alertLevel) }]}>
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
                        <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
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

                <TouchableOpacity 
                  style={styles.navigateButton}
                  onPress={() => {
                    setModalVisible(false);
                    centerOnLocation(selectedAlert);
                  }}
                >
                  <Ionicons name="navigate" size={20} color="#ffffff" />
                  <Text style={styles.navigateButtonText}>Center on Map</Text>
                </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Ocean Alert Map</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={loadAlerts}
        >
          <Ionicons name="refresh" size={24} color="#ffffff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'critical', 'high', 'medium', 'low'].map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.filterButton,
                filterLevel === level && styles.filterButtonActive,
                level !== 'all' && { backgroundColor: getMarkerColor(level) + '20' }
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

      {/* Map */}
      <View style={styles.mapContainer}>
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Loading alerts...</Text>
          </View>
        )}

        <ExpoMapView
          ref={mapRef}
          style={styles.map}
          initialRegion={region}
          showsUserLocation={true}
          showsMyLocationButton={true}
          showsCompass={true}
          showsScale={true}
        >
          {/* User Location Marker */}
          {userLocation && (
            <Marker
              coordinate={userLocation}
              title="Your Location"
              pinColor="#2196F3"
            >
              <View style={styles.userLocationMarker}>
                <Ionicons name="person" size={20} color="#ffffff" />
              </View>
            </Marker>
          )}

          {/* Alert Markers */}
          {filteredAlerts.map((alert) => (
            <Marker
              key={alert.id}
              coordinate={{
                latitude: alert.latitude,
                longitude: alert.longitude,
              }}
              title={alert.title}
              description={alert.description}
              onPress={() => handleMarkerPress(alert)}
            >
              <View style={[
                styles.alertMarker,
                { backgroundColor: getMarkerColor(alert.alertLevel) }
              ]}>
                <Ionicons 
                  name={getAlertIcon(alert.alertLevel)} 
                  size={16} 
                  color="#ffffff" 
                />
              </View>
            </Marker>
          ))}

          {/* Trending Location Circles */}
          {trendingLocations.map((location, index) => (
            <Circle
              key={`trending-${index}`}
              center={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              radius={location.count * 5000} // Radius based on alert count
              fillColor={getMarkerColor(location.maxAlertLevel) + '20'}
              strokeColor={getMarkerColor(location.maxAlertLevel)}
              strokeWidth={2}
            />
          ))}
        </ExpoMapView>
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
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  userLocationMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  alertMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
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
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  alertBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 5,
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
  navigateButton: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  navigateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default MapScreen;
