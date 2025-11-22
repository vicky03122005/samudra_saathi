/**
 * Offline SMS Alert Service
 * Monitors location and sends SMS alerts when user enters hazard zones while offline
 */

import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as TaskManager from 'expo-task-manager';

const SMS_PHONE_KEY = '@sms_phone_number';
const HAZARD_ZONES_KEY = '@hazard_zones';
const SMS_HISTORY_KEY = '@sms_alert_history';
const LOCATION_TASK_NAME = 'OFFLINE_SMS_LOCATION_TRACKING';

class OfflineSMSService {
  constructor() {
    this.phoneNumber = null;
    this.hazardZones = [];
    this.isMonitoring = false;
    this.lastAlertTime = {};
    this.isOnline = true;
    this.currentLocation = null;
    this.alertCooldown = 30 * 60 * 1000; // 30 minutes between alerts for same zone
  }

  /**
   * Initialize the service
   */
  async initialize() {
    try {
      console.log('🚨 Initializing Offline SMS Service...');

      // Load saved phone number
      await this.loadPhoneNumber();

      // Load hazard zones
      await this.loadHazardZones();

      // Set up network monitoring
      await this.setupNetworkMonitoring();

      // Define location task
      this.defineLocationTask();

      console.log('✅ Offline SMS Service initialized');
      return true;
    } catch (error) {
      console.error('❌ Error initializing SMS service:', error);
      return false;
    }
  }

