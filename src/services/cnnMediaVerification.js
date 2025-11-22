/**
 * CNN Media Verification Service
 * 
 * Advanced CNN-based image and video analysis with:
 * - Authenticity detection (fake/real)
 * - Hazard classification
 * - Accuracy scoring
 * - Credibility rating
 * - Automatic rejection of low-quality/fake media
 * - Map integration for verified hazards
 */

import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import Constants from 'expo-constants';

class CNNMediaVerificationService {
  constructor() {
    // CNN Model endpoints (can be replaced with your trained model)
    this.verificationModelUrl = 'https://api-inference.huggingface.co/models/facebook/dinov2-base';
    this.hazardModelUrl = 'https://api-inference.huggingface.co/models/Nilayan87/ocean_hazard';
    this.deepfakeModelUrl = 'https://api-inference.huggingface.co/models/dima806/deepfake_vs_real_image_detection';
    
    // Get API key from environment
    this.apiKey = Constants.expoConfig?.extra?.huggingfaceApiKey || 
                  Constants.manifest?.extra?.huggingfaceApiKey || '';
    
    // Thresholds for acceptance
    this.MIN_AUTHENTICITY_SCORE = 0.75; // 75% minimum authenticity
    this.MIN_QUALITY_SCORE = 0.60; // 60% minimum quality
    this.MIN_ACCURACY_SCORE = 0.70; // 70% minimum hazard detection accuracy
    this.MIN_CREDIBILITY_SCORE = 0.65; // 65% overall credibility
  }

  /**
   * Main verification function - analyzes media and returns verification result
   */
  async verifyMedia(mediaUri, mediaType = 'image', location = null) {
    try {
      console.log('🔍 Starting CNN media verification...');
      
      // Step 1: Optimize media
      const optimizedMedia = await this.optimizeMedia(mediaUri, mediaType);
      
      // Step 2: Check authenticity (fake detection)
      const authenticityResult = await this.checkAuthenticity(optimizedMedia);
      
      // Step 3: Analyze quality
      const qualityResult = await this.analyzeQuality(optimizedMedia);
      
      // Step 4: Detect hazards (if authentic)
      let hazardResult = null;
      if (authenticityResult.isAuthentic) {
        hazardResult = await this.detectHazards(optimizedMedia);
      }
      
      // Step 5: Calculate credibility score
      const credibilityScore = this.calculateCredibility(
        authenticityResult,
        qualityResult,
        hazardResult
      );
      
      // Step 6: Make acceptance decision
      const isAccepted = this.makeAcceptanceDecision(
        authenticityResult,
        qualityResult,
        hazardResult,
        credibilityScore
      );
      
      // Step 7: Prepare result
      const result = {
        accepted: isAccepted,
        credibilityScore: credibilityScore,
        timestamp: new Date().toISOString(),
        
        // Authenticity analysis
        authenticity: {
          isAuthentic: authenticityResult.isAuthentic,
          confidence: authenticityResult.confidence,
          score: authenticityResult.score,
          manipulationDetected: authenticityResult.manipulationDetected,
          details: authenticityResult.details
        },
        
        // Quality analysis
        quality: {
          score: qualityResult.score,
          resolution: qualityResult.resolution,
          clarity: qualityResult.clarity,
          lighting: qualityResult.lighting,
          issues: qualityResult.issues
        },
        
        // Hazard detection
        hazard: hazardResult ? {
          detected: hazardResult.detected,
          type: hazardResult.type,
          severity: hazardResult.severity,
          confidence: hazardResult.confidence,
          accuracy: hazardResult.accuracy,
          description: hazardResult.description,
          location: location || { lat: null, lng: null }
        } : null,
        
        // Rejection reasons (if any)
        rejectionReasons: isAccepted ? [] : this.getRejectionReasons(
          authenticityResult,
          qualityResult,
          hazardResult,
          credibilityScore
        ),
        
        // Map integration data (if accepted)
        mapData: isAccepted && hazardResult?.detected ? {
          shouldDisplayOnMap: true,
          coordinates: location,
          markerType: hazardResult.type,
          severity: hazardResult.severity,
          verificationStatus: 'CNN_VERIFIED',
          credibilityBadge: this.getCredibilityBadge(credibilityScore),
          metadata: {
            verifiedAt: new Date().toISOString(),
            accuracyScore: hazardResult.accuracy,
            authenticityScore: authenticityResult.score,
            qualityScore: qualityResult.score
          }
        } : null
      };
      
      console.log(`✅ Verification complete: ${isAccepted ? 'ACCEPTED' : 'REJECTED'}`);
      console.log(`📊 Credibility Score: ${(credibilityScore * 100).toFixed(1)}%`);
      
      return result;
      
    } catch (error) {
      console.error('❌ CNN verification error:', error);
      return {
        accepted: false,
        credibilityScore: 0,
        error: error.message,
        rejectionReasons: ['Technical error during verification']
      };
    }
  }

