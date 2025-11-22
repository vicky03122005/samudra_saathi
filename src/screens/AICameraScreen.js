/**
 * AI Camera Screen - Real-time Ocean Hazard Detection
 * Integrates with Hugging Face ocean_hazard model
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import hazardClassifier from '../services/hazardClassifier';

const { width } = Dimensions.get('window');

export default function AICameraScreen({ navigation }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Request camera permissions on mount
  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    const libraryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (cameraPermission.status !== 'granted' || libraryPermission.status !== 'granted') {
      Alert.alert(
        'Permissions Required',
        'Camera and photo library access are required for hazard detection.',
        [{ text: 'OK' }]
      );
    }
  };

  // Capture photo with camera
  const capturePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.9,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        setResult(null);
        setError(null);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to capture photo');
    }
  };

  // Select photo from gallery
  const selectPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.9,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        setResult(null);
        setError(null);
      }
    } catch (error) {
      console.error('Gallery error:', error);
      Alert.alert('Error', 'Failed to select photo');
    }
  };

  // Analyze hazard using Hugging Face model
  const analyzeHazard = async () => {
    if (!selectedImage) {
      Alert.alert('No Image', 'Please capture or select an image first');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      // Call Hugging Face hazard classifier
      const classificationResult = await hazardClassifier.classifyHazardImage(selectedImage);

      if (classificationResult.success) {
        setResult(classificationResult);
        
        // Show alert for critical hazards
        if (classificationResult.primary_hazard.severity === 'critical') {
          Alert.alert(
            '🚨 CRITICAL HAZARD DETECTED',
            classificationResult.primary_hazard.description,
            [{ text: 'OK', style: 'destructive' }]
          );
        }
      } else {
        setError(classificationResult.error || 'Analysis failed');
      }

    } catch (err) {
      console.error('Analysis error:', err);
      setError('Failed to analyze image. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Get severity color
  const getSeverityColor = (severity) => {
    const colors = {
      critical: '#F44336',
      high: '#FF9800',
      medium: '#FFC107',
      low: '#4CAF50',
      safe: '#4CAF50'
    };
    return colors[severity] || '#757575';
  };

  // Get severity icon
  const getSeverityIcon = (severity) => {
    const icons = {
      critical: 'alert-circle',
      high: 'warning',
      medium: 'information-circle',
      low: 'checkmark-circle',
      safe: 'shield-checkmark'
    };
    return icons[severity] || 'help-circle';
  };

  // Render result card
  const renderResultCard = () => {
    if (!result || !result.success) return null;

    const { primary_hazard, risk_score, is_safe, all_predictions } = result;
    const severityColor = getSeverityColor(primary_hazard.severity);
    const severityIcon = getSeverityIcon(primary_hazard.severity);

    return (
      <View style={styles.resultCard}>
        {/* Status Header */}
        <View style={[styles.statusHeader, { backgroundColor: severityColor }]}>
          <Ionicons name={severityIcon} size={32} color="#fff" />
          <Text style={styles.statusText}>
            {is_safe ? '✅ SAFE CONDITIONS' : '⚠️ HAZARD DETECTED'}
          </Text>
        </View>

        {/* Primary Hazard */}
        <View style={styles.resultContent}>
          <Text style={styles.resultTitle}>Primary Detection</Text>
          
          <View style={styles.hazardInfo}>
            <Text style={styles.hazardType}>
              {primary_hazard.type.toUpperCase().replace('_', ' ')}
            </Text>
            <View style={styles.confidenceBadge}>
              <Text style={styles.confidenceText}>
                {primary_hazard.confidence}% Confidence
              </Text>
            </View>
          </View>

          <Text style={styles.description}>{primary_hazard.description}</Text>

          {/* Risk Score */}
          <View style={styles.riskScoreContainer}>
            <Text style={styles.riskLabel}>Risk Score</Text>
            <View style={styles.riskBar}>
              <View 
                style={[
                  styles.riskFill, 
                  { width: `${risk_score}%`, backgroundColor: severityColor }
                ]} 
              />
            </View>
            <Text style={[styles.riskValue, { color: severityColor }]}>
              {risk_score}/100
            </Text>
          </View>

          {/* Recommendations */}
          <View style={styles.recommendationsSection}>
            <Text style={styles.sectionTitle}>Safety Recommendations</Text>
            {primary_hazard.recommendations.map((rec, index) => (
              <View key={index} style={styles.recommendationItem}>
                <Ionicons name="checkmark-circle" size={16} color={severityColor} />
                <Text style={styles.recommendationText}>{rec}</Text>
              </View>
            ))}
          </View>

          {/* All Predictions */}
          {all_predictions && all_predictions.length > 1 && (
            <View style={styles.allPredictionsSection}>
              <Text style={styles.sectionTitle}>Other Detections</Text>
              {all_predictions.slice(1).map((pred, index) => (
                <View key={index} style={styles.predictionRow}>
                  <Text style={styles.predictionLabel}>{pred.label}</Text>
                  <Text style={styles.predictionConfidence}>{pred.confidence}%</Text>
                </View>
              ))}
            </View>
          )}

          {/* Model Info */}
          <Text style={styles.modelInfo}>
            Analyzed by: {result.model}
          </Text>
        </View>
      </View>
    );
  };

  // Render error message
  const renderError = () => {
    if (!error) return null;

    return (
      <View style={styles.errorCard}>
        <Ionicons name="alert-circle" size={48} color="#F44336" />
        <Text style={styles.errorTitle}>Analysis Failed</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        
        {error.includes('API key') && (
          <View style={styles.errorHelp}>
            <Text style={styles.errorHelpText}>
              Please configure your Hugging Face API key in the .env file
            </Text>
          </View>
        )}
        
        {error.includes('internet') && (
          <View style={styles.errorHelp}>
            <Text style={styles.errorHelpText}>
              Check your internet connection and try again
            </Text>
          </View>
        )}

        <TouchableOpacity 
          style={styles.retryButton}
          onPress={analyzeHazard}
        >
          <Text style={styles.retryButtonText}>Retry Analysis</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Hazard Detection</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Camera/Gallery Buttons */}
        <View style={styles.captureSection}>
          <TouchableOpacity style={styles.captureButton} onPress={capturePhoto}>
            <LinearGradient colors={['#4CAF50', '#45A049']} style={styles.captureGradient}>
              <Ionicons name="camera" size={32} color="#fff" />
              <Text style={styles.captureButtonText}>Take Photo</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.captureButton} onPress={selectPhoto}>
            <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.captureGradient}>
              <Ionicons name="images" size={32} color="#fff" />
              <Text style={styles.captureButtonText}>Select Photo</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Selected Image Preview */}
        {selectedImage && (
          <View style={styles.imagePreview}>
            <Image source={{ uri: selectedImage }} style={styles.previewImage} />
            
            {/* Analyze Button */}
            <TouchableOpacity
              style={styles.analyzeButton}
              onPress={analyzeHazard}
              disabled={analyzing}
            >
              <LinearGradient
                colors={analyzing ? ['#9E9E9E', '#757575'] : ['#FF9800', '#F57C00']}
                style={styles.analyzeGradient}
              >
                {analyzing ? (
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.analyzeButtonText}>Analyzing...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="scan" size={24} color="#fff" />
                    <Text style={styles.analyzeButtonText}>Analyze Hazard</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Loading Indicator */}
        {analyzing && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Analyzing image with AI...</Text>
            <Text style={styles.loadingSubtext}>This may take a few seconds</Text>
          </View>
        )}

        {/* Results */}
        {renderResultCard()}
        
        {/* Error */}
        {renderError()}

        {/* Info Section */}
        {!selectedImage && !result && (
          <View style={styles.infoSection}>
            <Ionicons name="information-circle-outline" size={64} color="#2196F3" />
            <Text style={styles.infoTitle}>AI-Powered Ocean Safety</Text>
            <Text style={styles.infoText}>
              Capture or select an image of ocean conditions to detect potential hazards using advanced AI technology.
            </Text>
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
                <Text style={styles.featureText}>Real-time hazard detection</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="analytics" size={20} color="#2196F3" />
                <Text style={styles.featureText}>AI confidence scoring</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="alert-circle" size={20} color="#FF9800" />
                <Text style={styles.featureText}>Safety recommendations</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  captureSection: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
  },
  captureButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  captureGradient: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  imagePreview: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 3,
  },
  previewImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  analyzeButton: {
    borderRadius: 12,
    overflow: 'hidden',
    margin: 15,
  },
  analyzeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 10,
  },
  analyzeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  resultCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 10,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  resultContent: {
    padding: 20,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 10,
  },
  hazardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  hazardType: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  confidenceBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2196F3',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 20,
  },
  riskScoreContainer: {
    marginBottom: 20,
  },
  riskLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  riskBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  riskFill: {
    height: '100%',
    borderRadius: 4,
  },
  riskValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  recommendationsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  allPredictionsSection: {
    marginBottom: 15,
  },
  predictionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  predictionLabel: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
  },
  predictionConfidence: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  modelInfo: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
  },
  errorCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 30,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F44336',
    marginTop: 15,
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  errorHelp: {
    backgroundColor: '#FFF3CD',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  errorHelpText: {
    fontSize: 13,
    color: '#856404',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  infoSection: {
    alignItems: 'center',
    padding: 40,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  featuresList: {
    width: '100%',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    gap: 10,
  },
  featureText: {
    fontSize: 14,
    color: '#666',
  },
});
