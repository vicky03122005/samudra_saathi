import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';

const { width, height } = Dimensions.get('window');

const RealTimeHazardMapScreen = ({ navigation }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [hazardReports, setHazardReports] = useState([]);
  const [selectedHazard, setSelectedHazard] = useState(null);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [proximityRadius, setProximityRadius] = useState(5); // km
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);

  useEffect(() => {
    initializeMap();
    loadHazardReports();
    
    if (realTimeUpdates) {
      const interval = setInterval(loadHazardReports, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [realTimeUpdates]);

  const initializeMap = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required for proximity alerts.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const loadHazardReports = async () => {
    // Simulate loading verified hazard reports
    const mockReports = [
      {
        id: '1',
        type: 'oil_spill',
        title: 'Oil Spill Detected',
        description: 'Large oil spill observed near shipping lane',
        latitude: 19.0760,
        longitude: 72.8777,
        severity: 'critical',
        status: 'verified',
        reportedBy: 'Coast Guard',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        confirmations: 15,
        images: 2,
        aiConfidence: 0.95,
      },
      {
        id: '2',
        type: 'high_waves',
        title: 'Dangerous Wave Conditions',
        description: 'Waves reaching 4-5 meters height',
        latitude: 13.0827,
        longitude: 80.2707,
        severity: 'high',
        status: 'verified',
        reportedBy: 'Fishermen Association',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        confirmations: 8,
        images: 1,
        aiConfidence: 0.87,
      },
      {
        id: '3',
        type: 'marine_debris',
        title: 'Plastic Pollution Cluster',
        description: 'Large accumulation of plastic waste detected by satellite',
        latitude: 15.2993,
        longitude: 74.1240,
        severity: 'medium',
        status: 'ai_detected',
        reportedBy: 'AI Monitoring System',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        confirmations: 3,
        images: 5,
        aiConfidence: 0.92,
      },
      {
        id: '4',
        type: 'unusual_activity',
        title: 'Whale Stranding Alert',
        description: 'Multiple whale sightings in shallow waters',
        latitude: 11.9416,
        longitude: 79.8083,
        severity: 'high',
        status: 'pending_verification',
        reportedBy: 'Marine Biologist',
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        confirmations: 2,
        images: 3,
        aiConfidence: 0.78,
      },
    ];

    setHazardReports(mockReports);
    checkProximityAlerts(mockReports);
  };

  const checkProximityAlerts = (reports) => {
    if (!userLocation) return;

    reports.forEach(report => {
      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        report.latitude,
        report.longitude
      );

      if (distance <= proximityRadius && report.severity === 'critical') {
        showProximityAlert(report, distance);
      }
    });
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const showProximityAlert = (report, distance) => {
    Alert.alert(
      '🚨 Proximity Alert',
      `Critical hazard "${report.title}" detected ${distance.toFixed(1)}km from your location. Please exercise caution.`,
      [
        { text: 'View Details', onPress: () => setSelectedHazard(report) },
        { text: 'Dismiss', style: 'cancel' }
      ]
    );
  };

  const confirmHazard = async (hazardId) => {
    Alert.alert(
      'Confirm Hazard',
      'Are you witnessing this hazard? Your confirmation helps verify the report.',
      [
        {
          text: 'Yes, I confirm',
          onPress: () => {
            setHazardReports(prev => prev.map(report => 
              report.id === hazardId 
                ? { ...report, confirmations: report.confirmations + 1 }
                : report
            ));
            Alert.alert('Thank you!', 'Your confirmation has been recorded.');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const getHazardIcon = (type) => {
    const icons = {
      oil_spill: 'warning',
      high_waves: 'water',
      marine_debris: 'trash',
      unusual_activity: 'fish',
      cyclone: 'thunderstorm',
      strong_currents: 'arrow-forward-circle',
    };
    return icons[type] || 'alert-circle';
  };

  const getHazardColor = (severity) => {
    const colors = {
      critical: '#FF5722',
      high: '#FF9800',
      medium: '#2196F3',
      low: '#4CAF50',
    };
    return colors[severity] || '#9E9E9E';
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      verified: '#4CAF50',
      ai_detected: '#2196F3',
      pending_verification: '#FF9800',
      rejected: '#F44336',
    };
    return colors[status] || '#9E9E9E';
  };

  const filteredReports = hazardReports.filter(report => 
    filterSeverity === 'all' || report.severity === filterSeverity
  );

  const HazardMarker = ({ report }) => (
    <TouchableOpacity
      style={[styles.hazardMarker, { backgroundColor: getHazardColor(report.severity) }]}
      onPress={() => setSelectedHazard(report)}
    >
      <Ionicons name={getHazardIcon(report.type)} size={20} color="#fff" />
      {report.confirmations > 0 && (
        <View style={styles.confirmationBadge}>
          <Text style={styles.confirmationText}>{report.confirmations}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const HazardDetailModal = () => (
    <Modal
      visible={selectedHazard !== null}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Hazard Details</Text>
          <TouchableOpacity onPress={() => setSelectedHazard(null)}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        {selectedHazard && (
          <ScrollView style={styles.modalContent}>
            <View style={styles.hazardHeader}>
              <View style={[styles.hazardTypeIcon, { backgroundColor: getHazardColor(selectedHazard.severity) + '20' }]}>
                <Ionicons 
                  name={getHazardIcon(selectedHazard.type)} 
                  size={32} 
                  color={getHazardColor(selectedHazard.severity)} 
                />
              </View>
              <View style={styles.hazardInfo}>
                <Text style={styles.hazardTitle}>{selectedHazard.title}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusBadgeColor(selectedHazard.status) }]}>
                  <Text style={styles.statusText}>{selectedHazard.status.replace('_', ' ').toUpperCase()}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.hazardDescription}>{selectedHazard.description}</Text>

            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Severity</Text>
                <Text style={[styles.detailValue, { color: getHazardColor(selectedHazard.severity) }]}>
                  {selectedHazard.severity.toUpperCase()}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Reported By</Text>
                <Text style={styles.detailValue}>{selectedHazard.reportedBy}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Time</Text>
                <Text style={styles.detailValue}>
                  {new Date(selectedHazard.timestamp).toLocaleString()}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Confirmations</Text>
                <Text style={styles.detailValue}>{selectedHazard.confirmations}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>AI Confidence</Text>
                <Text style={styles.detailValue}>{Math.round(selectedHazard.aiConfidence * 100)}%</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Images</Text>
                <Text style={styles.detailValue}>{selectedHazard.images}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => confirmHazard(selectedHazard.id)}
            >
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.confirmButtonText}>Confirm This Hazard</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Real-Time Hazard Map</Text>
          <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
            <Ionicons name="options" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        
        {showFilters && (
          <View style={styles.filtersContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {['all', 'critical', 'high', 'medium', 'low'].map(severity => (
                <TouchableOpacity
                  key={severity}
                  style={[
                    styles.filterButton,
                    filterSeverity === severity && styles.activeFilterButton
                  ]}
                  onPress={() => setFilterSeverity(severity)}
                >
                  <Text style={[
                    styles.filterText,
                    filterSeverity === severity && styles.activeFilterText
                  ]}>
                    {severity.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </LinearGradient>

      {/* Map Placeholder - In real implementation, use react-native-maps */}
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapPlaceholderText}>🗺️ Interactive Map View</Text>
          <Text style={styles.mapSubtext}>Showing {filteredReports.length} hazard reports</Text>
          
          {/* Simulated map markers */}
          <View style={styles.markersContainer}>
            {filteredReports.map(report => (
              <HazardMarker key={report.id} report={report} />
            ))}
          </View>
        </View>
      </View>

      {/* Real-time Updates Toggle */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={[styles.toggleButton, realTimeUpdates && styles.activeToggle]}
          onPress={() => setRealTimeUpdates(!realTimeUpdates)}
        >
          <Ionicons 
            name={realTimeUpdates ? "radio-button-on" : "radio-button-off"} 
            size={20} 
            color={realTimeUpdates ? "#4CAF50" : "#666"} 
          />
          <Text style={[styles.toggleText, realTimeUpdates && styles.activeToggleText]}>
            Real-time Updates
          </Text>
        </TouchableOpacity>
      </View>

      {/* Legend */}
      <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Hazard Severity</Text>
        <View style={styles.legendItems}>
          {[
            { severity: 'critical', label: 'Critical' },
            { severity: 'high', label: 'High' },
            { severity: 'medium', label: 'Medium' },
            { severity: 'low', label: 'Low' },
          ].map(item => (
            <View key={item.severity} style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: getHazardColor(item.severity) }]} />
              <Text style={styles.legendLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <HazardDetailModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 10,
    paddingBottom: 15,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  filtersContainer: {
    paddingHorizontal: 20,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  activeFilterButton: {
    backgroundColor: '#fff',
  },
  filterText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#2196F3',
  },
  mapContainer: {
    flex: 1,
    margin: 15,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mapPlaceholderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  mapSubtext: {
    fontSize: 14,
    color: '#666',
  },
  markersContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 40,
  },
  hazardMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    position: 'relative',
  },
  confirmationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmationText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  controlsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  activeToggle: {
    backgroundColor: '#E8F5E8',
  },
  toggleText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeToggleText: {
    color: '#4CAF50',
  },
  legendContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 15,
    padding: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  legendItems: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendLabel: {
    fontSize: 12,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  hazardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  hazardTypeIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  hazardInfo: {
    flex: 1,
  },
  hazardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  hazardDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 30,
  },
  detailItem: {
    width: '50%',
    marginBottom: 15,
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default RealTimeHazardMapScreen;
