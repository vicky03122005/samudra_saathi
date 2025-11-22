import { supabase } from '../config/supabase';

class AISocialMonitoringService {
  constructor() {
    this.isMonitoring = false;
    this.monitoringInterval = null;
    this.platforms = ['twitter', 'instagram', 'facebook'];
    this.hazardKeywords = [
      'oil spill', 'beached whale', 'marine pollution', 'algal bloom',
      'plastic pollution', 'dead fish', 'coral bleaching', 'tsunami',
      'high waves', 'storm surge', 'coastal flooding', 'marine debris',
      'toxic algae', 'fish kill', 'whale stranding', 'oil leak',
      'chemical spill', 'red tide', 'beach pollution', 'ocean waste'
    ];
    this.locationKeywords = [
      'beach', 'coast', 'ocean', 'sea', 'marine', 'coastal',
      'shoreline', 'harbor', 'port', 'bay', 'gulf', 'strait'
    ];
  }

  // Start AI monitoring of social media platforms
  async startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    console.log('🤖 Starting AI social media monitoring...');
    
    // Simulate real-time monitoring every 2 minutes
    this.monitoringInterval = setInterval(() => {
      this.scanSocialMediaPosts();
    }, 120000);

    // Initial scan
    await this.scanSocialMediaPosts();
  }

  stopMonitoring() {
    this.isMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    console.log('⏹️ Stopped AI social media monitoring');
  }

  // Simulate scanning social media posts
  async scanSocialMediaPosts() {
    console.log('🔍 Scanning social media for ocean hazards...');
    
    const mockPosts = await this.generateMockSocialPosts();
    
    for (const post of mockPosts) {
      const analysis = await this.analyzePost(post);
      
      if (analysis.isHazardRelated && analysis.confidence > 0.7) {
        await this.processDetectedHazard(post, analysis);
      }
    }
  }

  // Generate realistic mock social media posts
  async generateMockSocialPosts() {
    const mockPosts = [
      {
        id: `post_${Date.now()}_1`,
        platform: 'twitter',
        content: 'Massive oil spill spotted near Mumbai harbor! Ships should avoid the area. #OilSpill #MarinePollution #Mumbai',
        author: '@CoastalWatch',
        location: { name: 'Mumbai Harbor', lat: 19.0760, lng: 72.8777 },
        timestamp: new Date().toISOString(),
        images: ['oil_spill_1.jpg', 'oil_spill_2.jpg'],
        engagement: { likes: 245, shares: 89, comments: 34 }
      },
      {
        id: `post_${Date.now()}_2`,
        platform: 'instagram',
        content: 'Heartbreaking to see this whale beached at Marina Beach Chennai. Marine rescue team notified 🐋💔 #SaveWhales #Chennai #MarineRescue',
        author: '@ocean_lover_chennai',
        location: { name: 'Marina Beach, Chennai', lat: 13.0827, lng: 80.2707 },
        timestamp: new Date().toISOString(),
        images: ['whale_stranding.jpg'],
        engagement: { likes: 892, shares: 156, comments: 78 }
      },
      {
        id: `post_${Date.now()}_3`,
        platform: 'facebook',
        content: 'Red tide alert! Unusual algal bloom observed along Goa coastline. Avoid swimming and fishing in affected areas.',
        author: 'Goa Marine Conservation',
        location: { name: 'Goa Coastline', lat: 15.2993, lng: 74.1240 },
        timestamp: new Date().toISOString(),
        images: ['red_tide.jpg', 'algal_bloom.jpg'],
        engagement: { likes: 156, shares: 67, comments: 23 }
      },
      {
        id: `post_${Date.now()}_4`,
        platform: 'twitter',
        content: 'Plastic pollution crisis at Juhu Beach! Tons of waste washed ashore after yesterday\'s storm. Cleanup drive organized for tomorrow.',
        author: '@MumbaiBeachClean',
        location: { name: 'Juhu Beach, Mumbai', lat: 19.1075, lng: 72.8263 },
        timestamp: new Date().toISOString(),
        images: ['plastic_pollution.jpg'],
        engagement: { likes: 445, shares: 234, comments: 67 }
      }
    ];

    return mockPosts;
  }

  // AI analysis of social media posts
  async analyzePost(post) {
    const analysis = {
      isHazardRelated: false,
      hazardType: null,
      severity: 'low',
      confidence: 0,
      location: post.location,
      keywords: [],
      imageAnalysis: null,
      credibilityScore: 0
    };

    // Text analysis for hazard keywords
    const textAnalysis = this.analyzeText(post.content);
    analysis.keywords = textAnalysis.keywords;
    analysis.isHazardRelated = textAnalysis.isHazardRelated;
    analysis.hazardType = textAnalysis.hazardType;

    // Image analysis simulation
    if (post.images && post.images.length > 0) {
      analysis.imageAnalysis = await this.analyzeImages(post.images);
      if (analysis.imageAnalysis.hazardDetected) {
        analysis.isHazardRelated = true;
        analysis.confidence += 0.3;
      }
    }

    // Credibility scoring
    analysis.credibilityScore = this.calculateCredibilityScore(post);
    
    // Overall confidence calculation
    analysis.confidence = this.calculateOverallConfidence(analysis, post);
    
    // Severity assessment
    analysis.severity = this.assessSeverity(analysis, post);

    return analysis;
  }

  // Analyze text content for hazard keywords
  analyzeText(content) {
    const lowerContent = content.toLowerCase();
    const foundKeywords = [];
    let hazardType = null;
    let isHazardRelated = false;

    // Check for hazard keywords
    this.hazardKeywords.forEach(keyword => {
      if (lowerContent.includes(keyword.toLowerCase())) {
        foundKeywords.push(keyword);
        isHazardRelated = true;
        
        // Determine hazard type
        if (keyword.includes('oil')) hazardType = 'oil_spill';
        else if (keyword.includes('whale')) hazardType = 'unusual_activity';
        else if (keyword.includes('algal') || keyword.includes('red tide')) hazardType = 'algal_bloom';
        else if (keyword.includes('plastic') || keyword.includes('debris')) hazardType = 'marine_debris';
        else if (keyword.includes('wave') || keyword.includes('tsunami')) hazardType = 'high_waves';
        else hazardType = 'marine_pollution';
      }
    });

    // Check for location keywords
    this.locationKeywords.forEach(keyword => {
      if (lowerContent.includes(keyword.toLowerCase())) {
        foundKeywords.push(keyword);
      }
    });

    return {
      keywords: foundKeywords,
      isHazardRelated,
      hazardType
    };
  }

  // Simulate AI image analysis
  async analyzeImages(images) {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));

    const imageAnalysis = {
      hazardDetected: false,
      hazardType: null,
      confidence: 0,
      objects: []
    };

    // Simulate AI detection based on image names
    images.forEach(imageName => {
      if (imageName.includes('oil_spill')) {
        imageAnalysis.hazardDetected = true;
        imageAnalysis.hazardType = 'oil_spill';
        imageAnalysis.confidence = 0.92;
        imageAnalysis.objects.push('oil_slick', 'contaminated_water');
      } else if (imageName.includes('whale')) {
        imageAnalysis.hazardDetected = true;
        imageAnalysis.hazardType = 'unusual_activity';
        imageAnalysis.confidence = 0.89;
        imageAnalysis.objects.push('marine_mammal', 'beached_whale');
      } else if (imageName.includes('plastic') || imageName.includes('pollution')) {
        imageAnalysis.hazardDetected = true;
        imageAnalysis.hazardType = 'marine_debris';
        imageAnalysis.confidence = 0.85;
        imageAnalysis.objects.push('plastic_waste', 'marine_litter');
      } else if (imageName.includes('algal') || imageName.includes('red_tide')) {
        imageAnalysis.hazardDetected = true;
        imageAnalysis.hazardType = 'algal_bloom';
        imageAnalysis.confidence = 0.88;
        imageAnalysis.objects.push('algal_bloom', 'discolored_water');
      }
    });

    return imageAnalysis;
  }

  // Calculate credibility score based on source and engagement
  calculateCredibilityScore(post) {
    let score = 0.5; // Base score

    // Author credibility
    if (post.author.includes('official') || post.author.includes('gov')) score += 0.3;
    if (post.author.includes('news') || post.author.includes('media')) score += 0.2;
    if (post.author.includes('conservation') || post.author.includes('marine')) score += 0.2;
    if (post.author.includes('watch') || post.author.includes('alert')) score += 0.1;

    // Engagement metrics
    const totalEngagement = post.engagement.likes + post.engagement.shares + post.engagement.comments;
    if (totalEngagement > 1000) score += 0.2;
    else if (totalEngagement > 500) score += 0.1;
    else if (totalEngagement > 100) score += 0.05;

    // Platform reliability
    if (post.platform === 'twitter') score += 0.1; // Real-time nature
    if (post.platform === 'facebook') score += 0.05; // Community verification

    return Math.min(score, 1.0);
  }

  // Calculate overall confidence
  calculateOverallConfidence(analysis, post) {
    let confidence = 0;

    // Keyword match confidence
    if (analysis.keywords.length > 0) {
      confidence += Math.min(analysis.keywords.length * 0.15, 0.4);
    }

    // Image analysis confidence
    if (analysis.imageAnalysis && analysis.imageAnalysis.hazardDetected) {
      confidence += analysis.imageAnalysis.confidence * 0.4;
    }

    // Credibility boost
    confidence += analysis.credibilityScore * 0.2;

    // Location specificity
    if (post.location && post.location.lat && post.location.lng) {
      confidence += 0.1;
    }

    return Math.min(confidence, 1.0);
  }

  // Assess hazard severity
  assessSeverity(analysis, post) {
    const content = post.content.toLowerCase();
    
    // Critical indicators
    if (content.includes('massive') || content.includes('major') || 
        content.includes('emergency') || content.includes('evacuation') ||
        content.includes('critical') || content.includes('disaster')) {
      return 'critical';
    }

    // High severity indicators
    if (content.includes('large') || content.includes('significant') ||
        content.includes('dangerous') || content.includes('warning') ||
        content.includes('alert') || content.includes('avoid')) {
      return 'high';
    }

    // Medium severity indicators
    if (content.includes('moderate') || content.includes('concerning') ||
        content.includes('unusual') || content.includes('observed')) {
      return 'medium';
    }

    return 'low';
  }

  // Process detected hazard and create report
  async processDetectedHazard(post, analysis) {
    const hazardReport = {
      id: `ai_${post.id}`,
      source: 'ai_monitoring',
      platform: post.platform,
      original_post_id: post.id,
      hazard_type: analysis.hazardType,
      title: this.generateHazardTitle(analysis),
      description: post.content,
      location: analysis.location,
      severity: analysis.severity,
      confidence: analysis.confidence,
      credibility_score: analysis.credibilityScore,
      keywords: analysis.keywords,
      author: post.author,
      timestamp: post.timestamp,
      images: post.images || [],
      engagement: post.engagement,
      status: 'ai_detected',
      requires_verification: analysis.confidence < 0.9
    };

    // Save to database
    await this.saveHazardReport(hazardReport);
    
    // Trigger notifications if high confidence and severity
    if (analysis.confidence > 0.8 && (analysis.severity === 'critical' || analysis.severity === 'high')) {
      await this.triggerAlert(hazardReport);
    }

    console.log(`🚨 AI detected ${analysis.severity} hazard: ${hazardReport.title}`);
    return hazardReport;
  }

  // Generate appropriate hazard title
  generateHazardTitle(analysis) {
    const titles = {
      oil_spill: 'Oil Spill Detected',
      unusual_activity: 'Marine Wildlife Alert',
      algal_bloom: 'Algal Bloom Detected',
      marine_debris: 'Marine Pollution Alert',
      high_waves: 'Dangerous Wave Conditions',
      marine_pollution: 'Marine Pollution Detected'
    };

    return titles[analysis.hazardType] || 'Ocean Hazard Detected';
  }

  // Save hazard report to database
  async saveHazardReport(hazardData) {
    try {
      console.log('💾 Attempting to save hazard report...');
      
      // Check if we have a valid Supabase connection
      if (!supabase) {
        console.warn('⚠️ No Supabase connection available, storing locally');
        return this.saveHazardLocally(hazardData);
      }

      const reportData = {
        hazard_type: hazardData.type,
        location: hazardData.location?.name || 'Unknown Location',
        latitude: hazardData.location?.latitude,
        longitude: hazardData.location?.longitude,
        severity: hazardData.severity,
        description: hazardData.description,
        reporter_name: 'AI Social Monitor',
        source_platform: hazardData.platform,
        confidence_score: hazardData.confidence,
        ai_detected: true,
        status: 'pending'
      };

      const { data, error } = await supabase
        .from('hazard_reports')
        .insert([reportData])
        .select();

      if (error) {
        console.warn('⚠️ Database error, storing locally:', error.message);
        return this.saveHazardLocally(hazardData);
      }

      console.log('✅ Hazard report saved to database');
      return data[0];
    } catch (error) {
      console.warn('⚠️ Error saving to database, storing locally:', error.message);
      return this.saveHazardLocally(hazardData);
    }
  }

  // Save hazard report locally as fallback
  saveHazardLocally(hazardData) {
    const localReport = {
      id: `local_${Date.now()}`,
      hazard_type: hazardData.type,
      location: hazardData.location?.name || 'Unknown Location',
      latitude: hazardData.location?.latitude,
      longitude: hazardData.location?.longitude,
      severity: hazardData.severity,
      description: hazardData.description,
      reporter_name: 'AI Social Monitor',
      source_platform: hazardData.platform,
      confidence_score: hazardData.confidence,
      ai_detected: true,
      status: 'pending',
      created_at: new Date().toISOString(),
      stored_locally: true
    };

    // Store in local array (in production, this could be AsyncStorage)
    if (!this.localHazardReports) {
      this.localHazardReports = [];
    }
    this.localHazardReports.push(localReport);
    
    console.log('✅ Hazard report saved locally');
    return localReport;
  }

  // Get monitoring statistics
  getMonitoringStats() {
    return {
      isActive: this.isMonitoring,
      platforms: this.platforms.length,
      keywords: this.hazardKeywords.length,
      lastScan: new Date().toISOString(),
      detectionAccuracy: 0.87, // Simulated accuracy
      totalDetections: 156, // Simulated count
      verifiedDetections: 134, // Simulated count
      falsePositives: 22 // Simulated count
    };
  }

  // Manual scan trigger
  async triggerManualScan() {
    console.log('🔍 Manual scan triggered');
    await this.scanSocialMediaPosts();
  }
}

export default new AISocialMonitoringService();
