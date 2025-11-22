import { supabase } from '../config/supabase';
import simpleNotifications from './simpleNotifications';

class ReportValidationService {
  constructor() {
    this.validationCache = new Map();
    this.userValidations = new Map();
    this.validationThresholds = {
      auto_verify: 5, // Auto-verify after 5 confirmations
      high_confidence: 3, // High confidence after 3 confirmations
      suspicious: -2, // Mark suspicious after 2 rejections
    };
  }

  // Submit validation for a report
  async validateReport(reportId, userId, validationType, evidence = null) {
    try {
      const validation = {
        id: `validation_${Date.now()}_${userId}`,
        report_id: reportId,
        user_id: userId,
        validation_type: validationType, // 'confirm', 'reject', 'additional_info'
        evidence: evidence,
        timestamp: new Date().toISOString(),
        user_location: await this.getUserLocation(),
        credibility_score: await this.calculateUserCredibility(userId)
      };

      // Check if user already validated this report
      if (this.hasUserValidated(reportId, userId)) {
        throw new Error('You have already validated this report');
      }

      // Save validation
      await this.saveValidation(validation);
      
      // Update validation cache
      this.updateValidationCache(reportId, validation);
      
      // Check if report should be auto-verified
      await this.checkAutoVerification(reportId);
      
      // Send confirmation to user
      await this.sendValidationConfirmation(validation);
      
      return validation;
    } catch (error) {
      console.error('Error validating report:', error);
      throw error;
    }
  }

  // Check if user has already validated a report
  hasUserValidated(reportId, userId) {
    const reportValidations = this.validationCache.get(reportId) || [];
    return reportValidations.some(v => v.user_id === userId);
  }

  // Get user's current location for validation
  async getUserLocation() {
    try {
      // In a real app, this would use expo-location
      return {
        latitude: 19.0760 + (Math.random() - 0.5) * 0.1,
        longitude: 72.8777 + (Math.random() - 0.5) * 0.1,
        accuracy: Math.random() * 100 + 10
      };
    } catch (error) {
      console.error('Error getting user location:', error);
      return null;
    }
  }

  // Calculate user credibility score
  async calculateUserCredibility(userId) {
    try {
      // Factors for credibility scoring
      const userStats = await this.getUserValidationStats(userId);
      
      let credibilityScore = 0.5; // Base score
      
      // Accuracy of previous validations
      if (userStats.total_validations > 0) {
        const accuracy = userStats.correct_validations / userStats.total_validations;
        credibilityScore += accuracy * 0.3;
      }
      
      // User type bonus
      const userProfile = await this.getUserProfile(userId);
      if (userProfile.user_type === 'authority') credibilityScore += 0.3;
      else if (userProfile.user_type === 'organization') credibilityScore += 0.2;
      
      // Experience bonus
      if (userStats.total_validations > 50) credibilityScore += 0.1;
      else if (userStats.total_validations > 20) credibilityScore += 0.05;
      
      // Recent activity bonus
      if (userStats.recent_activity > 5) credibilityScore += 0.05;
      
      return Math.min(credibilityScore, 1.0);
    } catch (error) {
      console.error('Error calculating user credibility:', error);
      return 0.5; // Default credibility
    }
  }

  // Get user validation statistics
  async getUserValidationStats(userId) {
    // Mock data - in real app, query from database
    return {
      total_validations: Math.floor(Math.random() * 100) + 10,
      correct_validations: Math.floor(Math.random() * 80) + 8,
      recent_activity: Math.floor(Math.random() * 10),
      reputation_score: Math.random() * 0.4 + 0.6
    };
  }

  // Get user profile
  async getUserProfile(userId) {
    // Mock data - in real app, query from database
    return {
      user_type: ['individual', 'organization', 'authority'][Math.floor(Math.random() * 3)],
      verification_level: Math.floor(Math.random() * 5) + 1,
      join_date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    };
  }

  // Save validation to database
  async saveValidation(validation) {
    try {
      const { data, error } = await supabase
        .from('report_validations')
        .insert([{
          report_id: validation.report_id,
          user_id: validation.user_id,
          validation_type: validation.validation_type,
          evidence: validation.evidence,
          user_location: validation.user_location,
          credibility_score: validation.credibility_score,
          created_at: validation.timestamp
        }]);

      if (error) throw error;
      
      console.log('✅ Validation saved to database');
    } catch (error) {
      console.error('Error saving validation:', error);
      // Continue with local storage for demo
    }
  }

