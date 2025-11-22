/**
 * Geofence Map Screen
 * Displays notification areas on an interactive map
 * Shows current location and area boundaries
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import geofenceService from '../services/geofenceService';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.5;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

export default function GeofenceMapScreen({ navigation }) {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [areas, setAreas] = useState([]);
  const [selectedArea, setSelectedArea] = useState(null);
  const [isInsideAny, setIsInsideAny] = useState(false);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef(null);

  useEffect(() => {
    loadMapData();
    
    // Listen to geofence events
    const unsubscribe = geofenceService.addListener((event, data) => {
      if (event === 'enteredArea' || event === 'exitedArea') {
        loadMapData();
      }
    });

    return () => unsubscribe();
  }, []);

  const loadMapData = async () => {
    try {
      setLoading(true);

      // Get current location
      const location = await geofenceService.updateCurrentLocation();
      if (location) {
        setCurrentLocation({
          latitude: location.latitude,
          longitude: location.longitude
        });
      }

      // Get configured areas
      const configuredAreas = geofenceService.getConfiguredAreas();
      setAreas(configuredAreas);

      // Check if inside any area
      const status = await geofenceService.getStatus();
      setIsInsideAny(status.isInsideArea);

      // Fit map to show all areas
      if (configuredAreas.length > 0 && mapRef.current) {
        fitMapToAreas(configuredAreas, location);
      } else if (location && mapRef.current) {
        // Center on current location if no areas
        mapRef.current.animateToRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: LATITUDE_DELTA,
          longitudeDelta: LONGITUDE_DELTA
        });
      }

    } catch (error) {
      console.error('Error loading map data:', error);
      Alert.alert('Error', 'Failed to load map data');
    } finally {
      setLoading(false);
    }
  };

  const fitMapToAreas = (configuredAreas, currentLoc) => {
    try {
      const activeAreas = configuredAreas.filter(a => a.isActive);
      if (activeAreas.length === 0) return;

      // Calculate bounds
      const coordinates = activeAreas.map(area => ({
        latitude: area.latitude,
        longitude: area.longitude
      }));

      // Add current location
      if (currentLoc) {
        coordinates.push({
          latitude: currentLoc.latitude,
          longitude: currentLoc.longitude
        });
      }

      // Fit to coordinates
      setTimeout(() => {
        mapRef.current?.fitToCoordinates(coordinates, {
          edgePadding: {
            top: 100,
            right: 50,
            bottom: 100,
            left: 50
          },
          animated: true
        });
      }, 500);
    } catch (error) {
      console.error('Error fitting map:', error);
    }
  };

  const handleAreaPress = (area) => {
    setSelectedArea(area);

    // Zoom to area
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: area.latitude,
        longitude: area.longitude,
        latitudeDelta: (area.radius / 111000) * 2.5, // Convert meters to degrees
        longitudeDelta: (area.radius / 111000) * 2.5 * ASPECT_RATIO
      });
    }
  };

  const handleMapPress = () => {
    setSelectedArea(null);
  };

  const centerOnCurrentLocation = async () => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: LATITUDE_DELTA / 2,
        longitudeDelta: LONGITUDE_DELTA / 2
      });
    } else {
      Alert.alert('No Location', 'Current location not available');
    }
  };

  const getAreaDistance = (area) => {
    if (!currentLocation) return null;
    
    const distance = geofenceService.calculateDistance(
      currentLocation.latitude,
      currentLocation.longitude,
      area.latitude,
      area.longitude
    );
    
    return distance;
  };

  const isInsideArea = (area) => {
    const distance = getAreaDistance(area);
    if (distance === null) return false;
    return distance <= area.radius / 1000;
  };

  const getAreaColor = (area) => {
    if (!area.isActive) return '#999999'; // Gray for inactive
    if (isInsideArea(area)) return '#4CAF50'; // Green for inside
    return '#2196F3'; // Blue for outside
  };

  const getAreaFillColor = (area) => {
    const color = getAreaColor(area);
    // Convert to rgba with transparency
    if (color === '#999999') return 'rgba(153, 153, 153, 0.2)';
    if (color === '#4CAF50') return 'rgba(76, 175, 80, 0.2)';
    return 'rgba(33, 150, 243, 0.2)';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        showsUserLocation={true}
        showsMyLocationButton={false}
        initialRegion={
          currentLocation
            ? {
                latitude: currentLocation.latitude,
                longitude: currentLocation.longitude,
                latitudeDelta: LATITUDE_DELTA,
                longitudeDelta: LONGITUDE_DELTA
              }
            : {
                latitude: 19.0760,
                longitude: 72.8777,
                latitudeDelta: LATITUDE_DELTA,
                longitudeDelta: LONGITUDE_DELTA
              }
        }
        onPress={handleMapPress}
      >
        {/* Current Location Marker */}
        {currentLocation && (
          <Marker
            coordinate={currentLocation}
            title="You are here"
            description={isInsideAny ? 'Inside notification area' : 'Outside notification areas'}
            pinColor={isInsideAny ? '#4CAF50' : '#F44336'}
          >
            <View style={[styles.currentMarker, isInsideAny && styles.currentMarkerInside]}>
              <Text style={styles.markerText}>📍</Text>
            </View>
          </Marker>
        )}

        {/* Area Circles */}
        {areas.map((area) => (
          <React.Fragment key={area.id}>
            {/* Circle boundary */}
            <Circle
              center={{
                latitude: area.latitude,
                longitude: area.longitude
              }}
              radius={area.radius}
              strokeColor={getAreaColor(area)}
              strokeWidth={2}
              fillColor={getAreaFillColor(area)}
            />

            {/* Area center marker */}
            <Marker
              coordinate={{
                latitude: area.latitude,
                longitude: area.longitude
              }}
              title={area.name}
              description={`Radius: ${(area.radius / 1000).toFixed(1)} km${area.isActive ? '' : ' (Inactive)'}`}
              onPress={() => handleAreaPress(area)}
            >
              <View style={[
                styles.areaMarker,
                { backgroundColor: getAreaColor(area) }
              ]}>
                <Text style={styles.areaMarkerText}>
                  {isInsideArea(area) ? '📍' : '📌'}
                </Text>
              </View>
            </Marker>
          </React.Fragment>
        ))}
      </MapView>

      {/* Status Banner */}
      <View style={[
        styles.statusBanner,
        { backgroundColor: isInsideAny ? '#4CAF50' : '#F44336' }
      ]}>
        <Text style={styles.statusText}>
          {isInsideAny 
            ? '🟢 Inside Notification Area - Alerts Active'
            : '🔴 Outside Areas - Alerts Paused'}
        </Text>
      </View>

      {/* Control Buttons */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={centerOnCurrentLocation}
        >
          <Text style={styles.controlButtonText}>📍 My Location</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={loadMapData}
        >
          <Text style={styles.controlButtonText}>🔄 Refresh</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => navigation.navigate('Areas')}
        >
          <Text style={styles.controlButtonText}>⚙️ Configure</Text>
        </TouchableOpacity>
      </View>

      {/* Selected Area Info Card */}
      {selectedArea && (
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Text style={styles.infoTitle}>{selectedArea.name}</Text>
            <TouchableOpacity onPress={() => setSelectedArea(null)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status:</Text>
            <Text style={[
              styles.infoValue,
              { color: isInsideArea(selectedArea) ? '#4CAF50' : '#666' }
            ]}>
              {isInsideArea(selectedArea) ? '✅ Inside' : '📏 Outside'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Radius:</Text>
            <Text style={styles.infoValue}>
              {(selectedArea.radius / 1000).toFixed(1)} km
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Distance:</Text>
            <Text style={styles.infoValue}>
              {getAreaDistance(selectedArea)?.toFixed(2)} km away
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Active:</Text>
            <Text style={[
              styles.infoValue,
              { color: selectedArea.isActive ? '#4CAF50' : '#999' }
            ]}>
              {selectedArea.isActive ? 'Yes' : 'No'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Coordinates:</Text>
            <Text style={styles.infoValue}>
              {selectedArea.latitude.toFixed(4)}, {selectedArea.longitude.toFixed(4)}
            </Text>
          </View>
        </View>
      )}

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Legend:</Text>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
          <Text style={styles.legendText}>Inside Area</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#2196F3' }]} />
          <Text style={styles.legendText}>Outside Area</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#999999' }]} />
          <Text style={styles.legendText}>Inactive</Text>
        </View>
      </View>

      {/* No Areas Message */}
      {areas.length === 0 && (
        <View style={styles.noAreasCard}>
          <Text style={styles.noAreasText}>📍 No notification areas configured</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('Areas')}
          >
            <Text style={styles.addButtonText}>+ Add Area</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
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
  statusBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 12,
    alignItems: 'center',
  },
  statusText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  controls: {
    position: 'absolute',
    top: 60,
    right: 16,
    gap: 8,
  },
  controlButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  controlButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  currentMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  currentMarkerInside: {
    backgroundColor: '#4CAF50',
  },
  markerText: {
    fontSize: 20,
  },
  areaMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  areaMarkerText: {
    fontSize: 18,
  },
  infoCard: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    fontSize: 24,
    color: '#666',
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  legend: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 8,
    padding: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  noAreasCard: {
    position: 'absolute',
    top: '40%',
    left: '10%',
    right: '10%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  noAreasText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
