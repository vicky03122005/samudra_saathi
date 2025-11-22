/**
 * Geofence Configuration Screen
 * Allows users to set up notification areas
 * Offline notifications only work when user is in configured areas
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator,
  Modal
} from 'react-native';
import * as Location from 'expo-location';
import geofenceService from '../services/geofenceService';

export default function GeofenceConfigScreen() {
  const [areas, setAreas] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [newArea, setNewArea] = useState({
    name: '',
    latitude: '',
    longitude: '',
    radius: '10000' // 10 km default
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load configured areas
      const configuredAreas = geofenceService.getConfiguredAreas();
      setAreas(configuredAreas);

      // Get current location
      const location = await geofenceService.updateCurrentLocation();
      setCurrentLocation(location);

      // Get status
      const geoStatus = await geofenceService.getStatus();
      setStatus(geoStatus);

    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddArea = async () => {
    try {
      // Validate inputs
      if (!newArea.name.trim()) {
        Alert.alert('Error', 'Please enter an area name');
        return;
      }

      const lat = parseFloat(newArea.latitude);
      const lon = parseFloat(newArea.longitude);
      const radius = parseFloat(newArea.radius);

      if (isNaN(lat) || lat < -90 || lat > 90) {
        Alert.alert('Error', 'Invalid latitude (must be between -90 and 90)');
        return;
      }

      if (isNaN(lon) || lon < -180 || lon > 180) {
        Alert.alert('Error', 'Invalid longitude (must be between -180 and 180)');
        return;
      }

      if (isNaN(radius) || radius < 100) {
        Alert.alert('Error', 'Invalid radius (minimum 100 meters)');
        return;
      }

      // Add area
      const addedArea = await geofenceService.addArea({
        name: newArea.name,
        latitude: lat,
        longitude: lon,
        radius: radius
      });

      Alert.alert('✅ Success', `Area "${addedArea.name}" added successfully`);

      // Reset form and close modal
      setNewArea({ name: '', latitude: '', longitude: '', radius: '10000' });
      setShowAddModal(false);

      // Reload data
      await loadData();

    } catch (error) {
      Alert.alert('Error', 'Failed to add area: ' + error.message);
    }
  };

  const handleUseCurrentLocation = async () => {
    try {
      const location = await geofenceService.updateCurrentLocation();
      
      if (location) {
        setNewArea(prev => ({
          ...prev,
          latitude: location.latitude.toFixed(6),
          longitude: location.longitude.toFixed(6)
        }));

        // Get address
        const address = await Location.reverseGeocodeAsync({
          latitude: location.latitude,
          longitude: location.longitude
        });

        if (address && address[0]) {
          const locationName = 
            address[0].city || 
            address[0].district || 
            address[0].region || 
            'Current Location';
          
          setNewArea(prev => ({
            ...prev,
            name: locationName
          }));
        }

        Alert.alert('✅ Location Set', 'Current location coordinates have been filled');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to get current location');
    }
  };

  const handleToggleArea = async (areaId, currentState) => {
    try {
      await geofenceService.updateArea(areaId, { isActive: !currentState });
      await loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to update area');
    }
  };

  const handleDeleteArea = (areaId, areaName) => {
    Alert.alert(
      'Delete Area',
      `Are you sure you want to delete "${areaName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await geofenceService.removeArea(areaId);
            await loadData();
            Alert.alert('✅ Deleted', 'Area removed successfully');
          }
        }
      ]
    );
  };

  const handleRefresh = async () => {
    await geofenceService.forceLocationCheck();
    await loadData();
  };

  const getDistanceToArea = (area) => {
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
    const distance = getDistanceToArea(area);
    if (distance === null) return false;
    return distance <= area.radius / 1000;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🗺️ Notification Areas</Text>
          <Text style={styles.subtitle}>
            Offline notifications only work when you're in these areas
          </Text>
        </View>

        {/* Status Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Current Status</Text>
          
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Location:</Text>
            <Text style={styles.statusValue}>
              {currentLocation 
                ? `📍 ${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`
                : '❌ Unknown'}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Inside Area:</Text>
            <Text style={[
              styles.statusValue,
              { color: status?.isInsideArea ? '#4CAF50' : '#F44336' }
            ]}>
              {status?.isInsideArea ? '✅ Yes - Notifications Active' : '❌ No - Notifications Inactive'}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Monitoring:</Text>
            <Text style={[
              styles.statusValue,
              { color: status?.isMonitoring ? '#4CAF50' : '#666' }
            ]}>
              {status?.isMonitoring ? '✅ Active' : '⏸️ Inactive'}
            </Text>
          </View>

          <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
            <Text style={styles.refreshButtonText}>♻️ Refresh Status</Text>
          </TouchableOpacity>
        </View>

        {/* Areas List */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Configured Areas ({areas.length})</Text>
          </View>

          {areas.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No areas configured</Text>
              <Text style={styles.emptySubtext}>
                Add an area to enable location-based notifications
              </Text>
            </View>
          ) : (
            areas.map((area) => {
              const distance = getDistanceToArea(area);
              const inside = isInsideArea(area);

              return (
                <View key={area.id} style={[
                  styles.areaItem,
                  inside && styles.areaItemActive
                ]}>
                  <View style={styles.areaHeader}>
                    <View style={styles.areaInfo}>
                      <Text style={styles.areaName}>
                        {inside ? '📍 ' : ''}{area.name}
                      </Text>
                      <Text style={styles.areaCoords}>
                        {area.latitude.toFixed(4)}, {area.longitude.toFixed(4)}
                      </Text>
                      <Text style={styles.areaRadius}>
                        Radius: {(area.radius / 1000).toFixed(1)} km
                      </Text>
                      {distance !== null && (
                        <Text style={[
                          styles.areaDistance,
                          inside && styles.areaDistanceInside
                        ]}>
                          {inside 
                            ? `✅ Inside (${distance.toFixed(2)} km away)`
                            : `📏 ${distance.toFixed(2)} km away`
                          }
                        </Text>
                      )}
                    </View>

                    <View style={styles.areaControls}>
                      <Switch
                        value={area.isActive}
                        onValueChange={() => handleToggleArea(area.id, area.isActive)}
                        trackColor={{ false: '#ccc', true: '#4CAF50' }}
                      />
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeleteArea(area.id, area.name)}
                      >
                        <Text style={styles.deleteButtonText}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>ℹ️ How It Works</Text>
          <Text style={styles.infoText}>
            • Configure notification areas by adding locations{'\n'}
            • App monitors your location in the background{'\n'}
            • When you enter an area: notifications activate{'\n'}
            • When you leave an area: notifications pause{'\n'}
            • Multiple areas can be active at once
          </Text>
        </View>
      </ScrollView>

      {/* Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Add Area Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Notification Area</Text>

            <TextInput
              style={styles.input}
              placeholder="Area Name (e.g., Mumbai Coast)"
              value={newArea.name}
              onChangeText={(text) => setNewArea(prev => ({ ...prev, name: text }))}
            />

            <TextInput
              style={styles.input}
              placeholder="Latitude (e.g., 19.0760)"
              value={newArea.latitude}
              onChangeText={(text) => setNewArea(prev => ({ ...prev, latitude: text }))}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Longitude (e.g., 72.8777)"
              value={newArea.longitude}
              onChangeText={(text) => setNewArea(prev => ({ ...prev, longitude: text }))}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Radius in meters (e.g., 10000 for 10km)"
              value={newArea.radius}
              onChangeText={(text) => setNewArea(prev => ({ ...prev, radius: text }))}
              keyboardType="numeric"
            />

            <TouchableOpacity
              style={styles.locationButton}
              onPress={handleUseCurrentLocation}
            >
              <Text style={styles.locationButtonText}>
                📍 Use Current Location
              </Text>
            </TouchableOpacity>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.addButton]}
                onPress={handleAddArea}
              >
                <Text style={styles.addButtonText}>Add Area</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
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
    textAlign: 'center',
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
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
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  refreshButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  refreshButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  areaItem: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
  },
  areaItemActive: {
    backgroundColor: '#E8F5E9',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  areaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  areaInfo: {
    flex: 1,
  },
  areaName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  areaCoords: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  areaRadius: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  areaDistance: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  areaDistanceInside: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  areaControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 20,
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    margin: 12,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    marginBottom: 80,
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
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  locationButton: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 8,
    marginBottom: 20,
  },
  locationButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#2196F3',
  },
  addButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
});
