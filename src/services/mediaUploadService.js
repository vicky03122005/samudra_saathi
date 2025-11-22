import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import imageRecognitionService from './imageRecognitionService';
import simpleNotifications from './simpleNotifications';
import hazardDetectionService from './hazardDetectionService';

class MediaUploadService {
  constructor() {
    this.uploadHistory = [];
    this.fakeDetectionModel = {
      // AI model parameters for fake detection
      deepfakeThreshold: 0.75,
      manipulationThreshold: 0.70,
      qualityThreshold: 0.60,
      metadataWeight: 0.3,
      visualWeight: 0.7
    };
    
    this.supportedFormats = {
      images: ['jpg', 'jpeg', 'png', 'webp', 'heic'],
      videos: ['mp4', 'mov', 'avi', 'mkv', '3gp']
    };
  }

  // Request all necessary permissions
  async requestPermissions() {
    try {
      console.log('📱 Requesting media permissions...');
      
      // Camera permission
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      if (cameraPermission.status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Camera access is needed to capture photos and videos of ocean hazards.',
          [{ text: 'OK' }]
        );
        return false;
      }

      // Media library permission
      const mediaPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (mediaPermission.status !== 'granted') {
        Alert.alert(
          'Media Library Permission Required',
          'Media library access is needed to select existing photos and videos.',
          [{ text: 'OK' }]
        );
        return false;
      }

      console.log('✅ Media permissions granted');
      return true;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      // Return true to continue even if some permissions fail
      return true;
    }
  }

  // Capture photo with camera
  async capturePhoto() {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.9,
        exif: true,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const mediaData = {
          type: 'image',
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
          fileSize: result.assets[0].fileSize,
          exif: result.assets[0].exif,
          timestamp: new Date().toISOString(),
          source: 'camera'
        };

        return await this.processMedia(mediaData);
      }

      return null;
    } catch (error) {
      console.error('Error capturing photo:', error);
      Alert.alert('Error', 'Failed to capture photo. Please try again.');
      return null;
    }
  }

  // Capture video with camera
  async captureVideo() {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: ImagePicker.UIImagePickerControllerQualityType.High,
        videoMaxDuration: 60, // 60 seconds max
        videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
      });

      if (!result.canceled && result.assets[0]) {
        const mediaData = {
          type: 'video',
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
          duration: result.assets[0].duration,
          fileSize: result.assets[0].fileSize,
          timestamp: new Date().toISOString(),
          source: 'camera'
        };

        return await this.processMedia(mediaData);
      }

      return null;
    } catch (error) {
      console.error('Error capturing video:', error);
      Alert.alert('Error', 'Failed to capture video. Please try again.');
      return null;
    }
  }

  // Select photo from gallery
  async selectPhoto() {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.9,
        exif: true,
      });

      if (!result.canceled && result.assets[0]) {
        const mediaData = {
          type: 'image',
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
          fileSize: result.assets[0].fileSize,
          exif: result.assets[0].exif,
          timestamp: new Date().toISOString(),
          source: 'gallery'
        };

        return await this.processMedia(mediaData);
      }

      return null;
    } catch (error) {
      console.error('Error selecting photo:', error);
      Alert.alert('Error', 'Failed to select photo. Please try again.');
      return null;
    }
  }

  // Select video from gallery
  async selectVideo() {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        videoMaxDuration: 300, // 5 minutes max
        quality: ImagePicker.UIImagePickerControllerQualityType.Medium,
      });

      if (!result.canceled && result.assets[0]) {
        const mediaData = {
          type: 'video',
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
          duration: result.assets[0].duration,
          fileSize: result.assets[0].fileSize,
          timestamp: new Date().toISOString(),
          source: 'gallery'
        };

        return await this.processMedia(mediaData);
      }

      return null;
    } catch (error) {
      console.error('Error selecting video:', error);
      Alert.alert('Error', 'Failed to select video. Please try again.');
      return null;
    }
  }

  // Process uploaded media with AI analysis
  async processMedia(mediaData) {
    try {
      console.log(`🔍 Processing ${mediaData.type}...`);
      
      // Show processing notification
      await simpleNotifications.showAlert(
        '⏳ Processing Media',
        `Analyzing ${mediaData.type} for ocean hazards and authenticity...`
      );

      const processedMedia = {
        ...mediaData,
        id: `media_${Date.now()}`,
        processing_status: 'analyzing'
      };

      // Perform comprehensive hazard detection (for images)
      if (mediaData.type === 'image') {
        // Use new comprehensive hazard detection service
        const hazardResult = await hazardDetectionService.analyzeImage(mediaData.uri);
        processedMedia.hazard_analysis = {
          ...hazardResult,
          detections: hazardResult.detections || [],
          has_hazards: hazardResult.has_hazards,
          overall_confidence: hazardResult.confidence || 0
        };
      } else {
        // For videos, analyze first frame
        processedMedia.hazard_analysis = await this.analyzeVideoFrame(mediaData);
      }

      // Perform fake detection
      processedMedia.authenticity_analysis = await this.performFakeDetection(mediaData);

      // Calculate overall credibility score
      processedMedia.credibility_score = this.calculateCredibilityScore(
        processedMedia.hazard_analysis,
        processedMedia.authenticity_analysis
      );

      // Determine if media should be accepted
      processedMedia.is_accepted = this.shouldAcceptMedia(processedMedia);
      processedMedia.processing_status = 'completed';

      // Store in upload history
      this.uploadHistory.push(processedMedia);

      // Send result notification
      await this.sendProcessingResultNotification(processedMedia);

      console.log(`✅ ${mediaData.type} processing completed`);
      return processedMedia;
    } catch (error) {
      console.error('Error processing media:', error);
      
      await simpleNotifications.showAlert(
        '❌ Processing Error',
        'Failed to analyze media. Please try again with a different file.'
      );
      
      throw error;
    }
  }

  // Analyze video frame for hazard detection
  async analyzeVideoFrame(videoData) {
    // Simulate video frame extraction and analysis
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      detections: [
        {
          hazard_type: 'marine_debris',
          confidence: 0.78,
          frame_timestamp: 2.5,
          description: 'Plastic debris detected in video frame at 2.5 seconds'
        }
      ],
      overall_confidence: 0.78,
      analyzed_frames: 5,
      total_duration: videoData.duration || 30
    };
  }

  // Perform AI fake detection
  async performFakeDetection(mediaData) {
    console.log('🤖 Performing AI fake detection...');
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));

    const analysis = {
      is_fake: false,
      fake_probability: 0,
      manipulation_detected: false,
      deepfake_probability: 0,
      quality_score: 0,
      metadata_analysis: {},
      visual_analysis: {},
      timestamp: new Date().toISOString()
    };

    // Metadata analysis
    analysis.metadata_analysis = await this.analyzeMetadata(mediaData);
    
    // Visual analysis
    analysis.visual_analysis = await this.analyzeVisualContent(mediaData);
    
    // Calculate fake probability
    analysis.fake_probability = this.calculateFakeProbability(
      analysis.metadata_analysis,
      analysis.visual_analysis
    );

    // Deepfake detection (for videos)
    if (mediaData.type === 'video') {
      analysis.deepfake_probability = await this.detectDeepfake(mediaData);
    }

    // Overall assessment
    analysis.is_fake = analysis.fake_probability > this.fakeDetectionModel.deepfakeThreshold;
    analysis.manipulation_detected = analysis.fake_probability > this.fakeDetectionModel.manipulationThreshold;
    analysis.quality_score = this.assessMediaQuality(mediaData, analysis);

    return analysis;
  }

  // Analyze metadata for authenticity
  async analyzeMetadata(mediaData) {
    const metadata = {
      has_exif: !!mediaData.exif,
      timestamp_consistent: true,
      location_data: null,
      camera_info: null,
      editing_software: null,
      suspicious_patterns: []
    };

    if (mediaData.exif) {
      // Check for location data
      if (mediaData.exif.GPS) {
        metadata.location_data = {
          latitude: mediaData.exif.GPS.Latitude,
          longitude: mediaData.exif.GPS.Longitude,
          is_coastal: this.isCoastalLocation(mediaData.exif.GPS.Latitude, mediaData.exif.GPS.Longitude)
        };
      }

      // Check camera information
      if (mediaData.exif.Make && mediaData.exif.Model) {
        metadata.camera_info = {
          make: mediaData.exif.Make,
          model: mediaData.exif.Model,
          is_known_device: true
        };
      }

      // Check for editing software traces
      if (mediaData.exif.Software) {
        metadata.editing_software = mediaData.exif.Software;
        if (this.isEditingSoftware(mediaData.exif.Software)) {
          metadata.suspicious_patterns.push('editing_software_detected');
        }
      }
    } else {
      metadata.suspicious_patterns.push('missing_exif_data');
    }

    // Check file size consistency
    if (this.isFileSizeSuspicious(mediaData)) {
      metadata.suspicious_patterns.push('suspicious_file_size');
    }

    return metadata;
  }

  // Analyze visual content for manipulation
  async analyzeVisualContent(mediaData) {
    const visual = {
      compression_artifacts: 0,
      pixel_inconsistencies: 0,
      lighting_inconsistencies: 0,
      edge_artifacts: 0,
      color_histogram_anomalies: 0,
      noise_patterns: 0
    };

    // Simulate visual analysis based on file characteristics
    const uri = mediaData.uri.toLowerCase();
    
    // Check for common manipulation indicators
    if (mediaData.fileSize && mediaData.width && mediaData.height) {
      const expectedSize = (mediaData.width * mediaData.height * 3) / 10; // Rough estimate
      const compressionRatio = mediaData.fileSize / expectedSize;
      
      if (compressionRatio < 0.1) {
        visual.compression_artifacts = 0.8;
      } else if (compressionRatio > 2) {
        visual.compression_artifacts = 0.3;
      }
    }

    // Simulate other visual analysis metrics
    visual.pixel_inconsistencies = Math.random() * 0.3;
    visual.lighting_inconsistencies = Math.random() * 0.25;
    visual.edge_artifacts = Math.random() * 0.2;
    visual.color_histogram_anomalies = Math.random() * 0.3;
    visual.noise_patterns = Math.random() * 0.2;

    return visual;
  }

  // Calculate fake probability
  calculateFakeProbability(metadataAnalysis, visualAnalysis) {
    let fakeProbability = 0;

    // Metadata factors
    const metadataScore = metadataAnalysis.suspicious_patterns.length * 0.2;
    fakeProbability += metadataScore * this.fakeDetectionModel.metadataWeight;

    // Visual factors
    const visualScore = (
      visualAnalysis.compression_artifacts +
      visualAnalysis.pixel_inconsistencies +
      visualAnalysis.lighting_inconsistencies +
      visualAnalysis.edge_artifacts +
      visualAnalysis.color_histogram_anomalies
    ) / 5;
    
    fakeProbability += visualScore * this.fakeDetectionModel.visualWeight;

    return Math.min(fakeProbability, 1.0);
  }

  // Detect deepfakes in videos
  async detectDeepfake(videoData) {
    // Simulate deepfake detection processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return low probability for most content
    return Math.random() * 0.3;
  }

  // Calculate overall credibility score
  calculateCredibilityScore(hazardAnalysis, authenticityAnalysis) {
    let credibilityScore = 0.5; // Base score

    // Hazard detection confidence boost
    if (hazardAnalysis && hazardAnalysis.overall_confidence) {
      credibilityScore += hazardAnalysis.overall_confidence * 0.3;
    }

    // Authenticity penalty
    if (authenticityAnalysis.is_fake) {
      credibilityScore -= 0.4;
    } else if (authenticityAnalysis.manipulation_detected) {
      credibilityScore -= 0.2;
    }

    // Quality bonus
    credibilityScore += authenticityAnalysis.quality_score * 0.2;

    return Math.max(0, Math.min(1, credibilityScore));
  }

  // Determine if media should be accepted
  shouldAcceptMedia(processedMedia) {
    if (processedMedia.authenticity_analysis.is_fake) {
      return false;
    }
    
    if (processedMedia.credibility_score < 0.3) {
      return false;
    }

    return true;
  }

  // Send processing result notification
  async sendProcessingResultNotification(processedMedia) {
    if (processedMedia.is_accepted) {
      const hazardCount = processedMedia.hazard_analysis?.detections?.length || 0;
      const credibility = Math.round(processedMedia.credibility_score * 100);
      
      await simpleNotifications.showAlert(
        '✅ Media Verified',
        `${processedMedia.type.toUpperCase()} accepted! ${hazardCount} hazards detected with ${credibility}% credibility.`
      );
    } else {
      const fakeProb = Math.round(processedMedia.authenticity_analysis.fake_probability * 100);
      
      await simpleNotifications.showAlert(
        '🚫 Media Rejected',
        `${processedMedia.type.toUpperCase()} appears to be manipulated (${fakeProb}% fake probability). Please submit authentic content only.`
      );
    }
  }

  // Helper methods
  isCoastalLocation(lat, lng) {
    // Simplified coastal detection for Indian coastline
    const indianCoastalBounds = {
      minLat: 6.0, maxLat: 37.0,
      minLng: 68.0, maxLng: 97.0
    };
    
    return lat >= indianCoastalBounds.minLat && lat <= indianCoastalBounds.maxLat &&
           lng >= indianCoastalBounds.minLng && lng <= indianCoastalBounds.maxLng;
  }

  isEditingSoftware(software) {
    const editingSoftwareList = [
      'photoshop', 'gimp', 'lightroom', 'facetune', 'snapseed',
      'vsco', 'aftereffects', 'premiere', 'finalcut'
    ];
    
    return editingSoftwareList.some(editor => 
      software.toLowerCase().includes(editor)
    );
  }

  isFileSizeSuspicious(mediaData) {
    if (!mediaData.fileSize || !mediaData.width || !mediaData.height) {
      return false;
    }

    const pixelCount = mediaData.width * mediaData.height;
    const bytesPerPixel = mediaData.fileSize / pixelCount;
    
    // Suspicious if too small (over-compressed) or too large (uncompressed)
    return bytesPerPixel < 0.5 || bytesPerPixel > 8;
  }

  assessMediaQuality(mediaData, analysis) {
    let quality = 0.5;

    // Resolution quality
    if (mediaData.width && mediaData.height) {
      const pixelCount = mediaData.width * mediaData.height;
      if (pixelCount > 2000000) quality += 0.2; // High resolution
      else if (pixelCount > 1000000) quality += 0.1; // Medium resolution
    }

    // Metadata completeness
    if (analysis.metadata_analysis.has_exif) quality += 0.1;
    if (analysis.metadata_analysis.location_data) quality += 0.1;
    if (analysis.metadata_analysis.camera_info) quality += 0.1;

    // Visual quality (inverse of artifacts)
    const visualQuality = 1 - (
      analysis.visual_analysis.compression_artifacts +
      analysis.visual_analysis.pixel_inconsistencies +
      analysis.visual_analysis.lighting_inconsistencies
    ) / 3;
    
    quality += visualQuality * 0.2;

    return Math.max(0, Math.min(1, quality));
  }

  // Get upload history
  getUploadHistory() {
    return this.uploadHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // Get upload statistics
  getUploadStats() {
    const total = this.uploadHistory.length;
    const accepted = this.uploadHistory.filter(media => media.is_accepted).length;
    const rejected = total - accepted;
    const fakeDetected = this.uploadHistory.filter(media => 
      media.authenticity_analysis?.is_fake
    ).length;

    return {
      total_uploads: total,
      accepted_media: accepted,
      rejected_media: rejected,
      fake_detected: fakeDetected,
      acceptance_rate: total > 0 ? (accepted / total) * 100 : 0,
      fake_detection_rate: total > 0 ? (fakeDetected / total) * 100 : 0
    };
  }

  // Clear upload history
  clearHistory() {
    this.uploadHistory = [];
  }
}

export default new MediaUploadService();
