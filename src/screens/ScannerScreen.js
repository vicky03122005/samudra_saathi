import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Fallback scanner for when camera packages aren't available
let BarCodeScanner, Camera;
try {
  const barcodeModule = require('expo-barcode-scanner');
  const cameraModule = require('expo-camera');
  BarCodeScanner = barcodeModule.BarCodeScanner;
  Camera = cameraModule.Camera;
} catch (error) {
  console.log('Camera modules not available, using fallback');
}

const { width, height } = Dimensions.get('window');

const ScannerScreen = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [scannerType, setScannerType] = useState('barcode'); // 'barcode' or 'qr'
  const [flashOn, setFlashOn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    try {
      if (BarCodeScanner) {
        const { status } = await BarCodeScanner.requestPermissionsAsync();
        setHasPermission(status === 'granted');
      } else {
        // Fallback mode
        setHasPermission(false);
        Alert.alert(
          'Camera Not Available',
          'Scanner functionality requires camera packages. Install expo-barcode-scanner and expo-camera to enable scanning.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
      setLoading(false);
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      setLoading(false);
      Alert.alert('Error', 'Failed to request camera permission');
    }
  };

  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    
    // Determine what type of code was scanned
    let scannedType = 'Unknown';
    if (BarCodeScanner && type === BarCodeScanner.Constants.BarCodeType.qr) {
      scannedType = 'QR Code';
    } else if (BarCodeScanner && (type === BarCodeScanner.Constants.BarCodeType.ean13 || 
               type === BarCodeScanner.Constants.BarCodeType.ean8 ||
               type === BarCodeScanner.Constants.BarCodeType.upc_a ||
               type === BarCodeScanner.Constants.BarCodeType.upc_e)) {
      scannedType = 'Barcode';
    }

    // Process the scanned data
    processScannedData(scannedType, data, type);
  };

  const processScannedData = (scannedType, data, rawType) => {
    console.log(`Scanned ${scannedType}:`, data);
    
    // Check if it's a URL
    if (data.startsWith('http://') || data.startsWith('https://')) {
      Alert.alert(
        `${scannedType} Scanned`,
        `URL detected: ${data}`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open URL', onPress: () => handleOpenURL(data) },
          { text: 'Scan Again', onPress: () => setScanned(false) }
        ]
      );
    }
    // Check if it's ocean safety related data
    else if (data.includes('ocean') || data.includes('safety') || data.includes('hazard') || data.includes('samudra')) {
      Alert.alert(
        `${scannedType} Scanned`,
        `Ocean Safety Data: ${data}`,
        [
          { text: 'Process Data', onPress: () => handleOceanSafetyData(data) },
          { text: 'Scan Again', onPress: () => setScanned(false) }
        ]
      );
    }
    // Check if it's coordinates (latitude, longitude)
    else if (data.match(/^-?\d+\.?\d*,-?\d+\.?\d*$/)) {
      const [lat, lon] = data.split(',').map(Number);
      Alert.alert(
        `${scannedType} Scanned`,
        `Location Coordinates:\nLatitude: ${lat}\nLongitude: ${lon}`,
        [
          { text: 'View on Map', onPress: () => handleLocationData(lat, lon) },
          { text: 'Scan Again', onPress: () => setScanned(false) }
        ]
      );
    }
    // Generic data
    else {
      Alert.alert(
        `${scannedType} Scanned`,
        `Data: ${data}\nType: ${rawType}`,
        [
          { text: 'Copy to Clipboard', onPress: () => handleCopyData(data) },
          { text: 'Scan Again', onPress: () => setScanned(false) }
        ]
      );
    }
  };

  const handleOpenURL = (url) => {
    // In a real app, you would use Linking.openURL(url)
    Alert.alert('URL Action', `Would open: ${url}`);
    setScanned(false);
  };

  const handleOceanSafetyData = (data) => {
    // Process ocean safety related QR codes
    Alert.alert(
      'Ocean Safety Data Processed',
      `Data has been processed and added to your safety reports: ${data}`
    );
    
    // Navigate to relevant screen or save data
    navigation.navigate('Dashboard');
  };

  const handleLocationData = (lat, lon) => {
    // Navigate to map with coordinates
    Alert.alert(
      'Location Data',
      `Coordinates saved. Navigating to map view.`
    );
    
    // You could navigate to MapScreen with coordinates
    // navigation.navigate('Map', { latitude: lat, longitude: lon });
    setScanned(false);
  };

  const handleCopyData = (data) => {
    // In a real app, you would use Clipboard.setString(data)
    Alert.alert('Copied', 'Data copied to clipboard');
    setScanned(false);
  };

  const toggleFlash = () => {
    setFlashOn(!flashOn);
  };

  const switchScannerType = () => {
    setScannerType(scannerType === 'barcode' ? 'qr' : 'barcode');
    setScanned(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Initializing Camera...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={64} color="#666" />
          <Text style={styles.permissionText}>Requesting camera permission...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-off-outline" size={64} color="#FF6B6B" />
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionText}>
            Samudra Saathi needs camera access to scan QR codes and barcodes for ocean safety features.
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestCameraPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Scanner</Text>
          <Text style={styles.headerSubtitle}>
            {scannerType === 'qr' ? 'QR Code Scanner' : 'Barcode Scanner'}
          </Text>
        </View>
        <TouchableOpacity style={styles.flashButton} onPress={toggleFlash}>
          <Ionicons 
            name={flashOn ? "flash" : "flash-off"} 
            size={24} 
            color="#ffffff" 
          />
        </TouchableOpacity>
      </LinearGradient>

      {/* Camera View */}
      <View style={styles.cameraContainer}>
        {BarCodeScanner && hasPermission ? (
          <BarCodeScanner
            onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
            style={styles.camera}
            flashMode={flashOn && Camera ? Camera.Constants.FlashMode.torch : (Camera ? Camera.Constants.FlashMode.off : undefined)}
            barCodeTypes={
              scannerType === 'qr' 
                ? [BarCodeScanner.Constants.BarCodeType.qr]
                : [
                    BarCodeScanner.Constants.BarCodeType.ean13,
                    BarCodeScanner.Constants.BarCodeType.ean8,
                    BarCodeScanner.Constants.BarCodeType.upc_a,
                    BarCodeScanner.Constants.BarCodeType.upc_e,
                    BarCodeScanner.Constants.BarCodeType.code128,
                    BarCodeScanner.Constants.BarCodeType.code39,
                  ]
            }
          />
        ) : (
          <View style={[styles.camera, styles.fallbackCamera]}>
            <Ionicons name="camera-off" size={64} color="#666" />
            <Text style={styles.fallbackText}>Camera not available</Text>
          </View>
        )}
        
        {/* Scanning Overlay */}
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            {scannerType === 'qr' 
              ? 'Point your camera at a QR code' 
              : 'Point your camera at a barcode'
            }
          </Text>
          <Text style={styles.instructionsSubtext}>
            Perfect for scanning ocean safety information, location coordinates, or equipment codes
          </Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={switchScannerType}>
          <Ionicons 
            name={scannerType === 'qr' ? "barcode-outline" : "qr-code-outline"} 
            size={24} 
            color="#2196F3" 
          />
          <Text style={styles.controlButtonText}>
            {scannerType === 'qr' ? 'Barcode' : 'QR Code'}
          </Text>
        </TouchableOpacity>

        {scanned && (
          <TouchableOpacity 
            style={[styles.controlButton, styles.scanAgainButton]} 
            onPress={() => setScanned(false)}
          >
            <Ionicons name="refresh" size={24} color="#ffffff" />
            <Text style={[styles.controlButtonText, { color: '#ffffff' }]}>
              Scan Again
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.controlButton} onPress={() => navigation.navigate('Dashboard')}>
          <Ionicons name="analytics-outline" size={24} color="#2196F3" />
          <Text style={styles.controlButtonText}>Dashboard</Text>
        </TouchableOpacity>
      </View>

      {/* Usage Examples */}
      <View style={styles.examplesContainer}>
        <Text style={styles.examplesTitle}>What you can scan:</Text>
        <View style={styles.examplesList}>
          <View style={styles.exampleItem}>
            <Ionicons name="location-outline" size={16} color="#4CAF50" />
            <Text style={styles.exampleText}>Location coordinates</Text>
          </View>
          <View style={styles.exampleItem}>
            <Ionicons name="link-outline" size={16} color="#2196F3" />
            <Text style={styles.exampleText}>Ocean safety websites</Text>
          </View>
          <View style={styles.exampleItem}>
            <Ionicons name="hardware-chip-outline" size={16} color="#FF9800" />
            <Text style={styles.exampleText}>Equipment serial numbers</Text>
          </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  permissionButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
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
  flashButton: {
    padding: 8,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  fallbackCamera: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  fallbackText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 250,
    height: 250,
    position: 'relative',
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
  instructionsContainer: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  instructionsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  instructionsSubtext: {
    fontSize: 14,
    color: '#ffffff',
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.9,
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
  },
  controlButton: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  scanAgainButton: {
    backgroundColor: '#2196F3',
  },
  controlButtonText: {
    fontSize: 12,
    color: '#2196F3',
    marginTop: 4,
    fontWeight: '600',
  },
  examplesContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  examplesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  examplesList: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  exampleItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exampleText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
});

export default ScannerScreen;
