/**
 * Working CNN Media Verification Service
 * Fixed and optimized for React Native/Expo mobile
 */

import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import Constants from 'expo-constants';

class WorkingCNNVerification {
  constructor() {
    // Use working Hugging Face model
    this.hazardModelUrl = 'https://api-inference.huggingface.co/models/Nilayan87/ocean_hazard';
    
    // Get API key
    this.apiKey = Constants.expoConfig?.extra?.huggingfaceApiKey || 
                  Constants.manifest?.extra?.huggingfaceApiKey || 
                  Constants.manifest2?.extra?.huggingfaceApiKey || '';
    
    // Acceptance thresholds
    this.MIN_CONFIDENCE = 0.60; // 60% minimum confidence
    this.MIN_QUALITY = 0.50; // 50% minimum quality (more lenient)
    
    console.log('🤖 CNN Verification Service initialized');
    console.log('🔑 API Key configured:', this.apiKey ? 'YES' : 'NO');
  }

  /**
   * Main verification function - SIMPLIFIED and WORKING
   */
  async verifyMedia(imageUri, location = null) {
    try {
      console.log('📸 Starting image verification...');
      console.log('📍 Image URI:', imageUri);
      
      // Step 1: Optimize image
      console.log('🔄 Step 1: Optimizing image...');
      const optimizedUri = await this.optimizeImage(imageUri);
      
      // Step 2: Check quality
      console.log('✓ Step 2: Checking quality...');
      const qualityScore = await this.checkQuality(optimizedUri);
      
      // Step 3: Detect hazards with CNN
      console.log('🤖 Step 3: Running CNN hazard detection...');
      const hazardResult = await this.detectHazardWithCNN(optimizedUri);
      
      // Step 4: Calculate credibility
      console.log('📊 Step 4: Calculating credibility...');
      const credibility = this.calculateCredibility(qualityScore, hazardResult.confidence);
      
      // Step 5: Make decision
      const accepted = this.shouldAccept(qualityScore, hazardResult.confidence, credibility, hazardResult);
      
      console.log('✅ Verification complete!');
      console.log(`📊 Quality: ${(qualityScore * 100).toFixed(1)}%`);
      console.log(`🎯 Confidence: ${(hazardResult.confidence * 100).toFixed(1)}%`);
      console.log(`⭐ Credibility: ${(credibility * 100).toFixed(1)}%`);
      console.log(`✓ Decision: ${accepted ? 'ACCEPTED' : 'REJECTED'}`);
      
      // Return result
      return {
        accepted: accepted,
        credibilityScore: credibility,
        timestamp: new Date().toISOString(),
        
        // Quality
        quality: {
          score: qualityScore,
          passed: qualityScore >= this.MIN_QUALITY
        },
        
        // Hazard detection
        hazard: {
          detected: hazardResult.detected,
          type: hazardResult.type,
          confidence: hazardResult.confidence,
          accuracy: hazardResult.confidence,
          severity: hazardResult.severity,
          description: hazardResult.description,
          isOceanScene: hazardResult.isOceanScene !== false, // Default true unless explicitly false
          allPredictions: hazardResult.allPredictions || [],
          location: location
        },
        
        // Rejection reasons
        rejectionReasons: accepted ? [] : this.getRejectionReasons(qualityScore, hazardResult),
        
        // Map data - ONLY for accepted ocean scenes with hazards
        mapData: accepted && hazardResult.detected && hazardResult.isOceanScene !== false ? {
          shouldDisplayOnMap: true,
          coordinates: location,
          markerType: hazardResult.type,
          severity: hazardResult.severity,
          verificationStatus: 'CNN_VERIFIED',
          credibilityBadge: this.getCredibilityBadge(credibility),
          metadata: {
            verifiedAt: new Date().toISOString(),
            accuracyScore: hazardResult.confidence,
            qualityScore: qualityScore,
            model: 'Nilayan87/ocean_hazard',
            oceanValidated: true
          }
        } : null
      };
      
    } catch (error) {
      console.error('❌ CNN Verification Error:', error);
      console.error('Error details:', error.message);
      
      return {
        accepted: false,
        credibilityScore: 0,
        error: error.message,
        errorDetails: error.toString(),
        rejectionReasons: [`Technical error: ${error.message}`],
        quality: { score: 0, passed: false },
        hazard: { detected: false, type: 'error', confidence: 0 }
      };
    }
  }

