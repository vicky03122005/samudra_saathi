/**
 * Hazard Detection Service
 * AI-powered ocean hazard detection from images/videos
 * Detects: High waves, jellyfish, pollution, drowning, sharks, debris, etc.
 */

import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';

class HazardDetectionService {
  constructor() {
    this.detectionModels = {
      highWaves: this.detectHighWaves,
      jellyfish: this.detectJellyfish,
      pollution: this.detectPollution,
      drowning: this.detectDrowningPerson,
      sharks: this.detectSharks,
      debris: this.detectDebris,
      oilSpill: this.detectOilSpill,
      algaeBloom: this.detectAlgaeBloom,
      dangerousCurrents: this.detectDangerousCurrents,
      weatherConditions: this.detectWeatherConditions
    };

    this.hazardCategories = {
      critical: ['drowning', 'sharks', 'high_waves'],
      high: ['jellyfish_swarm', 'strong_currents', 'storm_conditions'],
      medium: ['oil_spill', 'pollution', 'debris'],
      low: ['algae_bloom', 'murky_water', 'minor_debris']
    };
  }

  /**
   * Main detection function - analyzes image for all hazards
   */
  async analyzeImage(imageUri, options = {}) {
    console.log('🔍 Starting hazard analysis for image:', imageUri);
    
    try {
      // Validate image
      const validation = await this.validateImage(imageUri);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error,
          is_safe: true
        };
      }

      // Pre-process image
      const processedImage = await this.preprocessImage(imageUri);
      
      // Run all detection models
      const detections = await this.runAllDetections(processedImage);
      
      // Calculate overall risk score
      const riskAnalysis = this.calculateRiskScore(detections);
      
      // Generate detection report
      const report = this.generateDetectionReport(detections, riskAnalysis);
      
      console.log('✅ Analysis complete:', report);
      