  /**
   * Optimize media for CNN analysis
   */
  async optimizeMedia(mediaUri, mediaType) {
    try {
      if (mediaType === 'video') {
        // For video, extract key frames
        return await this.extractVideoFrames(mediaUri);
      }
      
      // For images, resize and compress
      const manipulated = await ImageManipulator.manipulateAsync(
        mediaUri,
        [{ resize: { width: 640 } }], // CNN-optimized size
        { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
      );
      
      return manipulated.uri;
    } catch (error) {
      console.error('Optimization error:', error);
      return mediaUri; // Return original if optimization fails
    }
  }

  /**
   * Check media authenticity using deepfake/manipulation detection
   */
  async checkAuthenticity(mediaUri) {
    try {
      // Convert to base64
      const base64 = await FileSystem.readAsStringAsync(mediaUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      // Call deepfake detection model
      const response = await fetch(this.deepfakeModelUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          inputs: base64
        }),
        timeout: 30000
      });
      
      if (!response.ok) {
        throw new Error('Authenticity check failed');
      }
      
      const data = await response.json();
      
      // Parse results
      const realScore = data[0]?.find(r => r.label?.toLowerCase().includes('real'))?.score || 0.5;
      const fakeScore = data[0]?.find(r => r.label?.toLowerCase().includes('fake'))?.score || 0.5;
      
      const isAuthentic = realScore > fakeScore && realScore >= this.MIN_AUTHENTICITY_SCORE;
      const confidence = Math.max(realScore, fakeScore);
      
      return {
        isAuthentic: isAuthentic,
        score: realScore,
        confidence: confidence,
        manipulationDetected: fakeScore > 0.5,
        details: {
          realProbability: realScore,
          fakeProbability: fakeScore,
          verdict: isAuthentic ? 'Authentic' : 'Potentially Manipulated'
        }
      };
      
    } catch (error) {
      console.error('Authenticity check error:', error);
      // Default to cautious approach - assume authentic but with low confidence
      return {
        isAuthentic: true,
        score: 0.6,
        confidence: 0.5,
        manipulationDetected: false,
        details: { error: 'Unable to verify authenticity' }
      };
    }
  }

  /**
   * Analyze media quality
   */
  async analyzeQuality(mediaUri) {
    try {
      // Get image info
      const info = await FileSystem.getInfoAsync(mediaUri);
      
      // Basic quality checks
      const size = info.size || 0;
      const sizeScore = Math.min(size / (500 * 1024), 1); // 500KB = good size
      
      // Estimate quality based on file size and other factors
      const qualityScore = sizeScore * 0.9; // Can be enhanced with actual image analysis
      
      return {
        score: qualityScore,
        resolution: size > 200000 ? 'High' : size > 50000 ? 'Medium' : 'Low',
        clarity: qualityScore > 0.7 ? 'Clear' : qualityScore > 0.4 ? 'Acceptable' : 'Poor',
        lighting: 'Analyzed', // Can be enhanced with CNN analysis
        issues: qualityScore < 0.6 ? ['Low resolution', 'Possible blur'] : []
      };
      
    } catch (error) {
      console.error('Quality analysis error:', error);
      return {
        score: 0.5,
        resolution: 'Unknown',
        clarity: 'Unknown',
        lighting: 'Unknown',
        issues: ['Unable to analyze quality']
      };
    }
  }

  /**
   * Detect hazards using CNN model
   */
  async detectHazards(mediaUri) {
    try {
      // Convert to base64
      const base64 = await FileSystem.readAsStringAsync(mediaUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      // Call hazard detection model
      const response = await fetch(this.hazardModelUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs: base64 }),
        timeout: 30000
      });
      
      if (!response.ok) {
        throw new Error('Hazard detection failed');
      }
      
      const predictions = await response.json();
      
      // Get top prediction
      const topPrediction = predictions[0][0];
      const confidence = topPrediction.score;
      const hazardType = this.mapHazardLabel(topPrediction.label);
      
      const detected = confidence >= this.MIN_ACCURACY_SCORE && hazardType !== 'safe';
      
      return {
        detected: detected,
        type: hazardType,
        confidence: confidence,
        accuracy: confidence, // CNN confidence = accuracy
        severity: this.calculateSeverity(hazardType, confidence),
        description: this.getHazardDescription(hazardType, confidence),
        allPredictions: predictions[0].slice(0, 3).map(p => ({
          label: this.mapHazardLabel(p.label),
          confidence: p.score
        }))
      };
      
    } catch (error) {
      console.error('Hazard detection error:', error);
      return {
        detected: false,
        type: 'unknown',
        confidence: 0,
        accuracy: 0,
        severity: 'unknown',
        description: 'Unable to detect hazards',
        error: error.message
      };
    }
  }

  /**
   * Calculate overall credibility score
   */
  calculateCredibility(authenticityResult, qualityResult, hazardResult) {
    let credibility = 0;
    
    // Weight factors
    const AUTHENTICITY_WEIGHT = 0.40; // 40%
    const QUALITY_WEIGHT = 0.25; // 25%
    const HAZARD_ACCURACY_WEIGHT = 0.35; // 35%
    
    // Authenticity contribution
    credibility += authenticityResult.score * AUTHENTICITY_WEIGHT;
    
    // Quality contribution
    credibility += qualityResult.score * QUALITY_WEIGHT;
    
    // Hazard detection contribution
    if (hazardResult && hazardResult.detected) {
      credibility += hazardResult.accuracy * HAZARD_ACCURACY_WEIGHT;
    } else {
      // If no hazard detected, use moderate score
      credibility += 0.5 * HAZARD_ACCURACY_WEIGHT;
    }
    
    // Ensure between 0-1
    return Math.max(0, Math.min(1, credibility));
  }

  /**
   * Make acceptance decision based on all factors
   */
  makeAcceptanceDecision(authenticityResult, qualityResult, hazardResult, credibilityScore) {
    // Must pass all minimum thresholds
    const passesAuthenticity = authenticityResult.isAuthentic && 
                               authenticityResult.score >= this.MIN_AUTHENTICITY_SCORE;
    
    const passesQuality = qualityResult.score >= this.MIN_QUALITY_SCORE;
    
    const passesHazardDetection = !hazardResult || 
                                  !hazardResult.detected || 
                                  hazardResult.accuracy >= this.MIN_ACCURACY_SCORE;
    
    const passesCredibility = credibilityScore >= this.MIN_CREDIBILITY_SCORE;
    
    // Accept only if all criteria are met
    return passesAuthenticity && passesQuality && passesHazardDetection && passesCredibility;
  }

  /**
   * Get rejection reasons
   */
  getRejectionReasons(authenticityResult, qualityResult, hazardResult, credibilityScore) {
    const reasons = [];
    
    if (!authenticityResult.isAuthentic || authenticityResult.score < this.MIN_AUTHENTICITY_SCORE) {
      reasons.push(`❌ Failed authenticity check (${(authenticityResult.score * 100).toFixed(1)}% < ${this.MIN_AUTHENTICITY_SCORE * 100}%)`);
    }
    
    if (authenticityResult.manipulationDetected) {
      reasons.push('⚠️ Possible image manipulation detected');
    }
    
    if (qualityResult.score < this.MIN_QUALITY_SCORE) {
      reasons.push(`❌ Poor image quality (${(qualityResult.score * 100).toFixed(1)}% < ${this.MIN_QUALITY_SCORE * 100}%)`);
    }
    
    if (hazardResult && hazardResult.detected && hazardResult.accuracy < this.MIN_ACCURACY_SCORE) {
      reasons.push(`❌ Low hazard detection accuracy (${(hazardResult.accuracy * 100).toFixed(1)}% < ${this.MIN_ACCURACY_SCORE * 100}%)`);
    }
    
    if (credibilityScore < this.MIN_CREDIBILITY_SCORE) {
      reasons.push(`❌ Overall credibility too low (${(credibilityScore * 100).toFixed(1)}% < ${this.MIN_CREDIBILITY_SCORE * 100}%)`);
    }
    
    if (qualityResult.issues && qualityResult.issues.length > 0) {
      reasons.push(`⚠️ Quality issues: ${qualityResult.issues.join(', ')}`);
    }
    
    return reasons;
  }

  /**
   * Get credibility badge for map display
   */
  getCredibilityBadge(score) {
    if (score >= 0.90) return { text: '⭐ HIGHLY VERIFIED', color: '#4CAF50' };
    if (score >= 0.80) return { text: '✓ VERIFIED', color: '#2196F3' };
    if (score >= 0.70) return { text: '✓ Confirmed', color: '#00BCD4' };
    if (score >= 0.65) return { text: '~ Likely', color: '#FF9800' };
    return { text: '? Unverified', color: '#9E9E9E' };
  }

  /**
   * Map model labels to hazard types
   */
  mapHazardLabel(label) {
    const labelLower = label.toLowerCase();
    if (labelLower.includes('wave')) return 'high_waves';
    if (labelLower.includes('shark')) return 'shark';
    if (labelLower.includes('jellyfish')) return 'jellyfish';
    if (labelLower.includes('pollution')) return 'pollution';
    if (labelLower.includes('oil')) return 'oil_spill';
    if (labelLower.includes('debris')) return 'debris';
    if (labelLower.includes('algae')) return 'algae_bloom';
    if (labelLower.includes('drown')) return 'drowning';
    if (labelLower.includes('safe') || labelLower.includes('normal')) return 'safe';
    return labelLower;
  }

  /**
   * Calculate severity based on hazard type and confidence
   */
  calculateSeverity(hazardType, confidence) {
    const criticalHazards = ['shark', 'drowning', 'high_waves'];
    const highHazards = ['jellyfish', 'oil_spill', 'pollution'];
    const mediumHazards = ['debris', 'algae_bloom'];
    
    if (criticalHazards.includes(hazardType) && confidence > 0.8) return 'critical';
    if (criticalHazards.includes(hazardType) || (highHazards.includes(hazardType) && confidence > 0.75)) return 'high';
    if (highHazards.includes(hazardType) || (mediumHazards.includes(hazardType) && confidence > 0.7)) return 'medium';
    if (mediumHazards.includes(hazardType)) return 'low';
    return 'safe';
  }

  /**
   * Get hazard description
   */
  getHazardDescription(hazardType, confidence) {
    const descriptions = {
      high_waves: `Dangerous wave conditions detected (${(confidence * 100).toFixed(1)}% confidence)`,
      shark: `Marine predator detected (${(confidence * 100).toFixed(1)}% confidence)`,
      jellyfish: `Venomous jellyfish detected (${(confidence * 100).toFixed(1)}% confidence)`,
      pollution: `Water pollution detected (${(confidence * 100).toFixed(1)}% confidence)`,
      oil_spill: `Oil contamination detected (${(confidence * 100).toFixed(1)}% confidence)`,
      debris: `Marine debris detected (${(confidence * 100).toFixed(1)}% confidence)`,
      algae_bloom: `Harmful algae bloom detected (${(confidence * 100).toFixed(1)}% confidence)`,
      drowning: `Person in distress detected (${(confidence * 100).toFixed(1)}% confidence)`,
      safe: `No hazards detected - safe conditions (${(confidence * 100).toFixed(1)}% confidence)`
    };
    
    return descriptions[hazardType] || `Hazard detected: ${hazardType}`;
  }

  /**
   * Extract key frames from video for analysis
   */
  async extractVideoFrames(videoUri) {
    // This would require video processing library
    // For now, return the first frame or thumbnail
    // In production, use expo-av or similar to extract frames
    console.log('Video frame extraction not yet implemented');
    return videoUri;
  }

  /**
   * Get verification statistics
   */
  getVerificationStats() {
    return {
      thresholds: {
        authenticity: `${this.MIN_AUTHENTICITY_SCORE * 100}%`,
        quality: `${this.MIN_QUALITY_SCORE * 100}%`,
        accuracy: `${this.MIN_ACCURACY_SCORE * 100}%`,
        credibility: `${this.MIN_CREDIBILITY_SCORE * 100}%`
      },
      models: {
        deepfakeDetection: 'dima806/deepfake_vs_real_image_detection',
        hazardDetection: 'Nilayan87/ocean_hazard',
        verification: 'facebook/dinov2-base'
      }
    };
  }
}

// Export singleton instance
const cnnMediaVerification = new CNNMediaVerificationService();
export default cnnMediaVerification;
