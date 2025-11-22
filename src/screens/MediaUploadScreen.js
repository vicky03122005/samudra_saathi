import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Video } from 'expo-av';
import mediaUploadService from '../services/mediaUploadService';
import enhancedNotificationService from '../services/enhancedNotificationService';

const { width } = Dimensions.get('window');

const MediaUploadScreen = ({ navigation }) => {
  const [uploadHistory, setUploadHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [uploadStats, setUploadStats] = useState({});

  useEffect(() => {
    loadUploadHistory();
    loadUploadStats();
  }, []);

  const loadUploadHistory = () => {
    const history = mediaUploadService.getUploadHistory();
    setUploadHistory(history);
  };

  const loadUploadStats = () => {
    const stats = mediaUploadService.getUploadStats();
    setUploadStats(stats);
  };

  const handleCapturePhoto = async () => {
    try {
      setIsProcessing(true);
      const result = await mediaUploadService.capturePhoto();
      
      if (result) {
        setSelectedMedia(result);
        loadUploadHistory();
        loadUploadStats();
        
        // Send notification about processing result
        await enhancedNotificationService.sendMediaProcessingAlert(result);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture photo. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCaptureVideo = async () => {
    try {
      setIsProcessing(true);
      const result = await mediaUploadService.captureVideo();
      
      if (result) {
        setSelectedMedia(result);
        loadUploadHistory();
        loadUploadStats();
        
        // Send notification about processing result
        await enhancedNotificationService.sendMediaProcessingAlert(result);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture video. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectPhoto = async () => {
    try {
      setIsProcessing(true);
      const result = await mediaUploadService.selectPhoto();
      
      if (result) {
        setSelectedMedia(result);
        loadUploadHistory();
        loadUploadStats();
        
        // Send notification about processing result
        await enhancedNotificationService.sendMediaProcessingAlert(result);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select photo. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectVideo = async () => {
    try {
      setIsProcessing(true);
      const result = await mediaUploadService.selectVideo();
      
      if (result) {
        setSelectedMedia(result);
        loadUploadHistory();
        loadUploadStats();
        
        // Send notification about processing result
        await enhancedNotificationService.sendMediaProcessingAlert(result);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select video. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const showMediaOptions = () => {
    Alert.alert(
      'Upload Media',
      'Choose how you want to add media evidence of the ocean hazard:',
      [
        { text: 'Take Photo', onPress: handleCapturePhoto },
        { text: 'Record Video', onPress: handleCaptureVideo },
        { text: 'Select Photo', onPress: handleSelectPhoto },
        { text: 'Select Video', onPress: handleSelectVideo },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const MediaPreview = ({ media }) => {
    if (!media) return null;

    return (
      <View style={styles.mediaPreview}>
        <Text style={styles.previewTitle}>Latest Upload Analysis</Text>
        
        {/* Media Display */}
        <View style={styles.mediaContainer}>
          {media.type === 'image' ? (
            <Image source={{ uri: media.uri }} style={styles.mediaImage} />
          ) : (
            <Video
              source={{ uri: media.uri }}
              style={styles.mediaVideo}
              useNativeControls
              resizeMode="contain"
              shouldPlay={false}
            />
          )}
          
          {/* Status Overlay */}
          <View style={[
            styles.statusOverlay,
            { backgroundColor: media.is_accepted ? 'rgba(76, 175, 80, 0.9)' : 'rgba(244, 67, 54, 0.9)' }
          ]}>
            <Ionicons 
              name={media.is_accepted ? 'checkmark-circle' : 'close-circle'} 
              size={24} 
              color="#fff" 
            />
            <Text style={styles.statusText}>
              {media.is_accepted ? 'VERIFIED' : 'REJECTED'}
            </Text>
          </View>
        </View>

        {/* Analysis Results */}
        <View style={styles.analysisResults}>
          <View style={styles.analysisRow}>
            <Text style={styles.analysisLabel}>Credibility Score:</Text>
            <Text style={[
              styles.analysisValue,
              { color: media.credibility_score > 0.7 ? '#4CAF50' : media.credibility_score > 0.4 ? '#FF9800' : '#F44336' }
            ]}>
              {Math.round(media.credibility_score * 100)}%
            </Text>
          </View>

          <View style={styles.analysisRow}>
            <Text style={styles.analysisLabel}>Fake Probability:</Text>
            <Text style={[
              styles.analysisValue,
              { color: media.authenticity_analysis?.fake_probability > 0.7 ? '#F44336' : '#4CAF50' }
            ]}>
              {Math.round((media.authenticity_analysis?.fake_probability || 0) * 100)}%
            </Text>
          </View>

          <View style={styles.analysisRow}>
            <Text style={styles.analysisLabel}>Hazards Detected:</Text>
            <Text style={styles.analysisValue}>
              {media.hazard_analysis?.detections?.length || 0}
            </Text>
          </View>

          <View style={styles.analysisRow}>
            <Text style={styles.analysisLabel}>Quality Score:</Text>
            <Text style={styles.analysisValue}>
              {Math.round((media.authenticity_analysis?.quality_score || 0) * 100)}%
            </Text>
          </View>
        </View>

        {/* Hazard Detections */}
        {media.hazard_analysis?.detections?.length > 0 && (
          <View style={styles.hazardDetections}>
            <Text style={styles.detectionsTitle}>Detected Hazards:</Text>
            {media.hazard_analysis.detections.map((detection, index) => (
              <View key={index} style={styles.detectionItem}>
                <View style={styles.detectionHeader}>
                  <Text style={styles.detectionType}>
                    {detection.hazard_type.replace('_', ' ').toUpperCase()}
                  </Text>
                  <Text style={styles.detectionConfidence}>
                    {Math.round(detection.confidence * 100)}%
                  </Text>
                </View>
                <Text style={styles.detectionDescription}>
                  {detection.description}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const StatsCard = ({ title, value, subtitle, color, icon }) => (
    <View style={styles.statsCard}>
      <LinearGradient colors={[color, color + 'CC']} style={styles.statsGradient}>
        <Ionicons name={icon} size={24} color="#fff" />
        <Text style={styles.statsValue}>{value}</Text>
        <Text style={styles.statsTitle}>{title}</Text>
        {subtitle && <Text style={styles.statsSubtitle}>{subtitle}</Text>}
      </LinearGradient>
    </View>
  );

  const HistoryItem = ({ media, index }) => (
    <TouchableOpacity 
      style={styles.historyItem}
      onPress={() => setSelectedMedia(media)}
    >
      <View style={styles.historyPreview}>
        {media.type === 'image' ? (
          <Image source={{ uri: media.uri }} style={styles.historyImage} />
        ) : (
          <View style={styles.historyVideo}>
            <Ionicons name="play-circle" size={32} color="#2196F3" />
          </View>
        )}
      </View>
      
      <View style={styles.historyContent}>
        <View style={styles.historyHeader}>
          <Text style={styles.historyType}>
            {media.type.toUpperCase()}
          </Text>
          <View style={[
            styles.historyStatus,
            { backgroundColor: media.is_accepted ? '#4CAF50' : '#F44336' }
          ]}>
            <Text style={styles.historyStatusText}>
              {media.is_accepted ? 'VERIFIED' : 'REJECTED'}
            </Text>
          </View>
        </View>
        
        <Text style={styles.historyCredibility}>
          Credibility: {Math.round(media.credibility_score * 100)}%
        </Text>
        
        <Text style={styles.historyTime}>
          {new Date(media.timestamp).toLocaleString()}
        </Text>
        
        {media.hazard_analysis?.detections?.length > 0 && (
          <Text style={styles.historyHazards}>
            {media.hazard_analysis.detections.length} hazard(s) detected
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>AI Media Verification</Text>
          <TouchableOpacity onPress={() => enhancedNotificationService.testNotifications()}>
            <Ionicons name="notifications" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.headerSubtitle}>
          Upload photos/videos with AI fake detection
        </Text>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Upload Actions */}
        <View style={styles.uploadSection}>
          <Text style={styles.sectionTitle}>📸 Upload Media Evidence</Text>
          <Text style={styles.sectionSubtitle}>
            Capture or select photos/videos of ocean hazards for AI analysis
          </Text>
          
          <TouchableOpacity 
            style={styles.uploadButton}
            onPress={showMediaOptions}
            disabled={isProcessing}
          >
            <LinearGradient colors={['#4CAF50', '#45A049']} style={styles.uploadGradient}>
              {isProcessing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="camera" size={24} color="#fff" />
              )}
              <Text style={styles.uploadButtonText}>
                {isProcessing ? 'Processing...' : 'Upload Media'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.uploadOptions}>
            <TouchableOpacity style={styles.optionButton} onPress={handleCapturePhoto}>
              <Ionicons name="camera-outline" size={20} color="#2196F3" />
              <Text style={styles.optionText}>Take Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.optionButton} onPress={handleCaptureVideo}>
              <Ionicons name="videocam-outline" size={20} color="#2196F3" />
              <Text style={styles.optionText}>Record Video</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.optionButton} onPress={handleSelectPhoto}>
              <Ionicons name="image-outline" size={20} color="#2196F3" />
              <Text style={styles.optionText}>Gallery Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.optionButton} onPress={handleSelectVideo}>
              <Ionicons name="film-outline" size={20} color="#2196F3" />
              <Text style={styles.optionText}>Gallery Video</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>📊 Upload Statistics</Text>
          <View style={styles.statsGrid}>
            <StatsCard
              title="Total Uploads"
              value={uploadStats.total_uploads || 0}
              color="#2196F3"
              icon="cloud-upload-outline"
            />
            <StatsCard
              title="Verified"
              value={uploadStats.accepted_media || 0}
              subtitle={`${Math.round(uploadStats.acceptance_rate || 0)}%`}
              color="#4CAF50"
              icon="checkmark-circle-outline"
            />
            <StatsCard
              title="Rejected"
              value={uploadStats.rejected_media || 0}
              color="#F44336"
              icon="close-circle-outline"
            />
            <StatsCard
              title="Fake Detected"
              value={uploadStats.fake_detected || 0}
              subtitle={`${Math.round(uploadStats.fake_detection_rate || 0)}%`}
              color="#FF9800"
              icon="shield-outline"
            />
          </View>
        </View>

        {/* Latest Upload Preview */}
        {selectedMedia && <MediaPreview media={selectedMedia} />}

        {/* Upload History */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>📋 Upload History</Text>
          {uploadHistory.length > 0 ? (
            uploadHistory.slice(0, 10).map((media, index) => (
              <HistoryItem key={media.id} media={media} index={index} />
            ))
          ) : (
            <View style={styles.emptyHistory}>
              <Ionicons name="image-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No uploads yet</Text>
              <Text style={styles.emptySubtext}>
                Start by uploading photos or videos of ocean hazards
              </Text>
            </View>
          )}
        </View>

        {/* AI Detection Info */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>🤖 AI Detection Features</Text>
          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Ionicons name="eye-outline" size={20} color="#2196F3" />
              <Text style={styles.featureText}>Hazard Recognition (Oil spills, plastic pollution, algal blooms)</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#4CAF50" />
              <Text style={styles.featureText}>Fake Detection (Deepfakes, manipulated content)</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="location-outline" size={20} color="#FF9800" />
              <Text style={styles.featureText}>Location Verification (GPS metadata analysis)</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="analytics-outline" size={20} color="#9C27B0" />
              <Text style={styles.featureText}>Quality Assessment (Resolution, compression, authenticity)</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  uploadSection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    marginBottom: 0,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  uploadButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
  },
  uploadGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  uploadOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
    width: '48.5%',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  optionText: {
    fontSize: 13,
    color: '#2196F3',
    marginLeft: 8,
    fontWeight: '600',
  },
  statsSection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 15,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  statsCard: {
    width: '48%',
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    minHeight: 120,
  },
  statsGradient: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  statsValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
    marginBottom: 4,
  },
  statsTitle: {
    fontSize: 13,
    color: '#fff',
    marginTop: 2,
    textAlign: 'center',
    fontWeight: '500',
  },
  statsSubtitle: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
    textAlign: 'center',
  },
  mediaPreview: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 15,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  mediaContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  mediaImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  mediaVideo: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  statusOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  analysisResults: {
    marginBottom: 20,
  },
  analysisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  analysisLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  analysisValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  hazardDetections: {
    marginTop: 10,
  },
  detectionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  detectionItem: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  detectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  detectionType: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  detectionConfidence: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  detectionDescription: {
    fontSize: 12,
    color: '#666',
  },
  historySection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 15,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    marginBottom: 100,
  },
  historyItem: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  historyPreview: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 12,
  },
  historyImage: {
    width: '100%',
    height: '100%',
  },
  historyVideo: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyContent: {
    flex: 1,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  historyType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  historyStatus: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  historyStatusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  historyCredibility: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  historyTime: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  historyHazards: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '500',
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginTop: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginTop: 5,
  },
  infoSection: {
    backgroundColor: '#fff',
    margin: 15,
    marginTop: 0,
    marginBottom: 30,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  featureList: {
    marginTop: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    flex: 1,
  },
});

export default MediaUploadScreen;
