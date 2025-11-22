/**
 * CNN Verification Screen
 * Upload and verify media with CNN-based analysis
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

import workingCNNVerification from '../services/workingCNNVerification';
import verifiedHazardMapService from '../services/verifiedHazardMapService';

export default function CNNVerificationScreen({ navigation }) {
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    requestPermissions();
    getCurrentLocation();
  }, []);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus} = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
    
    if (cameraStatus !== 'granted' || libraryStatus !== 'granted' || locationStatus !== 'granted') {
      Alert.alert('Permissions Required', 'Camera, library, and location permissions are needed for verification.');
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        lat: location.coords.latitude,
        lng: location.coords.longitude
      });
    } catch (error) {
      console.error('Location error:', error);
    }
  };

  const handleTakePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: false,
    });

    if (!result.canceled) {
      setSelectedMedia({ uri: result.assets[0].uri, type: 'image' });
      setVerificationResult(null);
    }
  };

  const handleSelectPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: false,
    });

    if (!result.canceled) {
      setSelectedMedia({ uri: result.assets[0].uri, type: 'image' });
      setVerificationResult(null);
    }
  };

  const handleVerify = async () => {
    if (!selectedMedia) {
      Alert.alert('No Media', 'Please select a photo or video first.');
      return;
    }

    setIsAnalyzing(true);
    setVerificationResult(null);

    try {
      console.log('🚀 Starting CNN verification...');
      
      // Run CNN verification with working service
      const result = await workingCNNVerification.verifyMedia(
        selectedMedia.uri,
        currentLocation
      );

      console.log('✅ Verification complete:', result);
      setVerificationResult(result);

      // If accepted, add to map
      if (result.accepted && result.mapData) {
        verifiedHazardMapService.addVerifiedHazard(result);
        
        Alert.alert(
          '✅ Verified and Added to Map',
          `Your ${result.hazard.type} report has been verified with ${(result.credibilityScore * 100).toFixed(1)}% credibility and added to the live map!`,
          [
            { text: 'View on Map', onPress: () => navigation.navigate('Map') },
            { text: 'OK' }
          ]
        );
      } else {
        Alert.alert(
          '❌ Verification Failed',
          `Media rejected:\n\n${result.rejectionReasons.join('\n')}`,
          [{ text: 'Try Again' }]
        );
      }

    } catch (error) {
      console.error('❌ Verification error:', error);
      
      let errorMessage = error.message || 'Unknown error occurred';
      let helpText = '';
      
      if (errorMessage.includes('API key')) {
        helpText = '\n\n💡 Solution:\n1. Create .env file\n2. Add: HUGGINGFACE_API_KEY=hf_your_key\n3. Restart app';
      } else if (errorMessage.includes('loading')) {
        helpText = '\n\n💡 Solution:\nWait 20 seconds and try again. Model is loading.';
      } else if (errorMessage.includes('Network')) {
        helpText = '\n\n💡 Solution:\nCheck your internet connection';
      }
      
      Alert.alert(
        '❌ CNN Verification Error',
        errorMessage + helpText,
        [
          { text: 'OK' },
          { text: 'View Logs', onPress: () => console.log('Full error:', error) }
        ]
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderVerificationResult = () => {
    if (!verificationResult) return null;

    const { accepted, credibilityScore, quality, hazard, rejectionReasons, error } = verificationResult;

    return (
      <View style={styles.resultContainer}>
        {/* Overall Status */}
        <View style={[
          styles.statusCard,
          { backgroundColor: accepted ? '#E8F5E9' : '#FFEBEE' }
        ]}>
          <Ionicons 
            name={accepted ? 'checkmark-circle' : 'close-circle'} 
            size={48} 
            color={accepted ? '#4CAF50' : '#F44336'} 
          />
          <Text style={[
            styles.statusText,
            { color: accepted ? '#4CAF50' : '#F44336' }
          ]}>
            {accepted ? 'CNN VERIFIED & ACCEPTED' : 'REJECTED'}
          </Text>
          <Text style={styles.credibilityText}>
            Credibility Score: {(credibilityScore * 100).toFixed(1)}%
          </Text>
          {error && (
            <Text style={[styles.credibilityText, { color: '#F44336', marginTop: 5 }]}>
              Error: {error}
            </Text>
          )}
        </View>

        {/* Detailed Results */}
        <View style={styles.detailsContainer}>
          {/* Quality */}
          {quality && (
            <View style={styles.detailCard}>
              <View style={styles.detailHeader}>
                <Ionicons name="image" size={24} color="#FF9800" />
                <Text style={styles.detailTitle}>Image Quality</Text>
              </View>
              <View style={styles.scoreRow}>
                <Text style={styles.scoreLabel}>Quality Score:</Text>
                <Text style={[
                  styles.scoreValue,
                  { color: quality.passed ? '#4CAF50' : '#F44336' }
                ]}>
                  {(quality.score * 100).toFixed(1)}%
                </Text>
              </View>
              <View style={styles.scoreRow}>
                <Text style={styles.scoreLabel}>Status:</Text>
                <Text style={styles.scoreValue}>
                  {quality.passed ? '✓ Passed' : '✗ Failed'}
                </Text>
              </View>
            </View>
          )}

          {/* Ocean Scene Validation */}
          {hazard && (
            <View style={styles.detailCard}>
              <View style={styles.detailHeader}>
                <Ionicons 
                  name={hazard.isOceanScene ? "water" : "close-circle"} 
                  size={24} 
                  color={hazard.isOceanScene ? "#00BCD4" : "#F44336"} 
                />
                <Text style={styles.detailTitle}>Ocean Scene Validation</Text>
              </View>
              <View style={styles.scoreRow}>
                <Text style={styles.scoreLabel}>Is Ocean Image:</Text>
                <Text style={[
                  styles.scoreValue,
                  { color: hazard.isOceanScene ? '#4CAF50' : '#F44336', fontWeight: 'bold' }
                ]}>
                  {hazard.isOceanScene ? '✓ YES' : '✗ NO'}
                </Text>
              </View>
              {!hazard.isOceanScene && (
                <Text style={[styles.verdictText, { color: '#F44336', fontWeight: 'bold' }]}>
                  ⚠️ Only ocean/water images are accepted!
                </Text>
              )}
            </View>
          )}

          {/* Hazard Detection */}
          {hazard && hazard.isOceanScene && (
            <View style={styles.detailCard}>
              <View style={styles.detailHeader}>
                <Ionicons name="warning" size={24} color="#F44336" />
                <Text style={styles.detailTitle}>Hazard Detection</Text>
              </View>
              <View style={styles.scoreRow}>
                <Text style={styles.scoreLabel}>Detected:</Text>
                <Text style={[
                  styles.scoreValue,
                  { color: hazard.detected ? '#F44336' : '#4CAF50' }
                ]}>
                  {hazard.detected ? 'YES' : 'NO'}
                </Text>
              </View>
              {hazard.detected && (
                <>
                  <View style={styles.scoreRow}>
                    <Text style={styles.scoreLabel}>Type:</Text>
                    <Text style={styles.scoreValue}>
                      {hazard.type.replace('_', ' ').toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.scoreRow}>
                    <Text style={styles.scoreLabel}>Severity:</Text>
                    <Text style={[
                      styles.scoreValue,
                      { color: getSeverityColor(hazard.severity) }
                    ]}>
                      {hazard.severity.toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.scoreRow}>
                    <Text style={styles.scoreLabel}>Accuracy:</Text>
                    <Text style={styles.scoreValue}>
                      {(hazard.accuracy * 100).toFixed(1)}%
                    </Text>
                  </View>
                  <Text style={styles.descriptionText}>{hazard.description}</Text>
                </>
              )}
            </View>
          )}

          {/* Rejection Reasons */}
          {!accepted && rejectionReasons.length > 0 && (
            <View style={styles.rejectionCard}>
              <Text style={styles.rejectionTitle}>❌ Rejection Reasons:</Text>
              {rejectionReasons.map((reason, index) => (
                <Text key={index} style={styles.rejectionReason}>
                  • {reason}
                </Text>
              ))}
            </View>
          )}
        </View>
      </View>
    );
  };

  const getSeverityColor = (severity) => {
    const colors = {
      'critical': '#D32F2F',
      'high': '#F57C00',
      'medium': '#FFA000',
      'low': '#FDD835',
      'safe': '#4CAF50'
    };
    return colors[severity] || '#9E9E9E';
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#2196F3', '#1976D2']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CNN Media Verification</Text>
        <Text style={styles.headerSubtitle}>
          AI-Powered Authenticity & Hazard Detection
        </Text>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Camera Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleTakePhoto}
            disabled={isAnalyzing}
          >
            <LinearGradient colors={['#4CAF50', '#45A049']} style={styles.buttonGradient}>
              <Ionicons name="camera" size={32} color="#fff" />
              <Text style={styles.buttonText}>Take Photo</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={handleSelectPhoto}
            disabled={isAnalyzing}
          >
            <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.buttonGradient}>
              <Ionicons name="images" size={32} color="#fff" />
              <Text style={styles.buttonText}>Select Photo</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Selected Media Preview */}
        {selectedMedia && (
          <View style={styles.previewContainer}>
            <Image source={{ uri: selectedMedia.uri }} style={styles.preview} />
            <TouchableOpacity
              style={styles.verifyButton}
              onPress={handleVerify}
              disabled={isAnalyzing}
            >
              <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.verifyGradient}>
                {isAnalyzing ? (
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.verifyText}>Analyzing with CNN...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="analytics" size={24} color="#fff" />
                    <Text style={styles.verifyText}>Verify with CNN</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Verification Result */}
        {renderVerificationResult()}

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color="#2196F3" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>How It Works</Text>
            <Text style={styles.infoText}>
              • CNN models check image authenticity{'\n'}
              • Quality analysis ensures clear images{'\n'}
              • Hazard detection with accuracy scores{'\n'}
              • Verified hazards appear on live map{'\n'}
              • Minimum 65% credibility required
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 20,
    paddingTop: 50,
    paddingBottom: 30,
  },
  backButton: {
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  content: {
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonGradient: {
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  previewContainer: {
    margin: 15,
  },
  preview: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 15,
  },
  verifyButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  verifyGradient: {
    flexDirection: 'row',
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  verifyText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultContainer: {
    margin: 15,
  },
  statusCard: {
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  statusText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  credibilityText: {
    fontSize: 18,
    color: '#666',
    marginTop: 5,
  },
  detailsContainer: {
    gap: 15,
  },
  detailCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scoreLabel: {
    fontSize: 14,
    color: '#666',
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  verdictText: {
    marginTop: 8,
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
  },
  descriptionText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  rejectionCard: {
    backgroundColor: '#FFEBEE',
    padding: 15,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  rejectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 10,
  },
  rejectionReason: {
    fontSize: 14,
    color: '#D32F2F',
    marginBottom: 5,
    lineHeight: 20,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    gap: 10,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 5,
  },
  infoText: {
    fontSize: 13,
    color: '#1565C0',
    lineHeight: 20,
  },
});
