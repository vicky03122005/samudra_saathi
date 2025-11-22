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
} from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SocialAnalyticsService } from '../services/socialAnalyticsService';
import { NotificationService } from '../services/notificationService';

const { width, height } = Dimensions.get('window');

const GoogleMapScreen = ({ navigation }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [mapRegion, setMapRegion] = useState({
    latitude: 20.5937,
    longitude: 78.9629,
    latitudeDelta: 15,
    longitudeDelta: 15,
  });

  useEffect(() => {
    initializeLocation();
    loadAlerts();
    
    // Set up real-time updates
    const interval = setInterval(() => {
      loadAlerts();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const initializeLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'Please enable location permission to show your position on the map.',
          [{ text: 'OK' }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      const userPos = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      setUserLocation(userPos);
      
      // Update map region to user location if in India
      if (userPos.latitude >= 8 && userPos.latitude <= 37 && 
          userPos.longitude >= 68 && userPos.longitude <= 97) {
        setMapRegion({
          latitude: userPos.latitude,
          longitude: userPos.longitude,
          latitudeDelta: 2,
          longitudeDelta: 2,
        });
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Location Error', 'Could not get your current location.');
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
        
        // Process alerts for notifications
        await NotificationService.processAlertsForNotifications(result.data);
      } else {
        console.log('Failed to load alerts:', result.error);
      }
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAlertColor = (alertLevel) => {
    switch (alertLevel) {
      case 'critical': return '#FF1744';
      case 'high': return '#FF6B6B';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#2196F3';
    }
  };

  const handleAlertPress = (alert) => {
    setSelectedAlert(alert);
    setModalVisible(true);
  };

  const focusOnIndia = () => {
    setMapRegion({
      latitude: 20.5937,
      longitude: 78.9629,
      latitudeDelta: 15,
      longitudeDelta: 15,
    });
  };

  const focusOnUserLocation = () => {
    if (userLocation) {
      setMapRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 1,
        longitudeDelta: 1,
      });
    } else {
      Alert.alert('Location Not Available', 'Your location is not available. Please enable location services.');
    }
  };

  const customMapStyle = [
    {
      featureType: 'water',
      elementType: 'geometry',
      stylers: [{ color: '#4A90E2' }],
    },
    {
      featureType: 'landscape',
      elementType: 'geometry',
      stylers: [{ color: '#f5f5f2' }],
    },
    {
      featureType: 'road',
      elementType: 'geometry',
      stylers: [{ color: '#ffffff' }],
    },
    {
      featureType: 'poi.park',
      elementType: 'geometry',
      stylers: [{ color: '#c5dac6' }],
    },
    {
      featureType: 'administrative',
      elementType: 'geometry.stroke',
      stylers: [{ color: '#c9b2a6' }],
    },
  ];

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
                    name={selectedAlert.alertLevel === 'critical' ? 'warning' : 'information-circle'} 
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
                      {selectedAlert.verified && <Text> ✓</Text>}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="analytics" size={16} color="#666" />
                    <Text style={styles.detailText}>
                      Confidence: {Math.round(selectedAlert.confidence * 100)}%
                    </Text>
                  </View>
                </View>

                <TouchableOpacity 
                  style={styles.navigateButton}
                  onPress={() => {
                    setMapRegion({
                      latitude: selectedAlert.latitude,
                      longitude: selectedAlert.longitude,
                      latitudeDelta: 0.5,
                      longitudeDelta: 0.5,
                    });
                    setModalVisible(false);
                  }}
                >
                  <Ionicons name="navigate" size={20} color="#ffffff" />
                  <Text style={styles.navigateButtonText}>Navigate to Location</Text>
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
        <Text style={styles.headerTitle}>Live Ocean Map</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={loadAlerts}
        >
          <Ionicons name="refresh" size={24} color="#ffffff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={mapRegion}
          onRegionChangeComplete={setMapRegion}
          customMapStyle={customMapStyle}
          showsUserLocation={true}
          showsMyLocationButton={false}
          showsCompass={true}
          showsScale={true}
        >
          {/* Alert Markers */}
          {alerts.map((alert) => (
            <Marker
              key={alert.id}
              coordinate={{
                latitude: alert.latitude,
                longitude: alert.longitude,
              }}
              onPress={() => handleAlertPress(alert)}
            >
              <View style={[styles.markerContainer, { backgroundColor: getAlertColor(alert.alertLevel) }]}>
                <Ionicons 
                  name={alert.alertLevel === 'critical' ? 'warning' : 'information-circle'} 
                  size={20} 
                  color="#ffffff" 
                />
              </View>
            </Marker>
          ))}

          {/* Alert Circles for better visibility */}
          {alerts.map((alert) => (
            <Circle
              key={`circle-${alert.id}`}
              center={{
                latitude: alert.latitude,
                longitude: alert.longitude,
              }}
              radius={alert.alertLevel === 'critical' ? 50000 : 
                     alert.alertLevel === 'high' ? 30000 : 
                     alert.alertLevel === 'medium' ? 20000 : 10000}
              fillColor={`${getAlertColor(alert.alertLevel)}20`}
              strokeColor={getAlertColor(alert.alertLevel)}
              strokeWidth={2}
            />
          ))}
        </MapView>

        {/* Map Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={focusOnIndia}
          >
            <Ionicons name="globe" size={20} color="#2196F3" />
            <Text style={styles.controlButtonText}>India</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={focusOnUserLocation}
          >
            <Ionicons name="locate" size={20} color="#2196F3" />
            <Text style={styles.controlButtonText}>My Location</Text>
          </TouchableOpacity>
        </View>

        {/* Loading Indicator */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Loading alerts...</Text>
          </View>
        )}
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{alerts.length}</Text>
          <Text style={styles.statLabel}>Active Alerts</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{alerts.filter(a => a.alertLevel === 'critical').length}</Text>
          <Text style={styles.statLabel}>Critical</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{alerts.filter(a => a.verified).length}</Text>
          <Text style={styles.statLabel}>Verified</Text>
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
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapControls: {
    position: 'absolute',
    top: 20,
    right: 20,
    flexDirection: 'column',
  },
  controlButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  controlButtonText: {
    fontSize: 10,
    color: '#2196F3',
    fontWeight: '600',
    marginTop: 2,
  },
  markerContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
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
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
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
    marginLeft: 6,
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
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 10,
  },
  navigateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default GoogleMapScreen;
