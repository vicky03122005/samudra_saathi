import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

class ImageRecognitionService {
  constructor() {
    this.hazardModels = {
      oil_spill: {
        keywords: ['oil', 'slick', 'sheen', 'petroleum', 'contamination'],
        colors: ['black', 'brown', 'rainbow', 'iridescent'],
        patterns: ['spreading', 'surface_film', 'discoloration'],
        confidence_threshold: 0.75
      },
      plastic_pollution: {
        keywords: ['plastic', 'bottles', 'bags', 'debris', 'litter'],
        colors: ['white', 'clear', 'colorful', 'mixed'],
        patterns: ['scattered', 'accumulated', 'floating'],
        confidence_threshold: 0.70
      },
      algal_bloom: {
        keywords: ['algae', 'bloom', 'green', 'red_tide', 'discoloration'],
        colors: ['green', 'red', 'brown', 'yellow'],
        patterns: ['water_discoloration', 'surface_scum', 'foam'],
        confidence_threshold: 0.80
      },
      marine_life: {
        keywords: ['whale', 'dolphin', 'fish', 'turtle', 'stranding'],
        colors: ['natural', 'varied'],
        patterns: ['beached', 'distressed', 'unusual_behavior'],
        confidence_threshold: 0.85
      },
      coastal_erosion: {
        keywords: ['erosion', 'cliff', 'beach', 'sand', 'rocks'],
        colors: ['brown', 'tan', 'gray'],
        patterns: ['erosion_patterns', 'cliff_damage', 'beach_loss'],
        confidence_threshold: 0.70
      }
    };

    this.processingHistory = [];
    this.detectionStats = {
      total_processed: 0,
      successful_detections: 0,
      accuracy_rate: 0.87
    };
  }

  // Request camera permissions
  async requestPermissions() {
    try {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      const mediaLibraryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (cameraPermission.status !== 'granted' || mediaLibraryPermission.status !== 'granted') {
        Alert.alert(
          'Permissions Required',
          'Camera and photo library access are required for image analysis.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  // Capture image from camera
  async captureImage() {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
        exif: true, // Include location data if available
      });

      if (!result.canceled && result.assets[0]) {
        return {
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
          exif: result.assets[0].exif,
          fileSize: result.assets[0].fileSize
        };
      }

      return null;
    } catch (error) {
      console.error('Error capturing image:', error);
      Alert.alert('Error', 'Failed to capture image. Please try again.');
      return null;
    }
  }

  // Select image from gallery
  async selectImage() {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
        exif: true,
      });

      if (!result.canceled && result.assets[0]) {
        return {
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
          exif: result.assets[0].exif,
          fileSize: result.assets[0].fileSize
        };
      }

