/**
 * Hugging Face Ocean Hazard Classifier Service
 * Model: Nilayan87/ocean_hazard
 * 
 * This service uses the Hugging Face Inference API to classify
 * ocean hazards from images captured via camera or gallery.
 */

import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import Constants from 'expo-constants';

class HazardClassifier {
  constructor() {
    // Get API key from environment variables
    this.apiKey = Constants.expoConfig?.extra?.huggingfaceApiKey || '';
    this.modelId = 'Nilayan87/ocean_hazard';
    this.apiUrl = `https://api-inference.huggingface.co/models/${this.modelId}`;
    
    // Hazard severity mapping (customize based on your model's labels)
    this.severityMap = {
      'high_waves': 'critical',
      'shark': 'critical',
      'drowning': 'critical',
      'jellyfish': 'high',
      'oil_spill': 'high',
      'pollution': 'medium',
      'debris': 'medium',
      'algae_bloom': 'low',
      'safe': 'safe'
    };

    // Risk score calculation based on label
    this.riskScoreMap = {
      'critical': 90,
      'high': 75,
      'medium': 50,
      'low': 25,
      'safe': 0
    };
  }

  /**
   * Main function to classify ocean hazard from image
   * @param {string} imageUri - URI of the image to classify
   * @param {object} options - Optional configuration
   * @returns {Promise<object>} Classification results
   */
  async classifyHazardImage(imageUri, options = {}) {
    try {
      console.log('🔍 Starting Hugging Face hazard classification...');

      // Validate API key
      if (!this.apiKey || this.apiKey === '') {
        return this.getFallbackResult('API key not configured. Please add HUGGINGFACE_API_KEY to your .env file');
      }

      // Validate image URI
      if (!imageUri) {
        throw new Error('Image URI is required');
      }

      // Step 1: Optimize image before upload
      const optimizedImage = await this.optimizeImage(imageUri, options);

      // Step 2: Convert image to base64 or blob
      const imageData = await this.prepareImageData(optimizedImage.uri);

      // Step 3: Send to Hugging Face API
      const predictions = await this.sendToHuggingFace(imageData);

      // Step 4: Process and format results
      const result = this.formatResults(predictions);

      console.log('✅ Classification complete:', result);
      return result;

    } catch (error) {
      console.error('❌ Hazard classification error:', error);
      return this.handleError(error);
    }
  }

  /**
   * Optimize image size and quality for API upload
   * Reduces payload size and improves performance
   */
  async optimizeImage(imageUri, options = {}) {
    try {
      console.log('🖼️ Optimizing image...');

      const manipResult = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          // Resize to max width of 800px (maintains aspect ratio)
          { resize: { width: options.maxWidth || 800 } }
        ],
        {
          // Compress to 80% quality (balance between size and clarity)
          compress: options.compress || 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: false
        }
      );

      console.log('✅ Image optimized:', {
        width: manipResult.width,
        height: manipResult.height
      });