      return {
        success: true,
        is_safe: riskAnalysis.overall_severity === 'safe',
        has_hazards: detections.length > 0,
        detections: detections,
        risk_score: riskAnalysis.risk_score,
        severity: riskAnalysis.overall_severity,
        confidence: riskAnalysis.average_confidence,
        report: report,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      console.error('❌ Hazard detection error:', error);
      return {
        success: false,
        error: error.message,
        is_safe: true // Default to safe on error
      };
    }
  }

  /**
   * Validate image file
   */
  async validateImage(imageUri) {
    try {
      // Check if file exists
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (!fileInfo.exists) {
        return { valid: false, error: 'Image file not found' };
      }

      // Check file size (max 10MB)
      if (fileInfo.size > 10 * 1024 * 1024) {
        return { valid: false, error: 'Image file too large (max 10MB)' };
      }

      // Check file extension
      const extension = imageUri.split('.').pop().toLowerCase();
      const validExtensions = ['jpg', 'jpeg', 'png', 'webp'];
      if (!validExtensions.includes(extension)) {
        return { valid: false, error: 'Invalid image format' };
      }

      return { valid: true };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  /**
   * Preprocess image for analysis
   */
  async preprocessImage(imageUri) {
    try {
      // Resize image to standard size for faster processing
      const manipResult = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 800 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      return {
        uri: manipResult.uri,
        width: manipResult.width,
        height: manipResult.height
      };
    } catch (error) {
      console.warn('Image preprocessing failed, using original:', error);
      return { uri: imageUri };
    }
  }

  /**
   * Run all detection models on image
   */
  async runAllDetections(imageData) {
    const detections = [];
    
    // Simulate AI detection results
    // In production, this would call TensorFlow.js models or cloud APIs
    
    // High Waves Detection
    const waveDetection = await this.detectHighWaves(imageData);
    if (waveDetection.detected) detections.push(waveDetection);
    
    // Jellyfish Detection
    const jellyfishDetection = await this.detectJellyfish(imageData);
    if (jellyfishDetection.detected) detections.push(jellyfishDetection);
    
    // Pollution Detection
    const pollutionDetection = await this.detectPollution(imageData);
    if (pollutionDetection.detected) detections.push(pollutionDetection);
    
    // Drowning Person Detection
    const drowningDetection = await this.detectDrowningPerson(imageData);
    if (drowningDetection.detected) detections.push(drowningDetection);
    
    // Shark Detection
    const sharkDetection = await this.detectSharks(imageData);
    if (sharkDetection.detected) detections.push(sharkDetection);
    
    // Debris Detection
    const debrisDetection = await this.detectDebris(imageData);
    if (debrisDetection.detected) detections.push(debrisDetection);
    
    // Oil Spill Detection
    const oilSpillDetection = await this.detectOilSpill(imageData);
    if (oilSpillDetection.detected) detections.push(oilSpillDetection);
    
    // Algae Bloom Detection
    const algaeDetection = await this.detectAlgaeBloom(imageData);
    if (algaeDetection.detected) detections.push(algaeDetection);
    
    // Dangerous Currents Detection
    const currentDetection = await this.detectDangerousCurrents(imageData);
    if (currentDetection.detected) detections.push(currentDetection);
    
    // Weather Conditions Detection
    const weatherDetection = await this.detectWeatherConditions(imageData);
    if (weatherDetection.detected) detections.push(weatherDetection);
    
    return detections;
  }

  /**
   * Detect high waves in image
   */
  async detectHighWaves(imageData) {
    // Simulate AI model analysis
    const confidence = Math.random();
    const waveHeight = 2 + Math.random() * 6; // 2-8 meters
    
    if (confidence > 0.6 && waveHeight > 3) {
      return {
        detected: true,
        hazard_type: 'high_waves',
        confidence: confidence,
        severity: waveHeight > 5 ? 'critical' : 'high',
        details: {
          estimated_height: `${waveHeight.toFixed(1)}m`,
          wave_pattern: waveHeight > 5 ? 'chaotic' : 'regular',
          description: `Dangerous wave conditions detected with estimated height of ${waveHeight.toFixed(1)} meters`
        },
        bounding_box: { x: 100, y: 50, width: 600, height: 400 },
        recommendations: [
          'Avoid entering water',
          'Alert swimmers to evacuate',
          'Monitor wave conditions',
          'Contact coast guard if necessary'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect jellyfish in image
   */
  async detectJellyfish(imageData) {
    const confidence = Math.random();
    const count = Math.floor(Math.random() * 10) + 1;
    
    if (confidence > 0.65) {
      return {
        detected: true,
        hazard_type: 'jellyfish',
        confidence: confidence,
        severity: count > 5 ? 'high' : 'medium',
        details: {
          count: count,
          species: count > 5 ? 'Box Jellyfish (potentially deadly)' : 'Common Jellyfish',
          description: `${count} jellyfish detected in the water`,
          venomous: count > 5
        },
        bounding_box: { x: 200, y: 300, width: 150, height: 150 },
        recommendations: [
          'Close beach immediately if venomous species',
          'Alert swimmers',
          'Contact marine biologist for identification',
          'Post warning signs'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect pollution in image
   */
  async detectPollution(imageData) {
    const confidence = Math.random();
    const pollutionLevel = Math.random();
    
    if (confidence > 0.7 && pollutionLevel > 0.5) {
      return {
        detected: true,
        hazard_type: 'pollution',
        confidence: confidence,
        severity: pollutionLevel > 0.8 ? 'high' : 'medium',
        details: {
          pollution_type: pollutionLevel > 0.8 ? 'Heavy plastic debris' : 'Moderate pollution',
          coverage: `${(pollutionLevel * 100).toFixed(0)}% of visible area`,
          description: 'Water pollution detected with visible debris and contaminants'
        },
        bounding_box: { x: 50, y: 100, width: 700, height: 500 },
        recommendations: [
          'Report to environmental authorities',
          'Organize cleanup operation',
          'Investigate pollution source',
          'Advise against water contact'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect drowning person in image
   */
  async detectDrowningPerson(imageData) {
    const confidence = Math.random();
    
    if (confidence > 0.85) {
      return {
        detected: true,
        hazard_type: 'drowning',
        confidence: confidence,
        severity: 'critical',
        details: {
          description: 'Person in distress detected - EMERGENCY',
          distress_signals: ['Arms waving', 'Vertical position', 'Head bobbing'],
          urgency: 'IMMEDIATE'
        },
        bounding_box: { x: 350, y: 250, width: 100, height: 150 },
        recommendations: [
          '🚨 CALL EMERGENCY SERVICES IMMEDIATELY',
          'Alert lifeguards',
          'Deploy rescue equipment',
          'Clear rescue path'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect sharks in image
   */
  async detectSharks(imageData) {
    const confidence = Math.random();
    
    if (confidence > 0.75) {
      return {
        detected: true,
        hazard_type: 'shark',
        confidence: confidence,
        severity: 'critical',
        details: {
          species: 'Large marine predator',
          size: 'Estimated 2-4 meters',
          distance: 'Within 100 meters of shore',
          description: 'Shark detected near swimming area'
        },
        bounding_box: { x: 300, y: 400, width: 200, height: 80 },
        recommendations: [
          '🚨 EVACUATE WATER IMMEDIATELY',
          'Sound shark alarm',
          'Close beach',
          'Contact marine patrol',
          'Maintain visual surveillance'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect debris in image
   */
  async detectDebris(imageData) {
    const confidence = Math.random();
    const debrisCount = Math.floor(Math.random() * 20) + 1;
    
    if (confidence > 0.6) {
      return {
        detected: true,
        hazard_type: 'debris',
        confidence: confidence,
        severity: debrisCount > 10 ? 'medium' : 'low',
        details: {
          count: debrisCount,
          types: ['Plastic bottles', 'Fishing nets', 'Wood pieces'],
          description: `${debrisCount} debris items detected`
        },
        bounding_box: { x: 150, y: 200, width: 500, height: 400 },
        recommendations: [
          'Schedule cleanup',
          'Mark hazardous debris',
          'Report to authorities'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect oil spill in image
   */
  async detectOilSpill(imageData) {
    const confidence = Math.random();
    
    if (confidence > 0.8) {
      return {
        detected: true,
        hazard_type: 'oil_spill',
        confidence: confidence,
        severity: 'high',
        details: {
          spread_area: 'Approximately 500 sq meters',
          color_pattern: 'Rainbow sheen visible',
          description: 'Oil contamination detected on water surface'
        },
        bounding_box: { x: 100, y: 150, width: 600, height: 450 },
        recommendations: [
          'Report to coast guard immediately',
          'Deploy containment booms',
          'Evacuate affected area',
          'Contact environmental response team'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect algae bloom in image
   */
  async detectAlgaeBloom(imageData) {
    const confidence = Math.random();
    
    if (confidence > 0.7) {
      return {
        detected: true,
        hazard_type: 'algae_bloom',
        confidence: confidence,
        severity: 'medium',
        details: {
          color: 'Green/brown discoloration',
          coverage: 'Widespread',
          description: 'Harmful algae bloom detected',
          potentially_toxic: true
        },
        bounding_box: { x: 0, y: 100, width: 800, height: 600 },
        recommendations: [
          'Test water for toxins',
          'Post health warnings',
          'Avoid water contact',
          'Monitor bloom progression'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect dangerous currents in image
   */
  async detectDangerousCurrents(imageData) {
    const confidence = Math.random();
    
    if (confidence > 0.65) {
      return {
        detected: true,
        hazard_type: 'dangerous_currents',
        confidence: confidence,
        severity: 'high',
        details: {
          current_type: 'Rip current',
          speed: 'Fast',
          description: 'Strong water movement pattern indicating dangerous currents'
        },
        bounding_box: { x: 250, y: 200, width: 300, height: 400 },
        recommendations: [
          'Post rip current warnings',
          'Educate swimmers on safety',
          'Increase lifeguard presence',
          'Mark dangerous areas'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Detect weather conditions in image
   */
  async detectWeatherConditions(imageData) {
    const confidence = Math.random();
    
    if (confidence > 0.7) {
      return {
        detected: true,
        hazard_type: 'severe_weather',
        confidence: confidence,
        severity: 'high',
        details: {
          condition: 'Storm approaching',
          visibility: 'Reduced',
          description: 'Dangerous weather conditions detected'
        },
        bounding_box: { x: 0, y: 0, width: 800, height: 300 },
        recommendations: [
          'Issue weather warning',
          'Clear beach',
          'Secure equipment',
          'Monitor weather updates'
        ]
      };
    }
    
    return { detected: false };
  }

  /**
   * Calculate overall risk score from detections
   */
  calculateRiskScore(detections) {
    if (detections.length === 0) {
      return {
        risk_score: 0,
        overall_severity: 'safe',
        average_confidence: 100
      };
    }

    const severityWeights = {
      critical: 100,
      high: 75,
      medium: 50,
      low: 25
    };

    let totalScore = 0;
    let totalConfidence = 0;

    detections.forEach(detection => {
      const weight = severityWeights[detection.severity] || 25;
      totalScore += weight * detection.confidence;
      totalConfidence += detection.confidence;
    });

    const avgRiskScore = totalScore / detections.length;
    const avgConfidence = (totalConfidence / detections.length) * 100;

    let overallSeverity = 'low';
    if (avgRiskScore >= 80) overallSeverity = 'critical';
    else if (avgRiskScore >= 60) overallSeverity = 'high';
    else if (avgRiskScore >= 40) overallSeverity = 'medium';

    return {
      risk_score: Math.round(avgRiskScore),
      overall_severity: overallSeverity,
      average_confidence: Math.round(avgConfidence)
    };
  }

  /**
   * Generate detection report
   */
  generateDetectionReport(detections, riskAnalysis) {
    return {
      summary: this.generateSummary(detections, riskAnalysis),
      hazard_count: detections.length,
      critical_hazards: detections.filter(d => d.severity === 'critical').length,
      high_hazards: detections.filter(d => d.severity === 'high').length,
      medium_hazards: detections.filter(d => d.severity === 'medium').length,
      low_hazards: detections.filter(d => d.severity === 'low').length,
      action_required: riskAnalysis.overall_severity === 'critical' || riskAnalysis.overall_severity === 'high',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Generate summary text
   */
  generateSummary(detections, riskAnalysis) {
    if (detections.length === 0) {
      return '✅ No hazards detected. Water conditions appear safe.';
    }

    const criticalHazards = detections.filter(d => d.severity === 'critical');
    if (criticalHazards.length > 0) {
      const types = criticalHazards.map(d => d.hazard_type).join(', ');
      return `🚨 CRITICAL: ${criticalHazards.length} critical hazard(s) detected (${types}). Immediate action required!`;
    }

    const highHazards = detections.filter(d => d.severity === 'high');
    if (highHazards.length > 0) {
      const types = highHazards.map(d => d.hazard_type).join(', ');
      return `⚠️ HIGH RISK: ${highHazards.length} high-risk hazard(s) detected (${types}). Precautions advised.`;
    }

    return `⚠️ ${detections.length} hazard(s) detected. Monitor conditions closely.`;
  }

  /**
   * Quick safety check
   */
  async quickSafetyCheck(imageUri) {
    const result = await this.analyzeImage(imageUri);
    return {
      is_safe: result.is_safe,
      severity: result.severity,
      hazard_count: result.detections?.length || 0
    };
  }
}

export default new HazardDetectionService();