  // Update validation cache
  updateValidationCache(reportId, validation) {
    const reportValidations = this.validationCache.get(reportId) || [];
    reportValidations.push(validation);
    this.validationCache.set(reportId, reportValidations);
    
    // Update user validations
    const userValidations = this.userValidations.get(validation.user_id) || [];
    userValidations.push(validation);
    this.userValidations.set(validation.user_id, userValidations);
  }

  // Check if report should be auto-verified
  async checkAutoVerification(reportId) {
    const validations = this.validationCache.get(reportId) || [];
    const validationScore = this.calculateValidationScore(validations);
    
    if (validationScore.confirmations >= this.validationThresholds.auto_verify) {
      await this.autoVerifyReport(reportId, validationScore);
    } else if (validationScore.net_score <= this.validationThresholds.suspicious) {
      await this.flagReportAsSuspicious(reportId, validationScore);
    }
  }

  // Calculate validation score for a report
  calculateValidationScore(validations) {
    let confirmations = 0;
    let rejections = 0;
    let weightedScore = 0;
    let totalWeight = 0;
    
    validations.forEach(validation => {
      const weight = validation.credibility_score || 0.5;
      totalWeight += weight;
      
      if (validation.validation_type === 'confirm') {
        confirmations++;
        weightedScore += weight;
      } else if (validation.validation_type === 'reject') {
        rejections++;
        weightedScore -= weight;
      }
    });
    
    return {
      confirmations,
      rejections,
      net_score: confirmations - rejections,
      weighted_score: totalWeight > 0 ? weightedScore / totalWeight : 0,
      total_validations: validations.length,
      confidence_level: this.getConfidenceLevel(confirmations, rejections, totalWeight)
    };
  }

  // Get confidence level based on validations
  getConfidenceLevel(confirmations, rejections, totalWeight) {
    const netScore = confirmations - rejections;
    const totalValidations = confirmations + rejections;
    
    if (totalValidations === 0) return 'unverified';
    if (netScore >= 5) return 'very_high';
    if (netScore >= 3) return 'high';
    if (netScore >= 1) return 'medium';
    if (netScore >= -1) return 'low';
    return 'very_low';
  }

  // Auto-verify report
  async autoVerifyReport(reportId, validationScore) {
    try {
      await supabase
        .from('hazard_reports')
        .update({
          status: 'community_verified',
          verification_score: validationScore.weighted_score,
          confidence_level: validationScore.confidence_level,
          verified_at: new Date().toISOString()
        })
        .eq('id', reportId);

      // Notify relevant users
      await simpleNotifications.showAlert(
        '✅ Report Community Verified',
        `A hazard report has been verified by the community with ${validationScore.confirmations} confirmations.`
      );

      console.log(`🎉 Report ${reportId} auto-verified by community`);
    } catch (error) {
      console.error('Error auto-verifying report:', error);
    }
  }

  // Flag report as suspicious
  async flagReportAsSuspicious(reportId, validationScore) {
    try {
      await supabase
        .from('hazard_reports')
        .update({
          status: 'suspicious',
          verification_score: validationScore.weighted_score,
          confidence_level: validationScore.confidence_level,
          flagged_at: new Date().toISOString()
        })
        .eq('id', reportId);

      console.log(`⚠️ Report ${reportId} flagged as suspicious`);
    } catch (error) {
      console.error('Error flagging report:', error);
    }
  }

  // Send validation confirmation
  async sendValidationConfirmation(validation) {
    const actionText = validation.validation_type === 'confirm' ? 'confirmed' : 'reported concerns about';
    
    await simpleNotifications.showAlert(
      '👥 Validation Recorded',
      `Thank you! You have ${actionText} this hazard report. Your contribution helps keep our community safe.`
    );
  }

  // Get validation statistics for a report
  getReportValidationStats(reportId) {
    const validations = this.validationCache.get(reportId) || [];
    return this.calculateValidationScore(validations);
  }