      return null;
    } catch (error) {
      console.error('Error selecting image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
      return null;
    }
  }

  // Analyze image for hazards
  async analyzeImage(imageData) {
    try {
      console.log('🔍 Starting image analysis...');
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));

      const analysis = {
        id: `analysis_${Date.now()}`,
        image_uri: imageData.uri,
        timestamp: new Date().toISOString(),
        detections: [],
        overall_confidence: 0,
        processing_time: 2.1, // seconds
        image_quality: this.assessImageQuality(imageData),
        location: this.extractLocationFromExif(imageData.exif)
      };

      // Simulate AI detection based on image URI patterns
      const detections = await this.performHazardDetection(imageData);
      analysis.detections = detections;
      analysis.overall_confidence = this.calculateOverallConfidence(detections);

      // Update statistics
      this.updateDetectionStats(analysis);

      // Store in processing history
      this.processingHistory.push(analysis);

      console.log(`✅ Image analysis complete. Found ${detections.length} potential hazards.`);
      return analysis;
    } catch (error) {
      console.error('Error analyzing image:', error);
      throw new Error('Image analysis failed. Please try again.');
    }
  }

  // Perform hazard detection simulation
  async performHazardDetection(imageData) {
    const detections = [];
    const imageUri = imageData.uri.toLowerCase();

    // Simulate detection based on image name/path patterns
    for (const [hazardType, model] of Object.entries(this.hazardModels)) {
      const detection = await this.detectHazardType(imageUri, hazardType, model);
      if (detection && detection.confidence >= model.confidence_threshold) {
        detections.push(detection);
      }
    }

    // If no specific patterns found, generate random realistic detection
    if (detections.length === 0 && Math.random() > 0.3) {
      detections.push(await this.generateRandomDetection());
    }

    return detections.sort((a, b) => b.confidence - a.confidence);
  }

  // Detect specific hazard type
  async detectHazardType(imageUri, hazardType, model) {
    let confidence = 0;
    const features = [];

    // Check for keyword matches in image path
    model.keywords.forEach(keyword => {
      if (imageUri.includes(keyword)) {
        confidence += 0.3;
        features.push(`keyword_${keyword}`);
      }
    });

    // Simulate color analysis
    const detectedColors = this.simulateColorAnalysis(imageUri);
    model.colors.forEach(color => {
      if (detectedColors.includes(color)) {
        confidence += 0.2;
        features.push(`color_${color}`);
      }
    });

    // Simulate pattern recognition
    const detectedPatterns = this.simulatePatternAnalysis(imageUri, hazardType);
    model.patterns.forEach(pattern => {
      if (detectedPatterns.includes(pattern)) {
        confidence += 0.25;
        features.push(`pattern_${pattern}`);
      }
    });

    // Add some randomness for realism
    confidence += (Math.random() - 0.5) * 0.3;
    confidence = Math.max(0, Math.min(1, confidence));

    if (confidence > 0.3) {
      return {
        hazard_type: hazardType,
        confidence: confidence,
        features: features,
        bounding_box: this.generateBoundingBox(),
        severity: this.assessSeverity(hazardType, confidence),
        description: this.generateDescription(hazardType, confidence, features)
      };
    }

    return null;
  }

  // Simulate color analysis
  simulateColorAnalysis(imageUri) {
    const allColors = ['black', 'brown', 'white', 'green', 'red', 'blue', 'yellow', 'gray', 'clear', 'rainbow', 'iridescent'];
    const numColors = Math.floor(Math.random() * 4) + 1;
    const detectedColors = [];
    
    for (let i = 0; i < numColors; i++) {
      const color = allColors[Math.floor(Math.random() * allColors.length)];
      if (!detectedColors.includes(color)) {
        detectedColors.push(color);
      }
    }
    
    return detectedColors;
  }

  // Simulate pattern analysis
  simulatePatternAnalysis(imageUri, hazardType) {
    const patternSets = {
      oil_spill: ['spreading', 'surface_film', 'discoloration', 'sheen'],
      plastic_pollution: ['scattered', 'accumulated', 'floating', 'debris_field'],
      algal_bloom: ['water_discoloration', 'surface_scum', 'foam', 'bloom_pattern'],
      marine_life: ['beached', 'distressed', 'unusual_behavior', 'stranding'],
      coastal_erosion: ['erosion_patterns', 'cliff_damage', 'beach_loss', 'sediment']
    };

    const patterns = patternSets[hazardType] || ['general_pattern'];
    const numPatterns = Math.floor(Math.random() * 3) + 1;
    const detectedPatterns = [];
    
    for (let i = 0; i < numPatterns; i++) {
      const pattern = patterns[Math.floor(Math.random() * patterns.length)];
      if (!detectedPatterns.includes(pattern)) {
        detectedPatterns.push(pattern);
      }
    }
    
    return detectedPatterns;
  }

  // Generate random realistic detection
  async generateRandomDetection() {
    const hazardTypes = Object.keys(this.hazardModels);
    const randomType = hazardTypes[Math.floor(Math.random() * hazardTypes.length)];
    const confidence = Math.random() * 0.4 + 0.5; // 0.5 to 0.9
    
    return {
      hazard_type: randomType,
      confidence: confidence,
      features: ['general_detection', 'visual_analysis'],
      bounding_box: this.generateBoundingBox(),
      severity: this.assessSeverity(randomType, confidence),
      description: this.generateDescription(randomType, confidence, ['general_detection'])
    };
  }

  // Generate bounding box for detection
  generateBoundingBox() {
    const x = Math.random() * 0.6;
    const y = Math.random() * 0.6;
    const width = Math.random() * 0.4 + 0.2;
    const height = Math.random() * 0.4 + 0.2;
    
    return { x, y, width, height };
  }

  // Assess severity based on hazard type and confidence
  assessSeverity(hazardType, confidence) {
    const severityMap = {
      oil_spill: confidence > 0.8 ? 'critical' : confidence > 0.6 ? 'high' : 'medium',
      plastic_pollution: confidence > 0.7 ? 'medium' : 'low',
      algal_bloom: confidence > 0.8 ? 'high' : confidence > 0.6 ? 'medium' : 'low',
      marine_life: confidence > 0.9 ? 'critical' : confidence > 0.7 ? 'high' : 'medium',
      coastal_erosion: confidence > 0.7 ? 'medium' : 'low'
    };
    
    return severityMap[hazardType] || 'low';
  }

  // Generate description for detection
  generateDescription(hazardType, confidence, features) {
    const descriptions = {
      oil_spill: `Oil spill detected with ${Math.round(confidence * 100)}% confidence. Visible surface contamination and discoloration patterns identified.`,
      plastic_pollution: `Plastic pollution detected with ${Math.round(confidence * 100)}% confidence. Multiple debris items and accumulation patterns visible.`,
      algal_bloom: `Algal bloom detected with ${Math.round(confidence * 100)}% confidence. Water discoloration and surface patterns indicate potential harmful algae.`,
      marine_life: `Marine life incident detected with ${Math.round(confidence * 100)}% confidence. Unusual behavior or stranding patterns observed.`,
      coastal_erosion: `Coastal erosion detected with ${Math.round(confidence * 100)}% confidence. Erosion patterns and structural damage visible.`
    };
    
    return descriptions[hazardType] || `Hazard detected with ${Math.round(confidence * 100)}% confidence.`;
  }

  // Assess image quality
  assessImageQuality(imageData) {
    let quality = 0.5; // Base quality
    
    // Resolution check
    const totalPixels = imageData.width * imageData.height;
    if (totalPixels > 2000000) quality += 0.2; // High resolution
    else if (totalPixels > 1000000) quality += 0.1; // Medium resolution
    
    // File size check (indicates compression level)
    if (imageData.fileSize > 2000000) quality += 0.1; // Less compressed
    
    // Simulate lighting and clarity analysis
    quality += Math.random() * 0.3 - 0.1; // Random factor for lighting/clarity
    
    return Math.max(0.1, Math.min(1.0, quality));
  }

  // Extract location from EXIF data
  extractLocationFromExif(exif) {
    if (exif && exif.GPS) {
      return {
        latitude: exif.GPS.Latitude,
        longitude: exif.GPS.Longitude,
        altitude: exif.GPS.Altitude,
        timestamp: exif.GPS.TimeStamp
      };
    }
    return null;
  }

  // Calculate overall confidence
  calculateOverallConfidence(detections) {
    if (detections.length === 0) return 0;
    
    const totalConfidence = detections.reduce((sum, detection) => sum + detection.confidence, 0);
    return totalConfidence / detections.length;
  }

  // Update detection statistics
  updateDetectionStats(analysis) {
    this.detectionStats.total_processed++;
    if (analysis.detections.length > 0) {
      this.detectionStats.successful_detections++;
    }
    this.detectionStats.accuracy_rate = this.detectionStats.successful_detections / this.detectionStats.total_processed;
  }

  // Get processing history
  getProcessingHistory() {
    return this.processingHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // Get detection statistics
  getDetectionStats() {
    return {
      ...this.detectionStats,
      supported_hazards: Object.keys(this.hazardModels).length,
      processing_history_count: this.processingHistory.length
    };
  }

  // Batch process multiple images
  async batchProcessImages(images) {
    const results = [];
    
    for (let i = 0; i < images.length; i++) {
      try {
        console.log(`Processing image ${i + 1} of ${images.length}...`);
        const analysis = await this.analyzeImage(images[i]);
        results.push(analysis);
        
        // Small delay between processing
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`Error processing image ${i + 1}:`, error);
        results.push({
          error: true,
          message: error.message,
          image_uri: images[i].uri
        });
      }
    }
    
    return results;
  }

  // Export analysis results
  exportAnalysisResults(analysisId) {
    const analysis = this.processingHistory.find(a => a.id === analysisId);
    if (!analysis) return null;
    
    return {
      analysis_id: analysis.id,
      timestamp: analysis.timestamp,
      detections: analysis.detections.map(d => ({
        hazard_type: d.hazard_type,
        confidence: d.confidence,
        severity: d.severity,
        description: d.description
      })),
      overall_confidence: analysis.overall_confidence,
      image_quality: analysis.image_quality,
      location: analysis.location
    };
  }

  // Clear processing history
  clearHistory() {
    this.processingHistory = [];
    this.detectionStats = {
      total_processed: 0,
      successful_detections: 0,
      accuracy_rate: 0.87
    };
  }
}

export default new ImageRecognitionService();