      return manipResult;

    } catch (error) {
      console.warn('⚠️ Image optimization failed, using original:', error);
      return { uri: imageUri };
    }
  }

  /**
   * Prepare image data for API upload
   * Reads image file and converts to base64
   */
  async prepareImageData(imageUri) {
    try {
      console.log('📦 Preparing image data...');

      // Read image as base64
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return base64;

    } catch (error) {
      throw new Error(`Failed to read image: ${error.message}`);
    }
  }

  /**
   * Send image to Hugging Face Inference API
   * Uses fetch with proper headers and error handling
   */
  async sendToHuggingFace(imageBase64) {
    try {
      console.log('🚀 Sending to Hugging Face API...');

      // Convert base64 to blob for multipart upload
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: imageBase64,
          options: {
            wait_for_model: true, // Wait if model is loading
            use_cache: true       // Use cached results if available
          }
        }),
      });

      // Handle HTTP errors
      if (!response.ok) {
        const errorText = await response.text();
        
        if (response.status === 401) {
          throw new Error('Invalid API key. Please check your HUGGINGFACE_API_KEY');
        } else if (response.status === 503) {
          throw new Error('Model is loading. Please try again in a few moments');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later');
        } else {
          throw new Error(`API Error ${response.status}: ${errorText}`);
        }
      }

      const predictions = await response.json();
      console.log('📊 Raw predictions:', predictions);

      return predictions;

    } catch (error) {
      if (error.message.includes('Network request failed')) {
        throw new Error('No internet connection. Please check your network');
      }
      throw error;
    }
  }

  /**
   * Format API response into user-friendly result
   * Maps predictions to hazard types with confidence scores
   */
  formatResults(predictions) {
    try {
      // Hugging Face returns array of predictions
      // Format: [{ label: 'high_waves', score: 0.95 }, ...]
      
      if (!predictions || !Array.isArray(predictions) || predictions.length === 0) {
        return this.getFallbackResult('No predictions returned from model');
      }

      // Sort by confidence (highest first)
      const sorted = predictions.sort((a, b) => b.score - a.score);

      // Get top prediction
      const topPrediction = sorted[0];
      const label = topPrediction.label.toLowerCase();
      const confidence = (topPrediction.score * 100).toFixed(1);

      // Determine severity
      const severity = this.severityMap[label] || 'medium';
      const riskScore = this.getRiskScore(severity, topPrediction.score);

      // Format all predictions
      const allPredictions = sorted.slice(0, 3).map(pred => ({
        label: pred.label,
        confidence: (pred.score * 100).toFixed(1),
        severity: this.severityMap[pred.label.toLowerCase()] || 'medium'
      }));

      return {
        success: true,
        hazard_detected: label !== 'safe',
        primary_hazard: {
          type: label,
          confidence: parseFloat(confidence),
          severity: severity,
          description: this.getHazardDescription(label),
          recommendations: this.getRecommendations(label)
        },
        risk_score: riskScore,
        all_predictions: allPredictions,
        is_safe: severity === 'safe',
        timestamp: new Date().toISOString(),
        model: this.modelId
      };

    } catch (error) {
      console.error('Error formatting results:', error);
      return this.getFallbackResult('Failed to process model results');
    }
  }

  /**
   * Calculate overall risk score
   * Combines severity level with confidence
   */
  getRiskScore(severity, confidence) {
    const baseSeverity = this.riskScoreMap[severity] || 50;
    const adjustedScore = baseSeverity * confidence;
    return Math.min(100, Math.round(adjustedScore));
  }

  /**
   * Get human-readable hazard description
   */
  getHazardDescription(label) {
    const descriptions = {
      'high_waves': 'Dangerous wave conditions detected with potential for injury',
      'shark': 'Marine predator detected - immediate evacuation recommended',
      'drowning': 'Person in distress detected - EMERGENCY RESPONSE REQUIRED',
      'jellyfish': 'Jellyfish presence detected - risk of stings',
      'oil_spill': 'Oil contamination detected on water surface',
      'pollution': 'Water pollution and debris detected',
      'debris': 'Hazardous debris floating in water',
      'algae_bloom': 'Harmful algae bloom detected',
      'safe': 'No significant hazards detected in this area'
    };

    return descriptions[label] || 'Ocean hazard detected';
  }

  /**
   * Get safety recommendations based on hazard type
   */
  getRecommendations(label) {
    const recommendations = {
      'high_waves': [
        'Avoid entering water',
        'Alert swimmers to evacuate',
        'Monitor wave conditions',
        'Contact lifeguards'
      ],
      'shark': [
        '🚨 EVACUATE WATER IMMEDIATELY',
        'Sound shark alarm',
        'Close beach area',
        'Contact marine patrol'
      ],
      'drowning': [
        '🚨 CALL EMERGENCY SERVICES NOW',
        'Alert lifeguards immediately',
        'Deploy rescue equipment',
        'Clear rescue path'
      ],
      'jellyfish': [
        'Post jellyfish warnings',
        'Alert swimmers',
        'Close affected areas',
        'Contact marine biologist'
      ],
      'oil_spill': [
        'Report to coast guard',
        'Avoid water contact',
        'Deploy containment booms',
        'Contact environmental team'
      ],
      'pollution': [
        'Report to authorities',
        'Avoid water contact',
        'Schedule cleanup',
        'Post warning signs'
      ],
      'debris': [
        'Mark hazardous debris',
        'Schedule cleanup',
        'Alert swimmers',
        'Report to authorities'
      ],
      'algae_bloom': [
        'Test water for toxins',
        'Post health warnings',
        'Avoid water contact',
        'Monitor bloom progression'
      ],
      'safe': [
        'Conditions appear normal',
        'Continue monitoring',
        'Follow standard safety protocols'
      ]
    };

    return recommendations[label] || ['Monitor conditions', 'Exercise caution'];
  }

  /**
   * Handle errors with user-friendly messages
   */
  handleError(error) {
    let userMessage = 'Failed to analyze image';
    let errorType = 'unknown';

    if (error.message.includes('API key')) {
      userMessage = 'API key not configured';
      errorType = 'api_key';
    } else if (error.message.includes('Network') || error.message.includes('internet')) {
      userMessage = 'No internet connection';
      errorType = 'network';
    } else if (error.message.includes('Model is loading')) {
      userMessage = 'AI model is starting up. Please try again in 10 seconds';
      errorType = 'model_loading';
    } else if (error.message.includes('Rate limit')) {
      userMessage = 'Too many requests. Please wait a moment';
      errorType = 'rate_limit';
    }

    return {
      success: false,
      error: userMessage,
      error_type: errorType,
      error_details: error.message,
      fallback_available: true,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Provide offline fallback when API is unavailable
   */
  getFallbackResult(reason) {
    return {
      success: false,
      error: reason,
      fallback_mode: true,
      message: 'Using offline mode. Limited functionality available.',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Quick health check for API connection
   */
  async testConnection() {
    try {
      const response = await fetch(this.apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      return {
        connected: response.ok,
        status: response.status,
        message: response.ok ? 'API connection successful' : 'API connection failed'
      };

    } catch (error) {
      return {
        connected: false,
        error: error.message
      };
    }
  }
}

// Export singleton instance
export default new HazardClassifier();
