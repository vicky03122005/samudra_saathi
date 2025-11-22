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

const WorldMapScreen = ({ navigation }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterLevel, setFilterLevel] = useState('all');
  const [trendingLocations, setTrendingLocations] = useState([]);
  const [mapView, setMapView] = useState('world'); // 'world' or 'india'
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = normal, 2 = zoomed in

  // World map regions with major coastal areas
  const worldRegions = [
    { name: 'North America', lat: 45, lng: -100, alerts: 0 },
    { name: 'South America', lat: -15, lng: -60, alerts: 0 },
    { name: 'Europe', lat: 54, lng: 15, alerts: 0 },
    { name: 'Africa', lat: 0, lng: 20, alerts: 0 },
    { name: 'Asia', lat: 30, lng: 100, alerts: 2 },
    { name: 'Australia', lat: -25, lng: 140, alerts: 0 },
    { name: 'India', lat: 20, lng: 77, alerts: 5, highlighted: true },
  ];

  useEffect(() => {
    initializeLocation();
    loadAlerts();
    loadTrendingLocations();

    // Set up real-time updates every 30 seconds
    const interval = setInterval(() => {
      loadAlerts();
    }, 30000);

    // Try to set up real-time subscription (optional)
    let subscription = null;
    try {
      subscription = SocialAnalyticsService.subscribeToAlerts(() => {
        loadAlerts();
      });
    } catch (error) {
      console.log('Real-time subscription not available:', error.message);
    }

    return () => {
      clearInterval(interval);
      if (subscription) {
        try {
          SocialAnalyticsService.unsubscribe?.(subscription);
        } catch (error) {
          console.log('Subscription cleanup failed:', error.message);
        }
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
        console.log('Failed to load alerts:', result.error);
        // Don't show alert to user, just log the error
      }
    } catch (error) {
      console.error('Error loading alerts:', error);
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

  const WorldMapView = () => (
    <View style={styles.worldMapContainer}>
      <LinearGradient
        colors={['#4A90E2', '#7BB3F0']}
        style={styles.worldMapBackground}
      >
        {/* Zoom Controls */}
        <View style={styles.zoomControls}>
          <TouchableOpacity 
            style={styles.zoomButton}
            onPress={() => setZoomLevel(Math.min(zoomLevel + 0.5, 3))}
          >
            <Ionicons name="add" size={20} color="#ffffff" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.zoomButton}
            onPress={() => setZoomLevel(Math.max(zoomLevel - 0.5, 0.5))}
          >
            <Ionicons name="remove" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
        {/* Ocean background with wave pattern */}
        <View style={styles.oceanPattern}>
          {[...Array(20)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.wave,
                {
                  left: `${(i * 5) % 100}%`,
                  top: `${(i * 3) % 100}%`,
                  animationDelay: `${i * 0.5}s`,
                }
              ]}
            />
          ))}
        </View>

        {/* World regions */}
        <View style={[styles.mapContent, { transform: [{ scale: zoomLevel }] }]}>
          {worldRegions.map((region, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.regionMarker,
                {
                  left: `${((region.lng + 180) / 360) * 100}%`,
                  top: `${((90 - region.lat) / 180) * 100}%`,
                  backgroundColor: region.highlighted ? '#FF6B6B' : region.alerts > 0 ? '#FF9800' : '#4CAF50',
                  transform: region.highlighted ? [{ scale: 1.3 }] : [{ scale: 1 }],
                }
              ]}
              onPress={() => {
                if (region.name === 'India') {
                  setMapView('india');
                }
              }}
            >
              <Text style={styles.regionAlertCount}>{region.alerts}</Text>
              {region.alerts > 0 && (
                <View style={styles.alertPulse} />
              )}
            </TouchableOpacity>
          ))}

          {/* Live hazard indicators */}
          {filteredAlerts.slice(0, 10).map((alert, index) => (
            <TouchableOpacity
              key={`hazard-${index}`}
              style={[
                styles.hazardIndicator,
                {
                  left: `${((alert.longitude + 180) / 360) * 100}%`,
                  top: `${((90 - alert.latitude) / 180) * 100}%`,
                  backgroundColor: getAlertColor(alert.alertLevel),
                }
              ]}
              onPress={() => handleAlertPress(alert)}
            >
              <Ionicons 
                name={getAlertIcon(alert.alertLevel)} 
                size={12} 
                color="#ffffff" 
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* User location if available */}
        {userLocation && (
          <View
            style={[
              styles.userLocationMarker,
              {
                left: `${((userLocation.longitude + 180) / 360) * 100}%`,
                top: `${((90 - userLocation.latitude) / 180) * 100}%`,
              }
            ]}
          >
            <Ionicons name="person" size={12} color="#ffffff" />
          </View>
        )}

        {/* Legend */}
        <View style={styles.mapLegend}>
          <Text style={styles.legendTitle}>Live Ocean Alerts</Text>
          <View style={styles.legendItems}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#4CAF50' }]} />
              <Text style={styles.legendText}>Safe</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FF9800' }]} />
              <Text style={styles.legendText}>Caution</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FF6B6B' }]} />
              <Text style={styles.legendText}>Alert</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  // India coastal regions with specific coordinates
  const indiaCoastalRegions = [
    // West Coast
    { name: 'Gujarat Coast', lat: 22.5, lng: 69.5, alerts: 2, type: 'coastal' },
    { name: 'Mumbai Coast', lat: 19.0760, lng: 72.8777, alerts: 3, type: 'major_port' },
    { name: 'Goa Coast', lat: 15.2993, lng: 74.1240, alerts: 1, type: 'coastal' },
    { name: 'Karnataka Coast', lat: 14.5, lng: 74.5, alerts: 1, type: 'coastal' },
    { name: 'Kerala Coast', lat: 10.5, lng: 76.0, alerts: 2, type: 'coastal' },
    
    // East Coast
    { name: 'Tamil Nadu Coast', lat: 11.0, lng: 79.5, alerts: 2, type: 'coastal' },
    { name: 'Chennai Coast', lat: 13.0827, lng: 80.2707, alerts: 2, type: 'major_port' },
    { name: 'Andhra Pradesh Coast', lat: 16.0, lng: 82.0, alerts: 1, type: 'coastal' },
    { name: 'Visakhapatnam', lat: 17.6868, lng: 83.2185, alerts: 4, type: 'major_port' },
    { name: 'Odisha Coast', lat: 20.0, lng: 86.0, alerts: 1, type: 'coastal' },
    { name: 'West Bengal Coast', lat: 22.0, lng: 88.5, alerts: 2, type: 'coastal' },
    
    // Islands
    { name: 'Lakshadweep', lat: 10.0, lng: 72.0, alerts: 0, type: 'island' },
    { name: 'Andaman Islands', lat: 12.0, lng: 93.0, alerts: 1, type: 'island' },
  ];

  const IndiaMapView = () => (
    <View style={styles.indiaMapContainer}>
      <LinearGradient
        colors={['#1565C0', '#42A5F5']}
        style={styles.indiaMapBackground}
      >
        {/* Zoom Controls for India Map */}
        <View style={styles.zoomControls}>
          <TouchableOpacity 
            style={styles.zoomButton}
            onPress={() => setZoomLevel(Math.min(zoomLevel + 0.5, 3))}
          >
            <Ionicons name="add" size={20} color="#ffffff" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.zoomButton}
            onPress={() => setZoomLevel(Math.max(zoomLevel - 0.5, 0.5))}
          >
            <Ionicons name="remove" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* India Map Content with Zoom */}
        <View style={[styles.mapContent, { transform: [{ scale: zoomLevel }] }]}>
          {/* India coastline regions */}
          {indiaCoastalRegions.map((region, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.coastalRegionMarker,
                {
                  left: `${((region.lng - 68) / (97 - 68)) * 100}%`,
                  top: `${((37 - region.lat) / (37 - 8)) * 100}%`,
                  backgroundColor: region.alerts > 2 ? '#FF6B6B' : region.alerts > 0 ? '#FF9800' : '#4CAF50',
                  transform: region.type === 'major_port' ? [{ scale: 1.2 }] : [{ scale: 1 }],
                }
              ]}
              onPress={() => {
                // Show region details
                Alert.alert(
                  region.name,
                  `Active Alerts: ${region.alerts}\nType: ${region.type.replace('_', ' ')}\nCoordinates: ${region.lat.toFixed(2)}, ${region.lng.toFixed(2)}`
                );
              }}
            >
              <Text style={styles.regionAlertCount}>{region.alerts}</Text>
              {region.alerts > 0 && (
                <View style={[styles.alertPulse, { backgroundColor: 'rgba(255, 107, 107, 0.4)' }]} />
              )}
            </TouchableOpacity>
          ))}

          {/* Live hazard alerts on India map */}
          {filteredAlerts.map((alert, index) => (
            <TouchableOpacity
              key={alert.id}
              style={[
                styles.alertMarker,
                {
                  left: `${((alert.longitude - 68) / (97 - 68)) * 100}%`,
                  top: `${((37 - alert.latitude) / (37 - 8)) * 100}%`,
                  backgroundColor: getAlertColor(alert.alertLevel),
                }
              ]}
              onPress={() => handleAlertPress(alert)}
            >
              <Ionicons 
                name={getAlertIcon(alert.alertLevel)} 
                size={16} 
                color="#ffffff" 
              />
              <View style={styles.alertRipple} />
            </TouchableOpacity>
          ))}
        </View>

        {/* User location in India */}
        {userLocation && userLocation.longitude >= 68 && userLocation.longitude <= 97 && 
         userLocation.latitude >= 8 && userLocation.latitude <= 37 && (
          <View
            style={[
              styles.userLocationMarker,
              {
                left: `${((userLocation.longitude - 68) / (97 - 68)) * 100}%`,
                top: `${((37 - userLocation.latitude) / (37 - 8)) * 100}%`,
              }
            ]}
          >
            <Ionicons name="person" size={14} color="#ffffff" />
          </View>
        )}

        {/* India map overlay */}
        <View style={styles.indiaMapOverlay}>
          <View style={styles.mapTitleContainer}>
            <Text style={styles.mapTitle}>India Ocean Hazards</Text>
            <Text style={styles.mapSubtitle}>Live Coastal Monitoring</Text>
          </View>
          <TouchableOpacity
            style={styles.backToWorldButton}
            onPress={() => setMapView('world')}
          >
            <Ionicons name="globe" size={16} color="#ffffff" />
            <Text style={styles.backToWorldText}>World View</Text>
          </TouchableOpacity>
        </View>

        {/* India Map Legend */}
        <View style={styles.indiaMapLegend}>
          <Text style={styles.legendTitle}>Hazard Levels</Text>
          <View style={styles.legendItems}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#4CAF50' }]} />
              <Text style={styles.legendText}>Safe (0-1)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FF9800' }]} />
              <Text style={styles.legendText}>Moderate (2)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FF6B6B' }]} />
              <Text style={styles.legendText}>High (3+)</Text>
            </View>
          </View>
          <Text style={styles.legendNote}>Major ports shown larger</Text>
        </View>
      </LinearGradient>
    </View>
  );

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
        <Text style={styles.headerTitle}>Live Ocean Map</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={loadAlerts}
        >
          <Ionicons name="refresh" size={24} color="#ffffff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Map View */}
      <View style={styles.mapContainer}>
        {mapView === 'world' ? <WorldMapView /> : <IndiaMapView />}
      </View>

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
          <Text style={styles.statNumber}>{alerts.filter(a => a.alertLevel === 'critical').length}</Text>
          <Text style={styles.statLabel}>Critical</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{alerts.filter(a => a.verified).length}</Text>
          <Text style={styles.statLabel}>Verified</Text>
        </View>
      </View>

      {/* Alerts List */}
      <View style={styles.alertsContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Loading live alerts...</Text>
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
                <Ionicons name="checkmark-circle-outline" size={48} color="#4CAF50" />
                <Text style={styles.emptyText}>All Clear!</Text>
                <Text style={styles.emptySubtext}>No active alerts in your selected area</Text>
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
  mapContainer: {
    height: height * 0.4,
    backgroundColor: '#4A90E2',
  },
  worldMapContainer: {
    flex: 1,
  },
  worldMapBackground: {
    flex: 1,
    position: 'relative',
  },
  zoomControls: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 10,
    flexDirection: 'column',
  },
  zoomButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  mapContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  oceanPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  wave: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  regionMarker: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  regionAlertCount: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  alertPulse: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 107, 107, 0.3)',
    top: -5,
    left: -5,
  },
  hazardIndicator: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  userLocationMarker: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  mapLegend: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    padding: 10,
  },
  legendTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  legendItems: {
    flexDirection: 'row',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  legendColor: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 4,
  },
  legendText: {
    fontSize: 10,
  },
  indiaMapContainer: {
    flex: 1,
  },
  indiaMapBackground: {
    flex: 1,
    position: 'relative',
  },
  coastalRegionMarker: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 6,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  alertRipple: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    top: -8,
    left: -8,
  },
  alertMarker: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  indiaMapOverlay: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  mapTitleContainer: {
    flex: 1,
  },
  mapSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  indiaMapLegend: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 12,
    minWidth: 150,
  },
  legendNote: {
    fontSize: 10,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 5,
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  backToWorldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  backToWorldText: {
    color: '#ffffff',
    fontSize: 12,
    marginLeft: 4,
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
    color: '#4CAF50',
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

export default WorldMapScreen;
