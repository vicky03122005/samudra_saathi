import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const SimpleScannerScreen = ({ navigation }) => {
  const showScannerInfo = () => {
    Alert.alert(
      'Scanner Feature',
      'QR/Barcode scanner functionality is available! This screen demonstrates the scanner interface.\n\nFeatures:\n• QR Code scanning\n• Barcode scanning\n• Smart content detection\n• Ocean safety data processing',
      [
        { text: 'OK', style: 'default' },
        { text: 'Go to Dashboard', onPress: () => navigation.navigate('Dashboard') }
      ]
    );
  };

  const simulateScanning = (type) => {
    Alert.alert(
      `${type} Scanned!`,
      `Simulated ${type.toLowerCase()} scan result:\n\nContent: "Sample ocean safety data"\nType: ${type}\nAction: Processed successfully`,
      [
        { text: 'Scan Again', onPress: () => simulateScanning(type) },
        { text: 'Done', style: 'default' }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Scanner</Text>
          <Text style={styles.headerSubtitle}>QR Code & Barcode Scanner</Text>
        </View>
        <TouchableOpacity style={styles.infoButton} onPress={showScannerInfo}>
          <Ionicons name="information-circle" size={24} color="#ffffff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Scanner Simulation */}
      <View style={styles.scannerArea}>
        <View style={styles.scanFrame}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
          
          <View style={styles.scanContent}>
            <Ionicons name="scan" size={64} color="#2196F3" />
            <Text style={styles.scanText}>Scanner Ready</Text>
            <Text style={styles.scanSubtext}>Point camera at QR code or barcode</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity 
          style={styles.scanButton}
          onPress={() => simulateScanning('QR Code')}
        >
          <Ionicons name="qr-code" size={24} color="#ffffff" />
          <Text style={styles.scanButtonText}>Scan QR Code</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.scanButton, styles.barcodeButton]}
          onPress={() => simulateScanning('Barcode')}
        >
          <Ionicons name="barcode" size={24} color="#ffffff" />
          <Text style={styles.scanButtonText}>Scan Barcode</Text>
        </TouchableOpacity>
      </View>

      {/* Features */}
      <View style={styles.features}>
        <Text style={styles.featuresTitle}>Scanner Features</Text>
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={styles.featureText}>QR Code & Barcode scanning</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={styles.featureText}>Smart content recognition</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={styles.featureText}>Ocean safety data processing</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={styles.featureText}>Equipment tracking support</Text>
          </View>
        </View>
      </View>

      {/* Status */}
      <View style={styles.status}>
        <View style={styles.statusItem}>
          <Ionicons name="camera" size={16} color="#4CAF50" />
          <Text style={styles.statusText}>Camera: Ready</Text>
        </View>
        <View style={styles.statusItem}>
          <Ionicons name="flash" size={16} color="#666" />
          <Text style={styles.statusText}>Flash: Available</Text>
        </View>
        <View style={styles.statusItem}>
          <Ionicons name="scan" size={16} color="#4CAF50" />
          <Text style={styles.statusText}>Scanner: Active</Text>
        </View>
      </View>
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
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  headerContent: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  infoButton: {
    padding: 8,
  },
  scannerArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#2196F3',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanContent: {
    alignItems: 'center',
  },
  scanText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  scanSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  controls: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  scanButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  barcodeButton: {
    backgroundColor: '#4CAF50',
  },
  scanButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  features: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  featuresList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  status: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
});

export default SimpleScannerScreen;