  // Get reports needing validation
  getReportsNeedingValidation(userLocation = null, radius = 10) {
    // Mock data for reports needing validation
    const mockReports = [
      {
        id: 'report_validation_1',
        title: 'Plastic Debris Accumulation',
        description: 'Large amount of plastic waste washed ashore',
        hazard_type: 'marine_debris',
        severity: 'medium',
        location: 'Juhu Beach, Mumbai',
        latitude: 19.1075,
        longitude: 72.8263,
        submitted_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        distance: 2.3, // km from user
        validation_stats: {
          confirmations: 1,
          rejections: 0,
          total_validations: 1,
          confidence_level: 'low'
        },
        images: ['plastic_debris_1.jpg'],
        submitted_by: 'beach_cleaner_mumbai'
      },
      {
        id: 'report_validation_2',
        title: 'Unusual Fish Behavior',
        description: 'Large school of fish swimming in circles near shore',
        hazard_type: 'unusual_activity',
        severity: 'low',
        location: 'Bandra Bandstand',
        latitude: 19.0544,
        longitude: 72.8181,
        submitted_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        distance: 5.7, // km from user
        validation_stats: {
          confirmations: 0,
          rejections: 0,
          total_validations: 0,
          confidence_level: 'unverified'
        },
        images: [],
        submitted_by: 'marine_observer'
      },
      {
        id: 'report_validation_3',
        title: 'Strong Undercurrents',
        description: 'Dangerous undercurrents observed, swimmers advised caution',
        hazard_type: 'strong_currents',
        severity: 'high',
        location: 'Versova Beach',
        latitude: 19.1317,
        longitude: 72.8142,
        submitted_at: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
        distance: 8.2, // km from user
        validation_stats: {
          confirmations: 2,
          rejections: 1,
          total_validations: 3,
          confidence_level: 'medium'
        },
        images: ['current_warning.jpg'],
        submitted_by: 'lifeguard_versova'
      }
    ];

    // Filter by radius if user location provided
    if (userLocation && radius) {
      return mockReports.filter(report => report.distance <= radius);
    }

    return mockReports;
  }

  // Get user's validation history
  getUserValidationHistory(userId) {
    return this.userValidations.get(userId) || [];
  }

  // Get validation leaderboard
  getValidationLeaderboard() {
    const leaderboard = [
      {
        user_id: 'user_1',
        username: 'OceanGuardian',
        user_type: 'authority',
        total_validations: 156,
        accuracy_rate: 0.94,
        reputation_score: 0.92,
        recent_activity: 23
      },
      {
        user_id: 'user_2',
        username: 'MarineExpert',
        user_type: 'organization',
        total_validations: 134,
        accuracy_rate: 0.91,
        reputation_score: 0.89,
        recent_activity: 18
      },
      {
        user_id: 'user_3',
        username: 'CoastalWatcher',
        user_type: 'individual',
        total_validations: 89,
        accuracy_rate: 0.87,
        reputation_score: 0.85,
        recent_activity: 12
      },
      {
        user_id: 'user_4',
        username: 'BeachPatrol',
        user_type: 'authority',
        total_validations: 78,
        accuracy_rate: 0.93,
        reputation_score: 0.88,
        recent_activity: 15
      },
      {
        user_id: 'user_5',
        username: 'EcoVolunteer',
        user_type: 'individual',
        total_validations: 67,
        accuracy_rate: 0.82,
        reputation_score: 0.79,
        recent_activity: 9
      }
    ];

    return leaderboard.sort((a, b) => b.reputation_score - a.reputation_score);
  }

  // Initialize mock validations
  initializeMockValidations() {
    // Add some mock validations for demonstration
    const mockValidations = [
      {
        id: 'validation_1',
        report_id: 'report_validation_1',
        user_id: 'user_123',
        validation_type: 'confirm',
        evidence: 'I can see the plastic debris from my location',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        credibility_score: 0.8
      }
    ];

    mockValidations.forEach(validation => {
      this.updateValidationCache(validation.report_id, validation);
    });

    console.log('📊 Mock validations initialized');
  }

  // Cleanup
  cleanup() {
    this.validationCache.clear();
    this.userValidations.clear();
  }
}

export default new ReportValidationService();