  /**
   * Define background location task
   */
  defineLocationTask() {
    TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
      if (error) {
        console.error('Location task error:', error);
        return;
      }

      if (data) {
        const { locations } = data;
        const location = locations[0];

        if (location) {
          await this.checkLocationAndSendSMS({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude
          });
        }
      }
    });
  }

  /**
   * Set up network monitoring
   */
  async setupNetworkMonitoring() {
    // Get initial network state
    const netInfo = await NetInfo.fetch();
    this.isOnline = netInfo.isConnected && netInfo.isInternetReachable;

    // Listen to network changes
    NetInfo.addEventListener(state => {
      this.isOnline = state.isConnected && state.isInternetReachable;
      console.log('📶 Network status:', this.isOnline ? 'Online' : 'Offline');
    });
  }

  /**
   * Save phone number
   */
  async savePhoneNumber(phoneNumber) {
    try {
      // Validate phone number
      const cleaned = phoneNumber.replace(/\D/g, '');
      if (cleaned.length < 10) {
        throw new Error('Phone number must be at least 10 digits');
      }

      this.phoneNumber = cleaned;
      await AsyncStorage.setItem(SMS_PHONE_KEY, cleaned);
      console.log('✅ Phone number saved:', cleaned);
      return true;
    } catch (error) {
      console.error('Error saving phone number:', error);
      throw error;
    }
  }

  /**
   * Load phone number
   */
  async loadPhoneNumber() {
    try {
      const saved = await AsyncStorage.getItem(SMS_PHONE_KEY);
      if (saved) {
        this.phoneNumber = saved;
        console.log('📱 Phone number loaded');
      }
      return this.phoneNumber;
    } catch (error) {
      console.error('Error loading phone number:', error);
      return null;
    }
  }

  /**
   * Get phone number
   */
  getPhoneNumber() {
    return this.phoneNumber;
  }

  /**
   * Load hazard zones
   */
  async loadHazardZones() {
    try {
      const saved = await AsyncStorage.getItem(HAZARD_ZONES_KEY);
      if (saved) {
        this.hazardZones = JSON.parse(saved);
        console.log(`📍 Loaded ${this.hazardZones.length} hazard zones`);
      } else {
        // Default hazard zones (can be customized)
        this.hazardZones = [
          {
            id: 'zone_1',
            name: 'Mumbai High Wave Zone',
            latitude: 19.0760,
            longitude: 72.8777,
            radius: 5000, // 5 km
            severity: 'high',
            isActive: true
          },
          {
            id: 'zone_2',
            name: 'Cyclone Alert Zone',
            latitude: 18.9220,
            longitude: 72.8347,
            radius: 10000, // 10 km
            severity: 'critical',
            isActive: true
          }
        ];
        await this.saveHazardZones();
      }
      return this.hazardZones;
    } catch (error) {
      console.error('Error loading hazard zones:', error);
      return [];
    }
  }

  /**
   * Save hazard zones
   */
  async saveHazardZones() {
    try {
      await AsyncStorage.setItem(HAZARD_ZONES_KEY, JSON.stringify(this.hazardZones));
      console.log('✅ Hazard zones saved');
    } catch (error) {
      console.error('Error saving hazard zones:', error);
    }
  }

  /**
   * Add hazard zone
   */
  async addHazardZone(zone) {
    try {
      const newZone = {
        id: `zone_${Date.now()}`,
        name: zone.name,
        latitude: zone.latitude,
        longitude: zone.longitude,
        radius: zone.radius || 5000,
        severity: zone.severity || 'medium',
        isActive: true,
        createdAt: Date.now()
      };

      this.hazardZones.push(newZone);
      await this.saveHazardZones();
      
      console.log('✅ Hazard zone added:', newZone.name);
      return newZone;
    } catch (error) {
      console.error('Error adding hazard zone:', error);
      throw error;
    }
  }

  /**
   * Remove hazard zone
   */
  async removeHazardZone(zoneId) {
    try {
      this.hazardZones = this.hazardZones.filter(z => z.id !== zoneId);
      await this.saveHazardZones();
      console.log('✅ Hazard zone removed');
    } catch (error) {
      console.error('Error removing hazard zone:', error);
    }
  }

  /**
   * Get hazard zones
   */
  getHazardZones() {
    return this.hazardZones;
  }

  /**
   * Start location monitoring
   */
  async startMonitoring() {
    try {
      if (this.isMonitoring) {
        console.log('⚠️ Already monitoring');
        return true;
      }

      // Check if phone number is set
      if (!this.phoneNumber) {
        throw new Error('Phone number not set. Please configure SMS alerts first.');
      }

      // Request location permissions
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      if (foregroundStatus !== 'granted') {
        throw new Error('Location permission denied');
      }

      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      if (backgroundStatus !== 'granted') {
        console.warn('⚠️ Background location permission denied - monitoring limited');
      }

      // Start background location updates
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 60000, // Check every 1 minute
        distanceInterval: 100, // Or every 100 meters
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          notificationTitle: 'Samudra Saathi - SMS Alert',
          notificationBody: 'Monitoring your location for ocean hazard alerts',
        },
      });

      this.isMonitoring = true;
      console.log('✅ Location monitoring started');
      return true;
    } catch (error) {
      console.error('Error starting monitoring:', error);
      throw error;
    }
  }

  /**
   * Stop location monitoring
   */
  async stopMonitoring() {
    try {
      const isRegistered = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
      
      if (isRegistered) {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
      }

      this.isMonitoring = false;
      console.log('✅ Location monitoring stopped');
    } catch (error) {
      console.error('Error stopping monitoring:', error);
    }
  }

  /**
   * Check location and send SMS if needed
   */
  async checkLocationAndSendSMS(location) {
    try {
      this.currentLocation = location;

      // Only send SMS if offline
      if (this.isOnline) {
        console.log('📶 Online - SMS alerts not needed');
        return;
      }

      console.log('📍 Checking location:', location);

      // Check each hazard zone
      for (const zone of this.hazardZones) {
        if (!zone.isActive) continue;

        const distance = this.calculateDistance(
          location.latitude,
          location.longitude,
          zone.latitude,
          zone.longitude
        );

        // Check if inside hazard zone
        if (distance <= zone.radius / 1000) {
          console.log(`🚨 Inside hazard zone: ${zone.name} (${distance.toFixed(2)} km)`);

          // Check cooldown
          const lastAlert = this.lastAlertTime[zone.id];
          const now = Date.now();

          if (lastAlert && (now - lastAlert) < this.alertCooldown) {
            console.log('⏳ Cooldown period - not sending SMS');
            continue;
          }

          // Send SMS alert
          await this.sendSMSAlert(zone, distance);
          this.lastAlertTime[zone.id] = now;
        }
      }
    } catch (error) {
      console.error('Error checking location:', error);
    }
  }

  /**
   * Send SMS alert
   */
  async sendSMSAlert(zone, distance) {
    try {
      // Check if SMS is available
      const isAvailable = await SMS.isAvailableAsync();
      
      if (!isAvailable) {
        console.error('❌ SMS not available on this device');
        return false;
      }

      // Compose message
      const message = `🚨 OCEAN HAZARD ALERT 🚨\n\n` +
        `You are ${distance.toFixed(2)} km inside:\n` +
        `${zone.name}\n\n` +
        `Severity: ${zone.severity.toUpperCase()}\n` +
        `Status: OFFLINE (No internet)\n\n` +
        `⚠️ Stay alert and follow safety protocols.\n\n` +
        `- Samudra Saathi (Ocean Safety)`;

      console.log('📱 Sending SMS to:', this.phoneNumber);

      // Send SMS
      const { result } = await SMS.sendSMSAsync(
        [this.phoneNumber],
        message
      );

      if (result === 'sent') {
        console.log('✅ SMS sent successfully');
        
        // Save to history
        await this.saveSMSHistory({
          zoneId: zone.id,
          zoneName: zone.name,
          phoneNumber: this.phoneNumber,
          message: message,
          distance: distance,
          timestamp: Date.now(),
          status: 'sent'
        });

        return true;
      } else {
        console.log('⚠️ SMS not sent - user cancelled');
        return false;
      }
    } catch (error) {
      console.error('Error sending SMS:', error);
      
      // Save failed attempt
      await this.saveSMSHistory({
        zoneId: zone.id,
        zoneName: zone.name,
        phoneNumber: this.phoneNumber,
        error: error.message,
        timestamp: Date.now(),
        status: 'failed'
      });

      return false;
    }
  }

  /**
   * Save SMS history
   */
  async saveSMSHistory(entry) {
    try {
      const history = await this.getSMSHistory();
      history.unshift(entry); // Add to beginning
      
      // Keep only last 100 entries
      const trimmed = history.slice(0, 100);
      
      await AsyncStorage.setItem(SMS_HISTORY_KEY, JSON.stringify(trimmed));
    } catch (error) {
      console.error('Error saving SMS history:', error);
    }
  }

  /**
   * Get SMS history
   */
  async getSMSHistory() {
    try {
      const saved = await AsyncStorage.getItem(SMS_HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error getting SMS history:', error);
      return [];
    }
  }

  /**
   * Clear SMS history
   */
  async clearSMSHistory() {
    try {
      await AsyncStorage.removeItem(SMS_HISTORY_KEY);
      console.log('✅ SMS history cleared');
    } catch (error) {
      console.error('Error clearing SMS history:', error);
    }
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
   * Get service status
   */
  async getStatus() {
    try {
      const isTaskRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
      
      return {
        isMonitoring: this.isMonitoring && isTaskRunning,
        phoneNumber: this.phoneNumber,
        hasPhoneNumber: !!this.phoneNumber,
        isOnline: this.isOnline,
        currentLocation: this.currentLocation,
        hazardZones: this.hazardZones.length,
        activeZones: this.hazardZones.filter(z => z.isActive).length
      };
    } catch (error) {
      console.error('Error getting status:', error);
      return null;
    }
  }

  /**
   * Test SMS (manual send)
   */
  async testSMS() {
    try {
      if (!this.phoneNumber) {
        throw new Error('Phone number not configured');
      }

      const isAvailable = await SMS.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('SMS not available on this device');
      }

      const message = `🧪 TEST ALERT from Samudra Saathi\n\n` +
        `This is a test message to verify SMS alerts are working.\n\n` +
        `If you receive this, your offline SMS alert system is configured correctly!\n\n` +
        `Time: ${new Date().toLocaleString()}`;

      const { result } = await SMS.sendSMSAsync([this.phoneNumber], message);

      return result === 'sent';
    } catch (error) {
      console.error('Error sending test SMS:', error);
      throw error;
    }
  }

  /**
   * Cleanup
   */
  async cleanup() {
    await this.stopMonitoring();
    console.log('✅ SMS service cleaned up');
  }
}

export default new OfflineSMSService();
