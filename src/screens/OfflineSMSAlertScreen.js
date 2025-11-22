/**
 * Offline SMS Alert Screen
 * Configure phone number and manage hazard zones for offline SMS alerts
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
import offlineSMSService from '../services/offlineSMSService';

export default function OfflineSMSAlertScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [hazardZones, setHazardZones] = useState([]);
  const [smsHistory, setSmsHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddZone, setShowAddZone] = useState(false);

  // New zone form
  const [newZone, setNewZone] = useState({
    name: '',
    latitude: '',
    longitude: '',
    radius: '5000',
    severity: 'high'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Initialize service
      await offlineSMSService.initialize();

      // Load phone number
      const savedPhone = await offlineSMSService.loadPhoneNumber();
      if (savedPhone) {
        setPhoneNumber(savedPhone);
      }

      // Load hazard zones
      const zones = await offlineSMSService.loadHazardZones();
      setHazardZones(zones);

      // Load SMS history
      const history = await offlineSMSService.getSMSHistory();
      setSmsHistory(history);

      // Get status
      const status = await offlineSMSService.getStatus();
      setIsMonitoring(status.isMonitoring);
      setIsOnline(status.isOnline);

    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePhone = async () => {
    try {
      if (!phoneNumber.trim()) {
        Alert.alert('Error', 'Please enter a phone number');
        return;
      }

      await offlineSMSService.savePhoneNumber(phoneNumber);
      Alert.alert('✅ Success', 'Phone number saved successfully');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleToggleMonitoring = async () => {
    try {
      if (isMonitoring) {
        await offlineSMSService.stopMonitoring();
        setIsMonitoring(false);
        Alert.alert('⏸️ Stopped', 'SMS alert monitoring stopped');
      } else {
        await offlineSMSService.startMonitoring();
        setIsMonitoring(true);
        Alert.alert('✅ Started', 'SMS alert monitoring is now active!\n\nYou will receive SMS alerts when you enter hazard zones while offline.');
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleTestSMS = async () => {
    try {
      Alert.alert(
        'Send Test SMS?',
        `A test message will be sent to ${phoneNumber}`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Send',
            onPress: async () => {
              const success = await offlineSMSService.testSMS();
              if (success) {
                Alert.alert('✅ Test SMS Sent', 'Check your messages!');
              }
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleAddZone = async () => {
    try {
      if (!newZone.name.trim()) {
        Alert.alert('Error', 'Please enter zone name');
        return;
      }

      const lat = parseFloat(newZone.latitude);
      const lon = parseFloat(newZone.longitude);
      const radius = parseFloat(newZone.radius);

      if (isNaN(lat) || isNaN(lon) || isNaN(radius)) {
        Alert.alert('Error', 'Please enter valid coordinates and radius');
        return;
      }

      const zone = await offlineSMSService.addHazardZone({
        name: newZone.name,
        latitude: lat,
        longitude: lon,
        radius: radius,
        severity: newZone.severity
      });

      setHazardZones([...hazardZones, zone]);
      setShowAddZone(false);
      setNewZone({ name: '', latitude: '', longitude: '', radius: '5000', severity: 'high' });
      
      Alert.alert('✅ Success', 'Hazard zone added');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleDeleteZone = (zoneId) => {
    Alert.alert(
      'Delete Zone?',
      'Are you sure you want to delete this hazard zone?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await offlineSMSService.removeHazardZone(zoneId);
            setHazardZones(hazardZones.filter(z => z.id !== zoneId));
            Alert.alert('✅ Deleted', 'Hazard zone removed');
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📱 Offline SMS Alert</Text>
        <Text style={styles.headerSubtitle}>
          Get SMS alerts when entering hazard zones while offline
        </Text>
      </View>

      {/* Status Card */}
      <View style={styles.card}>
        <View style={styles.statusHeader}>
          <Text style={styles.cardTitle}>System Status</Text>
          <View style={[styles.statusDot, { backgroundColor: isMonitoring ? '#4CAF50' : '#999' }]} />
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Monitoring:</Text>
          <Text style={[
            styles.statusValue,
            { color: isMonitoring ? '#4CAF50' : '#999' }
          ]}>
            {isMonitoring ? '✅ Active' : '⏸️ Inactive'}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Network:</Text>
          <Text style={[
            styles.statusValue,
            { color: isOnline ? '#4CAF50' : '#F44336' }
          ]}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Phone Number:</Text>
          <Text style={styles.statusValue}>
            {phoneNumber || '❌ Not set'}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Active Zones:</Text>
          <Text style={styles.statusValue}>
            {hazardZones.filter(z => z.isActive).length} zones
          </Text>
        </View>
      </View>

      {/* Phone Number Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📞 Phone Number</Text>
        <Text style={styles.cardSubtitle}>
          SMS alerts will be sent to this number
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter phone number (e.g., +911234567890)"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSavePhone}>
          <Text style={styles.saveButtonText}>💾 Save Phone Number</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.testButton, !phoneNumber && styles.disabledButton]}
          onPress={handleTestSMS}
          disabled={!phoneNumber}
        >
          <Text style={styles.testButtonText}>🧪 Send Test SMS</Text>
        </TouchableOpacity>
      </View>

      {/* Monitoring Control */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔔 SMS Monitoring</Text>
        <Text style={styles.cardSubtitle}>
          Enable to receive SMS alerts when offline in hazard zones
        </Text>

        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchLabel}>
              {isMonitoring ? 'Monitoring Active' : 'Monitoring Disabled'}
            </Text>
            <Text style={styles.switchSubtext}>
              {isMonitoring 
                ? 'Background location tracking enabled'
                : 'Tap to start monitoring'}
            </Text>
          </View>
          <Switch
            value={isMonitoring}
            onValueChange={handleToggleMonitoring}
            trackColor={{ false: '#ccc', true: '#FF6B6B' }}
            disabled={!phoneNumber}
          />
        </View>

        {!phoneNumber && (
          <Text style={styles.warningText}>
            ⚠️ Please save phone number first
          </Text>
        )}
      </View>

      {/* Hazard Zones */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>📍 Hazard Zones ({hazardZones.length})</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddZone(true)}
          >
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {hazardZones.length === 0 ? (
          <Text style={styles.emptyText}>No hazard zones configured</Text>
        ) : (
          hazardZones.map((zone) => (
            <View key={zone.id} style={styles.zoneItem}>
              <View style={styles.zoneInfo}>
                <Text style={styles.zoneName}>{zone.name}</Text>
                <Text style={styles.zoneDetails}>
                  {zone.latitude.toFixed(4)}, {zone.longitude.toFixed(4)}
                </Text>
                <Text style={styles.zoneDetails}>
                  Radius: {(zone.radius / 1000).toFixed(1)} km • {zone.severity}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeleteZone(zone.id)}
              >
                <Text style={styles.deleteButtonText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      {/* SMS History */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📨 SMS History</Text>
        
        {smsHistory.length === 0 ? (
          <Text style={styles.emptyText}>No SMS alerts sent yet</Text>
        ) : (
          smsHistory.slice(0, 5).map((entry, index) => (
            <View key={index} style={styles.historyItem}>
              <Text style={styles.historyZone}>{entry.zoneName}</Text>
              <Text style={styles.historyTime}>
                {new Date(entry.timestamp).toLocaleString()}
              </Text>
              <Text style={[
                styles.historyStatus,
                { color: entry.status === 'sent' ? '#4CAF50' : '#F44336' }
              ]}>
                {entry.status === 'sent' ? '✅ Sent' : '❌ Failed'}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Info Card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ How It Works</Text>
        <Text style={styles.infoText}>
          1. Save your phone number{'\n'}
          2. Enable SMS monitoring{'\n'}
          3. When you're OFFLINE and enter a hazard zone:{'\n'}
          4. → Automatic SMS sent to your number{'\n'}
          5. Works even when app is closed{'\n'}
          {'\n'}
          ⚠️ Requires location permissions and SMS capability
        </Text>
      </View>

      {/* Add Zone Modal */}
      <Modal
        visible={showAddZone}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddZone(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Hazard Zone</Text>

            <TextInput
              style={styles.input}
              placeholder="Zone Name (e.g., Mumbai High Wave)"
              value={newZone.name}
              onChangeText={(text) => setNewZone({ ...newZone, name: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Latitude (e.g., 19.0760)"
              value={newZone.latitude}
              onChangeText={(text) => setNewZone({ ...newZone, latitude: text })}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Longitude (e.g., 72.8777)"
              value={newZone.longitude}
              onChangeText={(text) => setNewZone({ ...newZone, longitude: text })}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Radius in meters (e.g., 5000)"
              value={newZone.radius}
              onChangeText={(text) => setNewZone({ ...newZone, radius: text })}
              keyboardType="numeric"
            />

            <View style={styles.severityButtons}>
              {['low', 'medium', 'high', 'critical'].map((sev) => (
                <TouchableOpacity
                  key={sev}
                  style={[
                    styles.severityButton,
                    newZone.severity === sev && styles.severityButtonActive
                  ]}
                  onPress={() => setNewZone({ ...newZone, severity: sev })}
                >
                  <Text style={[
                    styles.severityButtonText,
                    newZone.severity === sev && styles.severityButtonTextActive
                  ]}>
                    {sev}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowAddZone(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.addZoneButton]}
                onPress={handleAddZone}
              >
                <Text style={styles.addZoneButtonText}>Add Zone</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    backgroundColor: '#FF6B6B',
    padding: 24,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFE5E5',
  },
  card: {
    backgroundColor: '#fff',
    margin: 12,
    padding: 16,
    borderRadius: 16,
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
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  statusLabel: {
    fontSize: 16,
    color: '#666',
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  saveButton: {
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  testButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
  },
  testButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchInfo: {
    flex: 1,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  switchSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  warningText: {
    fontSize: 14,
    color: '#FF9800',
    marginTop: 12,
    fontStyle: 'italic',
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 16,
  },
  zoneItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    marginBottom: 8,
  },
  zoneInfo: {
    flex: 1,
  },
  zoneName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  zoneDetails: {
    fontSize: 12,
    color: '#666',
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 20,
  },
  historyItem: {
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    marginBottom: 8,
  },
  historyZone: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  historyTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  historyStatus: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  infoCard: {
    backgroundColor: '#FFF9E6',
    margin: 12,
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
    marginBottom: 32,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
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
  severityButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  severityButton: {
    flex: 1,
    padding: 10,
    margin: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f5f5f5',
  },
  severityButtonActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  severityButtonText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  severityButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  addZoneButton: {
    backgroundColor: '#FF6B6B',
  },
  addZoneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
