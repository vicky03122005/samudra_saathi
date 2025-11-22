import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { theme, getSeverityColor } from '../styles/theme';

const { width, height } = Dimensions.get('window');

const GoogleMapsScreen = ({ navigation }) => {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hazards, setHazards] = useState([]);
  const [selectedHazard, setSelectedHazard] = useState(null);
  const [mapType, setMapType] = useState('standard');
  const mapRef = useRef(null);

  useEffect(() => {
    requestLocationPermission();
    loadMockHazards();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'Please enable location access to view hazards near you.',
          [{ text: 'OK' }]
        );
        setLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
      setLoading(false);
    } catch (error) {
      console.error('Error getting location:', error);
      // Default to Mumbai coordinates
      setLocation({
        latitude: 19.0760,
        longitude: 72.8777,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
      setLoading(false);
    }
  };

  const loadMockHazards = () => {
    const mockHazards = [
      {
        id: '1',
        title: 'Oil Spill Alert',
        description: 'Large oil spill detected near shipping lane',
        latitude: 19.0760,
        longitude: 72.8777,
        severity: 'critical',
        type: 'oil_spill',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        verified: true,
        confirmations: 12
      },
      {
        id: '2',
        title: 'High Wave Warning',
        description: 'Dangerous wave conditions reported',
        latitude: 19.0860,
        longitude: 72.8677,
        severity: 'high',
        type: 'waves',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        verified: true,
        confirmations: 8
      },
      {
        id: '3',
        title: 'Plastic Debris',
        description: 'Large accumulation of plastic waste',
        latitude: 19.0660,
        longitude: 72.8877,
        severity: 'medium',
        type: 'pollution',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        verified: false,
        confirmations: 3
      },
      {
        id: '4',
        title: 'Marine Life Stranding',
        description: 'Dolphins spotted in distress',
        latitude: 19.0960,
        longitude: 72.8577,
        severity: 'high',
        type: 'marine_life',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        verified: true,
        confirmations: 15
      }
    ];
    setHazards(mockHazards);
  };

  const getMarkerColor = (severity) => {
    switch (severity) {
      case 'critical': return '#D32F2F';
      case 'high': return '#F44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#2196F3';
    }
  };

  const getHazardIcon = (type) => {
    switch (type) {
      case 'oil_spill': return 'water';
      case 'waves': return 'wave';
      case 'pollution': return 'trash';
      case 'marine_life': return 'fish';
      default: return 'warning';
    }
  };

  const centerOnUser = async () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion(location, 1000);
    }
  };

  const toggleMapType = () => {
    const types = ['standard', 'satellite', 'hybrid'];
    const currentIndex = types.indexOf(mapType);
    const nextIndex = (currentIndex + 1) % types.length;
    setMapType(types[nextIndex]);
  };

  const HazardMarker = ({ hazard }) => (
    <Marker
      coordinate={{
        latitude: hazard.latitude,
        longitude: hazard.longitude,
      }}
      onPress={() => setSelectedHazard(hazard)}
    >
      <View style={[
        styles.markerContainer,
        { backgroundColor: getMarkerColor(hazard.severity) }
      ]}>
        <Ionicons 
          name={getHazardIcon(hazard.type)} 
          size={16} 
          color="#fff" 
        />
        {hazard.verified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark" size={8} color="#fff" />
          </View>
        )}
      </View>
    </Marker>
  );

  const HazardDetails = ({ hazard }) => (
    <View style={styles.hazardDetails}>
      <View style={styles.hazardHeader}>
        <View>
          <Text style={styles.hazardTitle}>{hazard.title}</Text>
          <Text style={styles.hazardTime}>
            {hazard.timestamp.toLocaleTimeString()}
          </Text>
        </View>
        <View style={[
          styles.severityBadge,
          { backgroundColor: getSeverityColor(hazard.severity) }
        ]}>
          <Text style={styles.severityText}>
            {hazard.severity.toUpperCase()}
          </Text>
        </View>
      </View>
      
      <Text style={styles.hazardDescription}>
        {hazard.description}
      </Text>
      
      <View style={styles.hazardStats}>
        <View style={styles.statItem}>
          <Ionicons name="people" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.statText}>
            {hazard.confirmations} confirmations
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons 
            name={hazard.verified ? "checkmark-circle" : "time"} 
            size={16} 
            color={hazard.verified ? theme.colors.success : theme.colors.warning} 
          />
          <Text style={styles.statText}>
            {hazard.verified ? 'Verified' : 'Pending'}
          </Text>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.closeButton}
        onPress={() => setSelectedHazard(null)}
      >
        <Ionicons name="close" size={20} color={theme.colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading map...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={theme.gradients.primary} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ocean Hazard Map</Text>
          <TouchableOpacity onPress={toggleMapType}>
            <Ionicons name="layers" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Map */}
      <View style={styles.mapContainer}>
        {location ? (
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={location}
            mapType={mapType}
            showsUserLocation={true}
            showsMyLocationButton={false}
            showsCompass={true}
            showsScale={true}
          >
            {hazards.map(hazard => (
              <HazardMarker key={hazard.id} hazard={hazard} />
            ))}
            
            {hazards.map(hazard => (
              <Circle
                key={`circle-${hazard.id}`}
                center={{
                  latitude: hazard.latitude,
                  longitude: hazard.longitude,
                }}
                radius={hazard.severity === 'critical' ? 2000 : 1000}
                fillColor={`${getMarkerColor(hazard.severity)}20`}
                strokeColor={getMarkerColor(hazard.severity)}
                strokeWidth={2}
              />
            ))}
          </MapView>
        ) : (
          <View style={styles.noLocationContainer}>
            <Ionicons name="location-outline" size={48} color={theme.colors.textLight} />
            <Text style={styles.noLocationText}>Unable to load map</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={requestLocationPermission}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={centerOnUser}>
          <Ionicons name="locate" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={() => navigation.navigate('MediaUpload')}
        >
          <Ionicons name="camera" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Severity Levels</Text>
        <View style={styles.legendItems}>
          {['critical', 'high', 'medium', 'low'].map(severity => (
            <View key={severity} style={styles.legendItem}>
              <View style={[
                styles.legendColor,
                { backgroundColor: getSeverityColor(severity) }
              ]} />
              <Text style={styles.legendText}>
                {severity.charAt(0).toUpperCase() + severity.slice(1)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Hazard Details Modal */}
      {selectedHazard && <HazardDetails hazard={selectedHazard} />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingVertical: theme.spacing.md,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
  },
  headerTitle: {
    ...theme.typography.h5,
    color: theme.colors.textInverse,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...theme.typography.body1,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  noLocationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  noLocationText: {
    ...theme.typography.h6,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.lg,
  },
  retryButtonText: {
    ...theme.typography.button,
    color: theme.colors.textInverse,
  },
  markerContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    position: 'relative',
  },
  verifiedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controls: {
    position: 'absolute',
    right: theme.spacing.md,
    top: height * 0.3,
    flexDirection: 'column',
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    ...theme.shadows.md,
  },
  legend: {
    position: 'absolute',
    bottom: theme.spacing.md,
    left: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    ...theme.shadows.md,
  },
  legendTitle: {
    ...theme.typography.caption,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: theme.spacing.xs,
  },
  legendText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  hazardDetails: {
    position: 'absolute',
    bottom: theme.spacing.md,
    left: theme.spacing.md,
    right: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadows.lg,
  },
  hazardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  hazardTitle: {
    ...theme.typography.h6,
    color: theme.colors.text,
  },
  hazardTime: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  severityBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  severityText: {
    ...theme.typography.caption,
    color: theme.colors.textInverse,
    fontWeight: '600',
  },
  hazardDescription: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  hazardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  closeButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    padding: theme.spacing.xs,
  },
});

export default GoogleMapsScreen;