  /**
   * Optimize image for CNN processing
   */
  async optimizeImage(imageUri) {
    try {
      console.log('🔧 Optimizing image for CNN...');
      
      const manipulated = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          { resize: { width: 640 } } // Optimal size for Hugging Face models
        ],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: false
        }
      );
      
      console.log('✓ Image optimized:', manipulated.uri);
      return manipulated.uri;
      
    } catch (error) {
      console.error('⚠️ Optimization failed, using original:', error.message);
      return imageUri;
    }
  }

  /**
   * Check image quality
   */
  async checkQuality(imageUri) {
    try {
      const info = await FileSystem.getInfoAsync(imageUri);
      const size = info.size || 0;
      
      // Quality based on file size
      // Good quality: > 100KB, Poor quality: < 20KB
      let score = 0.5; // Default medium quality
      
      if (size > 100000) {
        score = 0.9; // High quality
      } else if (size > 50000) {
        score = 0.7; // Good quality
      } else if (size > 20000) {
        score = 0.5; // Acceptable quality
      } else {
        score = 0.3; // Low quality
      }
      
      console.log(`✓ Quality score: ${(score * 100).toFixed(1)}% (${Math.round(size / 1024)}KB)`);
      return score;
      
    } catch (error) {
      console.error('⚠️ Quality check failed:', error.message);
      return 0.5; // Default to medium quality
    }
  }

  /**
   * Detect hazards using CNN model
   */
  async detectHazardWithCNN(imageUri) {
    try {
      console.log('🤖 Calling Hugging Face CNN model...');
      
      // Check API key
      if (!this.apiKey) {
        throw new Error('Hugging Face API key not configured. Add HUGGINGFACE_API_KEY to .env file');
      }
      
      // Read image as base64
      console.log('📄 Reading image as base64...');
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      console.log(`✓ Image encoded (${Math.round(base64.length / 1024)}KB base64)`);
      
      // Call Hugging Face API
      console.log('🌐 Sending to Hugging Face API...');
      const response = await fetch(this.hazardModelUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: base64,
          options: {
            wait_for_model: true // Wait for model to load if needed
          }
        })
      });
      
      console.log('✓ Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error:', errorText);
        
        if (response.status === 503) {
          throw new Error('Model is loading. Please wait 20 seconds and try again.');
        } else if (response.status === 401) {
          throw new Error('Invalid API key. Check your HUGGINGFACE_API_KEY in .env');
        } else {
          throw new Error(`API error: ${response.status}`);
        }
      }
      
      const data = await response.json();
      console.log('✓ CNN Response received:', JSON.stringify(data).substring(0, 200));
      
      // Parse predictions
      if (!data || !data[0] || !Array.isArray(data[0])) {
        throw new Error('Unexpected API response format');
      }
      
      const predictions = data[0];
      const topPrediction = predictions[0];
      
      const hazardType = this.mapHazardLabel(topPrediction.label);
      const confidence = topPrediction.score;
      
      // ⚠️ CRITICAL: Check if this is an ocean-related image
      const isOceanScene = this.validateOceanScene(predictions, hazardType, confidence);
      
      if (!isOceanScene.valid) {
        console.log(`❌ NOT AN OCEAN IMAGE! Reason: ${isOceanScene.reason}`);
        return {
          detected: false,
          type: 'not_ocean',
          confidence: 0,
          severity: 'invalid',
          description: isOceanScene.reason,
          isOceanScene: false,
          rejectionReason: isOceanScene.reason,
          allPredictions: predictions.slice(0, 3).map(p => ({
            label: this.mapHazardLabel(p.label),
            confidence: p.score
          }))
        };
      }
      
      const detected = confidence >= this.MIN_CONFIDENCE && hazardType !== 'safe';
      
      console.log(`✓ Top prediction: ${hazardType} (${(confidence * 100).toFixed(1)}%)`);
      console.log(`✓ Ocean scene validated: YES`);
      
      return {
        detected: detected,
        type: hazardType,
        confidence: confidence,
        severity: this.getSeverity(hazardType, confidence),
        description: this.getDescription(hazardType, confidence),
        isOceanScene: true,
        allPredictions: predictions.slice(0, 3).map(p => ({
          label: this.mapHazardLabel(p.label),
          confidence: p.score
        }))
      };
      
    } catch (error) {
      console.error('❌ CNN Detection Error:', error.message);
      throw error; // Re-throw to be caught by main function
    }
  }

  /**
   * Validate if image is an ocean/water scene
   */
  validateOceanScene(predictions, topType, topConfidence) {
    console.log('🌊 Validating ocean scene...');
    
    // List of valid ocean-related labels
    const oceanKeywords = [
      'ocean', 'sea', 'water', 'wave', 'beach', 'coast', 'shore', 
      'marine', 'surf', 'tide', 'shark', 'jellyfish', 'fish',
      'pollution', 'oil', 'algae', 'debris', 'spill', 'safe',
      'hazard', 'swim', 'drown', 'boat', 'ship', 'aquatic'
    ];
    
    // Check if top prediction contains ocean-related keywords
    const topLabel = topType.toLowerCase();
    const isOceanRelated = oceanKeywords.some(keyword => topLabel.includes(keyword));
    
    if (isOceanRelated && topConfidence > 0.4) {
      console.log(`✓ Valid ocean image detected: ${topType}`);
      return { valid: true };
    }
    
    // Check top 3 predictions for any ocean-related content
    let hasOceanContent = false;
    for (const pred of predictions.slice(0, 3)) {
      const label = pred.label.toLowerCase();
      const isRelevant = oceanKeywords.some(keyword => label.includes(keyword));
      if (isRelevant && pred.score > 0.3) {
        hasOceanContent = true;
        console.log(`✓ Ocean content found in predictions: ${label} (${(pred.score * 100).toFixed(1)}%)`);
        break;
      }
    }
    
    if (!hasOceanContent) {
      return {
        valid: false,
        reason: '❌ This is not an ocean/water image. Please upload photos of ocean, beach, or marine environments only.'
      };
    }
    
    // If confidence is too low for ocean content
    if (topConfidence < 0.4) {
      return {
        valid: false,
        reason: '❌ Image unclear or not ocean-related. Please take a clear photo of ocean/water scenes.'
      };
    }
    
    return { valid: true };
  }

  /**
   * Calculate overall credibility
   */
  calculateCredibility(qualityScore, confidence) {
    // Weighted average: 40% quality + 60% CNN confidence
    return (qualityScore * 0.4) + (confidence * 0.6);
  }

  /**
   * Should we accept this media?
   */
  shouldAccept(qualityScore, confidence, credibility, hazardResult) {
    // CRITICAL: Reject if not an ocean scene
    if (hazardResult.isOceanScene === false) {
      console.log('❌ Rejected: Not an ocean image');
      return false;
    }
    
    return qualityScore >= this.MIN_QUALITY && 
           confidence >= this.MIN_CONFIDENCE &&
           credibility >= 0.55; // Overall 55% minimum
  }

  /**
   * Get rejection reasons
   */
  getRejectionReasons(qualityScore, hazardResult) {
    const reasons = [];
    
    // MOST IMPORTANT: Not an ocean image
    if (hazardResult.isOceanScene === false) {
      reasons.push('🚫 NOT AN OCEAN/WATER IMAGE');
      reasons.push(hazardResult.rejectionReason || hazardResult.description);
      reasons.push('');
      reasons.push('✓ Only upload images of:');
      reasons.push('  • Ocean, sea, or beach');
      reasons.push('  • Waves or tides');
      reasons.push('  • Marine life or hazards');
      reasons.push('  • Coastal environments');
      reasons.push('');
      reasons.push('✗ Do not upload:');
      reasons.push('  • Indoor photos');
      reasons.push('  • Phones, devices, or objects');
      reasons.push('  • People or selfies');
      reasons.push('  • Random images');
      return reasons; // Return early, this is the main issue
    }
    
    if (qualityScore < this.MIN_QUALITY) {
      reasons.push(`❌ Poor image quality (${(qualityScore * 100).toFixed(1)}% < ${this.MIN_QUALITY * 100}%)`);
      reasons.push('💡 Tip: Use better lighting and stable camera');
    }
    
    if (hazardResult.confidence < this.MIN_CONFIDENCE) {
      reasons.push(`❌ Low detection confidence (${(hazardResult.confidence * 100).toFixed(1)}% < ${this.MIN_CONFIDENCE * 100}%)`);
      reasons.push('💡 Tip: Take clearer photo of the hazard');
    }
    
    if (!hazardResult.detected && hazardResult.confidence < 0.5) {
      reasons.push('⚠️ Unable to detect hazard clearly');
      reasons.push('💡 Tip: Ensure hazard is visible in photo');
    }
    
    return reasons;
  }

  /**
   * Get credibility badge
   */
  getCredibilityBadge(score) {
    if (score >= 0.85) return { text: '⭐ HIGHLY VERIFIED', color: '#4CAF50' };
    if (score >= 0.75) return { text: '✓ VERIFIED', color: '#2196F3' };
    if (score >= 0.65) return { text: '✓ Confirmed', color: '#00BCD4' };
    if (score >= 0.55) return { text: '~ Likely', color: '#FF9800' };
    return { text: '? Unverified', color: '#9E9E9E' };
  }

  /**
   * Map model labels to hazard types
   */
  mapHazardLabel(label) {
    if (!label) return 'unknown';
    const labelLower = label.toLowerCase();
    
    if (labelLower.includes('wave') || labelLower.includes('surf')) return 'high_waves';
    if (labelLower.includes('shark')) return 'shark';
    if (labelLower.includes('jellyfish')) return 'jellyfish';
    if (labelLower.includes('pollution') || labelLower.includes('plastic')) return 'pollution';
    if (labelLower.includes('oil')) return 'oil_spill';
    if (labelLower.includes('debris') || labelLower.includes('trash')) return 'debris';
    if (labelLower.includes('algae') || labelLower.includes('bloom')) return 'algae_bloom';
    if (labelLower.includes('drown') || labelLower.includes('distress')) return 'drowning';
    if (labelLower.includes('safe') || labelLower.includes('normal') || labelLower.includes('clear')) return 'safe';
    
    return labelLower.replace(/[^a-z0-9]/g, '_');
  }

  /**
   * Get severity level
   */
  getSeverity(hazardType, confidence) {
    const criticalHazards = ['shark', 'drowning', 'high_waves'];
    const highHazards = ['jellyfish', 'oil_spill'];
    const mediumHazards = ['pollution', 'debris'];
    const lowHazards = ['algae_bloom'];
    
    if (criticalHazards.includes(hazardType) && confidence > 0.7) return 'critical';
    if (criticalHazards.includes(hazardType) || (highHazards.includes(hazardType) && confidence > 0.65)) return 'high';
    if (highHazards.includes(hazardType) || (mediumHazards.includes(hazardType) && confidence > 0.6)) return 'medium';
    if (mediumHazards.includes(hazardType) || lowHazards.includes(hazardType)) return 'low';
    if (hazardType === 'safe') return 'safe';
    
    return 'unknown';
  }

  /**
   * Get description
   */
  getDescription(hazardType, confidence) {
    const descriptions = {
      high_waves: `Dangerous wave conditions detected with ${(confidence * 100).toFixed(1)}% confidence`,
      shark: `Marine predator detected with ${(confidence * 100).toFixed(1)}% confidence`,
      jellyfish: `Venomous jellyfish detected with ${(confidence * 100).toFixed(1)}% confidence`,
      pollution: `Water pollution detected with ${(confidence * 100).toFixed(1)}% confidence`,
      oil_spill: `Oil contamination detected with ${(confidence * 100).toFixed(1)}% confidence`,
      debris: `Marine debris detected with ${(confidence * 100).toFixed(1)}% confidence`,
      algae_bloom: `Harmful algae bloom detected with ${(confidence * 100).toFixed(1)}% confidence`,
      drowning: `Person in distress detected with ${(confidence * 100).toFixed(1)}% confidence`,
      safe: `No hazards detected - safe conditions (${(confidence * 100).toFixed(1)}% confidence)`
    };
    
    return descriptions[hazardType] || `${hazardType} detected with ${(confidence * 100).toFixed(1)}% confidence`;
  }

  /**
   * Test API connection
   */
  async testConnection() {
    try {
      console.log('🧪 Testing Hugging Face API connection...');
      console.log('🔑 API Key:', this.apiKey ? 'Configured' : 'NOT CONFIGURED');
      
      if (!this.apiKey) {
        return {
          success: false,
          message: 'API key not configured. Add HUGGINGFACE_API_KEY to .env file'
        };
      }
      
      const response = await fetch(this.hazardModelUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });
      
      console.log('✓ Connection test status:', response.status);
      
      if (response.ok) {
        return {
          success: true,
          message: 'API connection successful!'
        };
      } else {
        return {
          success: false,
          message: `API error: ${response.status}`
        };
      }
      
    } catch (error) {
      console.error('❌ Connection test failed:', error.message);
      return {
        success: false,
        message: error.message
      };
    }
  }
}

// Export singleton instance
const workingCNNVerification = new WorkingCNNVerification();
export default workingCNNVerification;
