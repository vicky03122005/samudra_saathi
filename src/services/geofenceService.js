/**
 * Geofence Service
 * Manages location-based activation of offline notifications
 * Only activates notifications when user is in configured areas
 */

import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import offlineAlertDeliveryService from './offlineAlertDeliveryService';

const GEOFENCE_TASK = 'SAMUDRA_SAATHI_GEOFENCE';
const STORAGE_KEY = '@geofence_areas';

class GeofenceService {
  constructor() {
    this.isActive = false;
    this.configuredAreas = [];
    this.currentLocation = null;
    this.isInsideArea = false;
    this.listeners = [];
  }

  /**
   * Initialize geofence service
   */
  async initialize() {
    try {
      console.log('🗺️ Initializing geofence service...');

      // Request permissions
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        console.warn('⚠️ Location permission not granted');
        return false;
      }

      // Load configured areas
      await this.loadConfiguredAreas();

      // Get current location
      await this.updateCurrentLocation();

      // Check if inside any area
      const isInside = this.checkIfInsideAnyArea();
      this.isInsideArea = isInside;

      // Initialize offline notifications if inside area
      if (isInside) {
        console.log('✅ Inside configured area - Initializing offline notifications');
        await offlineAlertDeliveryService.initialize();
      } else {
        console.log('📍 Outside configured area - Notifications not active');
      }

      // Define and start geofence monitoring
      this.defineGeofenceTask();
      await this.startGeofenceMonitoring();

      this.isActive = true;
      console.log('✅ Geofence service initialized');
      return true;
    } catch (error) {
      console.error('❌ Error initializing geofence service:', error);
      return false;
    }
  }

  /**
   * Request location permissions
   */
  async requestPermissions() {
    try {
      // Request foreground permission
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        console.error('Foreground location permission denied');
        return false;
      }

      // Request background permission
      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      
      if (backgroundStatus !== 'granted') {
        console.warn('Background location permission denied - geofencing will be limited');
        // Still return true - we can work with foreground only
      }

      console.log('✅ Location permissions granted');
      return true;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  /**
   * Load configured areas from storage
   */
  async loadConfiguredAreas() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.configuredAreas = JSON.parse(stored);
        console.log(`📍 Loaded ${this.configuredAreas.length} configured areas`);
      } else {
        // Default areas (can be changed by user)
        this.configuredAreas = [
          {
            id: 'default_1',
            name: 'Mumbai Coastal Area',
            latitude: 19.0760,
            longitude: 72.8777,
            radius: 50000, // 50 km
            isActive: true
          }
        ];
        await this.saveConfiguredAreas();
      }
    } catch (error) {
      console.error('Error loading areas:', error);
      this.configuredAreas = [];
    }
  }

  /**
   * Save configured areas to storage
   */
  async saveConfiguredAreas() {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.configuredAreas));
      console.log('✅ Areas saved');
    } catch (error) {
      console.error('Error saving areas:', error);
    }
  }

  /**
   * Add a new geofence area
   */
  async addArea(area) {
    try {
      const newArea = {
        id: `area_${Date.now()}`,
        name: area.name || 'Unnamed Area',
        latitude: area.latitude,
        longitude: area.longitude,
        radius: area.radius || 10000, // Default 10 km
        isActive: true,
        createdAt: Date.now()
      };

      this.configuredAreas.push(newArea);
      await this.saveConfiguredAreas();

      // Restart geofence monitoring with new areas
      await this.stopGeofenceMonitoring();
      await this.startGeofenceMonitoring();

      console.log('✅ Area added:', newArea.name);
      this.notifyListeners('areaAdded', newArea);

      return newArea;
    } catch (error) {
      console.error('Error adding area:', error);
      throw error;
    }
  }

  /**
   * Remove an area
   */
  async removeArea(areaId) {
    try {
      this.configuredAreas = this.configuredAreas.filter(a => a.id !== areaId);
      await this.saveConfiguredAreas();

      // Restart geofence monitoring
      await this.stopGeofenceMonitoring();
      await this.startGeofenceMonitoring();

      console.log('✅ Area removed:', areaId);
      this.notifyListeners('areaRemoved', areaId);
    } catch (error) {
      console.error('Error removing area:', error);
    }
  }

  /**
   * Update an area
   */
  async updateArea(areaId, updates) {
    try {
      const index = this.configuredAreas.findIndex(a => a.id === areaId);
      if (index !== -1) {
        this.configuredAreas[index] = {
          ...this.configuredAreas[index],
          ...updates
        };
        await this.saveConfiguredAreas();

        // Restart geofence monitoring
        await this.stopGeofenceMonitoring();
        await this.startGeofenceMonitoring();

        console.log('✅ Area updated:', areaId);
        this.notifyListeners('areaUpdated', this.configuredAreas[index]);
      }
    } catch (error) {
      console.error('Error updating area:', error);
    }
  }

  /**
   * Get all configured areas
   */
  getConfiguredAreas() {
    return [...this.configuredAreas];
  }

  /**
   * Update current location
   */
  async updateCurrentLocation() {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });

      this.currentLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: Date.now()
      };

      console.log('📍 Location updated:', this.currentLocation);
      return this.currentLocation;
    } catch (error) {
      console.error('Error updating location:', error);
      return null;
    }
  }

  /**
   * Check if current location is inside any configured area
   */
  checkIfInsideAnyArea() {
    if (!this.currentLocation) return false;

    const activeAreas = this.configuredAreas.filter(a => a.isActive);

    for (const area of activeAreas) {
      const distance = this.calculateDistance(
        this.currentLocation.latitude,
        this.currentLocation.longitude,
        area.latitude,
        area.longitude
      );

      if (distance <= area.radius / 1000) { // Convert meters to km
        console.log(`✅ Inside area: ${area.name} (${distance.toFixed(2)} km away)`);
        return true;
      }
    }

    console.log('📍 Outside all configured areas');
    return false;
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  }

  deg2rad(deg) {
    return deg * (Math.PI / 180);
  }

  /**
   * Define geofence task
   */
  defineGeofenceTask() {
    TaskManager.defineTask(GEOFENCE_TASK, async ({ data, error }) => {
      if (error) {
        console.error('Geofence task error:', error);
        return;
      }

      if (data) {
        const { eventType, region } = data;

        console.log('🗺️ Geofence event:', eventType, region?.identifier);

        if (eventType === Location.GeofencingEventType.Enter) {
          // Entered a configured area
          console.log('✅ Entered geofence area:', region?.identifier);
          
          // Initialize offline notifications
          await offlineAlertDeliveryService.initialize();
          
          // Send notification
          this.notifyListeners('enteredArea', region);
        } else if (eventType === Location.GeofencingEventType.Exit) {
          // Exited a configured area
          console.log('👋 Exited geofence area:', region?.identifier);
          
          // Clean up offline notifications (optional)
          // await offlineAlertDeliveryService.cleanup();
          
          this.notifyListeners('exitedArea', region);
        }
      }
    });
  }

  /**
   * Start geofence monitoring
   */
  async startGeofenceMonitoring() {
    try {
      const activeAreas = this.configuredAreas.filter(a => a.isActive);

      if (activeAreas.length === 0) {
        console.log('⚠️ No active areas to monitor');
        return;
      }

      // Convert areas to geofence regions
      const regions = activeAreas.map(area => ({
        identifier: area.id,
        latitude: area.latitude,
        longitude: area.longitude,
        radius: area.radius,
        notifyOnEnter: true,
        notifyOnExit: true
      }));

      // Start geofencing
      await Location.startGeofencingAsync(GEOFENCE_TASK, regions);

      console.log(`✅ Geofence monitoring started for ${regions.length} areas`);
    } catch (error) {
      console.error('Error starting geofence monitoring:', error);
    }
  }

  /**
   * Stop geofence monitoring
   */
  async stopGeofenceMonitoring() {
    try {
      const isRunning = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
      
      if (isRunning) {
        await Location.stopGeofencingAsync(GEOFENCE_TASK);
        console.log('✅ Geofence monitoring stopped');
      }
    } catch (error) {
      console.error('Error stopping geofence monitoring:', error);
    }
  }

  /**
   * Get geofence status
   */
  async getStatus() {
    try {
      const isRunning = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
      
      return {
        isActive: this.isActive,
        isInsideArea: this.isInsideArea,
        isMonitoring: isRunning,
        currentLocation: this.currentLocation,
        configuredAreas: this.configuredAreas,
        activeAreasCount: this.configuredAreas.filter(a => a.isActive).length
      };
    } catch (error) {
      console.error('Error getting status:', error);
      return null;
    }
  }

  /**
   * Force check current location
   */
  async forceLocationCheck() {
    await this.updateCurrentLocation();
    const wasInside = this.isInsideArea;
    const isInside = this.checkIfInsideAnyArea();
    this.isInsideArea = isInside;

    // Handle state change
    if (isInside && !wasInside) {
      console.log('✅ Entered configured area - Initializing notifications');
      await offlineAlertDeliveryService.initialize();
      this.notifyListeners('enteredArea', null);
    } else if (!isInside && wasInside) {
      console.log('👋 Exited configured area');
      this.notifyListeners('exitedArea', null);
    }

    return isInside;
  }

  /**
   * Add event listener
   */
  addListener(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  /**
   * Notify listeners
   */
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Error in geofence listener:', error);
      }
    });
  }

  /**
   * Cleanup
   */
  async cleanup() {
    await this.stopGeofenceMonitoring();
    this.listeners = [];
    this.isActive = false;
    console.log('✅ Geofence service cleaned up');
  }
}

export default new GeofenceService();
