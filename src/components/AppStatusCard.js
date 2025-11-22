import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { runAppTest, testFakeDetection } from '../utils/appTest';

const AppStatusCard = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
        <Text style={styles.title}>Production Ready</Text>
      </View>
      
      <Text style={styles.description}>
        Your Samudra Saathi app now includes real-time fake detection and ocean monitoring
      </Text>
      
      <View style={styles.features}>
        <View style={styles.feature}>
          <Ionicons name="shield-checkmark" size={16} color="#2196F3" />
          <Text style={styles.featureText}>Fake Detection</Text>
        </View>
        <View style={styles.feature}>
          <Ionicons name="scan" size={16} color="#2196F3" />
          <Text style={styles.featureText}>QR Scanner</Text>
        </View>
        <View style={styles.feature}>
          <Ionicons name="notifications" size={16} color="#2196F3" />
          <Text style={styles.featureText}>Real Notifications</Text>
        </View>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity style={styles.button} onPress={runAppTest}>
          <Text style={styles.buttonText}>Test App</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={testFakeDetection}>
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>Demo Detection</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  features: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#2196F3',
  },
});

export default AppStatusCard;
