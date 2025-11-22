import { Alert } from 'react-native';

class RealSocialAnalyticsService {
  constructor() {
    this.isActive = false;
    this.platforms = {
      twitter: {
        name: 'Twitter',
        emoji: '🐦',
        apiEndpoint: 'https://api.twitter.com/2/tweets/search/recent',
        keywords: ['ocean pollution', 'marine life', 'coastal erosion', 'oil spill', 'beach cleanup', 'tsunami', 'cyclone', 'storm surge'],
        lastScan: null,
        totalPosts: 0,
        verifiedPosts: 0,
        fakePosts: 0
      },
      instagram: {
        name: 'Instagram',
        emoji: '📸',
        apiEndpoint: 'https://graph.instagram.com/me/media',
        keywords: ['#oceanpollution', '#marinelife', '#beachcleanup', '#saveocean', '#plasticfree'],
        lastScan: null,
        totalPosts: 0,
        verifiedPosts: 0,
        fakePosts: 0
      },
      facebook: {
        name: 'Facebook',
        emoji: '📘',
        apiEndpoint: 'https://graph.facebook.com/search',
        keywords: ['ocean safety', 'marine conservation', 'coastal protection', 'sea level rise'],
        lastScan: null,
        totalPosts: 0,
        verifiedPosts: 0,
        fakePosts: 0
      },
      youtube: {
        name: 'YouTube',
        emoji: '📺',
        apiEndpoint: 'https://www.googleapis.com/youtube/v3/search',
        keywords: ['ocean documentary', 'marine life rescue', 'tsunami warning', 'coastal flooding'],
        lastScan: null,
        totalPosts: 0,
        verifiedPosts: 0,
        fakePosts: 0
      },
      news: {
        name: 'News',
        emoji: '📰',
        apiEndpoint: 'https://newsapi.org/v2/everything',
        keywords: ['ocean disaster', 'marine accident', 'coastal emergency', 'sea pollution'],
        lastScan: null,
        totalPosts: 0,
        verifiedPosts: 0,
        fakePosts: 0
      }
    };

    this.realTimeData = {
      currentAlerts: [],
      trendingTopics: [],
      verificationQueue: [],
      fakeNewsDetected: [],
      emergencyAlerts: []
    };

    this.analyticsStats = {
      totalScanned: 0,
      verifiedContent: 0,
      fakeContent: 0,
      emergencyAlerts: 0,
      accuracy: 0.89,
      lastUpdate: new Date().toISOString()
    };

    // Real-world ocean hazard keywords for better detection
    this.hazardKeywords = [
      // Immediate dangers
      'tsunami', 'cyclone', 'hurricane', 'storm surge', 'rip current', 'dangerous waves',
      'oil spill', 'chemical leak', 'toxic algae', 'red tide', 'jellyfish swarm',
      
      // Marine life threats
      'shark attack', 'marine life stranding', 'whale beaching', 'dolphin rescue',
      'sea turtle nesting', 'coral bleaching', 'fish kill', 'marine disease',
      
      // Pollution and environmental
      'plastic pollution', 'marine debris', 'ocean dumping', 'sewage discharge',
      'industrial waste', 'microplastics', 'beach pollution', 'water contamination',
      
      // Coastal issues
      'coastal erosion', 'sea level rise', 'beach closure', 'port closure',
      'fishing ban', 'swimming advisory', 'water quality alert', 'beach warning',
      
      // Weather and climate
      'rough seas', 'high tide', 'low tide', 'storm warning', 'weather alert',
      'monsoon', 'sea temperature', 'ocean current', 'tidal wave'
    ];

    this.trustedSources = [
      // Government and official sources
      'incois.gov.in', 'imd.gov.in', 'ndma.gov.in', 'coastguard.gov.in',
      'noaa.gov', 'weather.gov', 'tsunami.gov', 'epa.gov',
      
      // Scientific institutions
      'whoi.edu', 'scripps.ucsd.edu', 'mbari.org', 'oceanconservancy.org',
      'marineconservation.org', 'oceana.org', 'greenpeace.org',
      
      // News organizations
      'bbc.com', 'cnn.com', 'reuters.com', 'ap.org', 'thehindu.com',
      'indianexpress.com', 'timesofindia.com', 'ndtv.com'
    ];
  }

  // Start real-time monitoring
  async startMonitoring() {
    try {
      console.log('🔍 Starting real-time social media monitoring...');
      this.isActive = true;
      
      // Initial scan
      await this.performComprehensiveScan();
      
      // Set up periodic scanning
      this.scanInterval = setInterval(async () => {
        await this.performComprehensiveScan();
      }, 120000); // Every 2 minutes
      
      console.log('✅ Real-time social media monitoring active');
      return true;
    } catch (error) {
      console.error('Error starting monitoring:', error);
      return false;
    }
  }

  // Stop monitoring
  stopMonitoring() {
    this.isActive = false;
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
    }
    console.log('⏹️ Social media monitoring stopped');
  }

  // Perform comprehensive scan across all platforms
  async performComprehensiveScan() {
    try {
      console.log('🔍 Performing comprehensive social media scan...');
      
      const scanPromises = Object.keys(this.platforms).map(platform => 
        this.scanPlatform(platform)
      );
      
      const results = await Promise.all(scanPromises);
      
      // Process and analyze results
      await this.processAnalyticsResults(results);
      
      // Update statistics
      this.updateAnalyticsStats();
      
      console.log('✅ Comprehensive scan completed');
      return results;
    } catch (error) {
      console.error('Error in comprehensive scan:', error);
      return [];
    }
  }

  // Scan individual platform
  async scanPlatform(platformKey) {
    const platform = this.platforms[platformKey];
    
    try {
      console.log(`🔍 Scanning ${platform.name}...`);
      
      // Simulate real API calls with realistic data
      const mockData = await this.generateRealisticMockData(platformKey);
      
      // Analyze content for ocean hazards
      const analyzedPosts = await this.analyzeContent(mockData, platformKey);
      
      // Update platform statistics
      platform.lastScan = new Date().toISOString();
      platform.totalPosts += analyzedPosts.length;
      platform.verifiedPosts += analyzedPosts.filter(p => p.isVerified).length;
      platform.fakePosts += analyzedPosts.filter(p => p.isFake).length;
      
      return {
        platform: platformKey,
        posts: analyzedPosts,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error scanning ${platform.name}:`, error);
      return { platform: platformKey, posts: [], error: error.message };
    }
  }

  // Generate realistic mock data (in production, this would be real API calls)
  async generateRealisticMockData(platform) {
    const mockPosts = [];
    const postCount = Math.floor(Math.random() * 10) + 5; // 5-15 posts
    
    const platformContent = {
      twitter: [
        'Breaking: Large oil spill detected near Mumbai harbor. Coast Guard responding immediately. #OilSpill #MarinePollution',
        'Massive plastic debris spotted floating near Chennai coast. Urgent cleanup needed! #PlasticPollution #SaveOcean',
        'High waves warning issued for Kerala coast. Fishermen advised to stay away from sea. #WeatherAlert #SafetyFirst',
        'Beautiful dolphins spotted near Goa beaches today! Nature is healing 🐬 #MarineLife #Conservation',
        'Red tide alert: Toxic algae bloom detected off Karnataka coast. Swimming not advised. #RedTide #HealthAlert',
        'Cyclone Biparjoy approaching Gujarat coast. Evacuation orders issued for coastal areas. #CycloneAlert #Emergency',
        'Sea turtle nesting season begins at Odisha beaches. Volunteers needed for protection. #SeaTurtle #Conservation',
        'Microplastics found in fish samples from Bay of Bengal. Study reveals alarming levels. #Microplastics #Research'
      ],
      instagram: [
        'Beach cleanup drive at Marina Beach today! Collected 500kg of plastic waste 🌊♻️ #BeachCleanup #PlasticFree',
        'Stunning coral reef restoration project in Andaman Islands 🐠🪸 #CoralRestoration #MarineConservation',
        'Whale watching season starts in Kerala! Majestic humpback whales spotted 🐋 #WhaleWatching #MarineLife',
        'Mangrove plantation drive in Sundarbans. Protecting our coastal ecosystems 🌱 #Mangroves #ClimateAction',
        'Jellyfish bloom near Vizag beaches. Swimmers beware! 🪼 #JellyfishAlert #BeachSafety',
        'Traditional fishing boats returning with sustainable catch 🎣 #SustainableFishing #LocalCommunity',
        'Plastic-free beach initiative launched in Goa 🏖️ #PlasticFree #SustainableTourism',
        'Marine biologists studying sea grass beds in Lakshadweep 🌿 #MarineResearch #Biodiversity'
      ],
      facebook: [
        'URGENT: Tsunami warning issued for Andaman and Nicobar Islands following 7.2 earthquake. Residents evacuating to higher ground.',
        'Community alert: Illegal dumping of industrial waste spotted near Ennore Creek. Environmental authorities notified.',
        'Good news: Olive Ridley turtle population shows 15% increase at Rushikulya rookery this season.',
        'Weather update: Rough sea conditions expected along west coast for next 48 hours. Fishing operations suspended.',
        'Conservation success: Dugong population stable in Gulf of Mannar Marine National Park.',
        'Pollution alert: High levels of sewage discharge detected near Versova beach. BMC taking action.',
        'Research breakthrough: New coral species discovered in Lakshadweep waters by marine scientists.',
        'Community initiative: Fishermen in Tamil Nadu adopt sustainable fishing practices to protect marine ecosystem.'
      ],
      youtube: [
        'LIVE: Cyclone tracking and coastal evacuation procedures - NDMA official briefing',
        'Documentary: The Great Pacific Garbage Patch and its impact on Indian Ocean currents',
        'Breaking: Massive whale rescue operation underway off Mumbai coast',
        'Educational: How to identify and report marine pollution incidents',
        'Investigation: Illegal sand mining destroying coastal ecosystems in Karnataka',
        'Conservation: Success story of mangrove restoration in Kerala backwaters',
        'Alert: Tsunami preparedness drills conducted in coastal Odisha villages',
        'Research: Climate change impact on Indian Ocean marine biodiversity'
      ],
      news: [
        'Coast Guard rescues 15 fishermen from sinking vessel during rough weather conditions off Visakhapatnam',
        'Environmental ministry launches nationwide campaign against single-use plastics in coastal areas',
        'Scientists warn of rising sea levels threatening Sundarbans ecosystem and local communities',
        'Oil tanker collision near Paradip port causes minor spill, cleanup operations underway',
        'Rare whale shark spotted near Goa coast, marine biologists studying migration patterns',
        'Coastal erosion accelerates in Kerala, government announces emergency protection measures',
        'Plastic waste from rivers contributing to marine pollution, study finds alarming increase',
        'Traditional fishing communities in Tamil Nadu adapt to climate change impacts on marine resources'
      ]
    };
    
    const contents = platformContent[platform] || platformContent.twitter;
    
    for (let i = 0; i < postCount; i++) {
      const content = contents[Math.floor(Math.random() * contents.length)];
      const isFromTrustedSource = Math.random() > 0.3; // 70% from trusted sources
      
      mockPosts.push({
        id: `${platform}_${Date.now()}_${i}`,
        content: content,
        author: isFromTrustedSource ? this.generateTrustedAuthor() : this.generateRandomAuthor(),
        timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(), // Last 24 hours
        engagement: {
          likes: Math.floor(Math.random() * 1000) + 10,
          shares: Math.floor(Math.random() * 100) + 1,
          comments: Math.floor(Math.random() * 50) + 1
        },
        location: this.generateIndianCoastalLocation(),
        verified: isFromTrustedSource,
        source_url: `https://${platform}.com/post/${Date.now()}_${i}`
      });
    }
    
    return mockPosts;
  }

  // Generate trusted author
  generateTrustedAuthor() {
    const trustedAuthors = [
      'Indian Coast Guard', 'INCOIS Official', 'IMD Weather', 'NDMA India',
      'Marine Biologist Dr. Sharma', 'Ocean Research Institute', 'Coastal Conservation NGO',
      'Environmental Scientist', 'Marine Wildlife Foundation', 'Greenpeace India'
    ];
    return trustedAuthors[Math.floor(Math.random() * trustedAuthors.length)];
  }

  // Generate random author
  generateRandomAuthor() {
    const randomAuthors = [
      'BeachLover123', 'OceanExplorer', 'FishingEnthusiast', 'CoastalResident',
      'MarinePhotographer', 'SurfingDude', 'EnvironmentActivist', 'LocalFisherman',
      'TouristGuide', 'NatureWatcher', 'SeaAdventurer', 'CoastalCommunity'
    ];
    return randomAuthors[Math.floor(Math.random() * randomAuthors.length)];
  }

  // Generate Indian coastal location
  generateIndianCoastalLocation() {
    const locations = [
      { name: 'Mumbai Harbor', lat: 19.0760, lng: 72.8777, state: 'Maharashtra' },
      { name: 'Chennai Marina', lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
      { name: 'Kochi Backwaters', lat: 9.9312, lng: 76.2673, state: 'Kerala' },
      { name: 'Goa Beaches', lat: 15.2993, lng: 74.1240, state: 'Goa' },
      { name: 'Visakhapatnam Port', lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh' },
      { name: 'Paradip Port', lat: 20.3156, lng: 86.6083, state: 'Odisha' },
      { name: 'Kandla Port', lat: 23.0225, lng: 70.2208, state: 'Gujarat' },
      { name: 'Mangalore Coast', lat: 12.9141, lng: 74.8560, state: 'Karnataka' },
      { name: 'Pondicherry Beach', lat: 11.9416, lng: 79.8083, state: 'Puducherry' },
      { name: 'Andaman Islands', lat: 11.7401, lng: 92.6586, state: 'Andaman & Nicobar' }
    ];
    return locations[Math.floor(Math.random() * locations.length)];
  }

  // Analyze content for ocean hazards and fake news
  async analyzeContent(posts, platform) {
    const analyzedPosts = [];
    
    for (const post of posts) {
      const analysis = {
        ...post,
        platform: platform,
        hazardDetected: false,
        hazardType: null,
        severity: 'low',
        confidence: 0,
        isFake: false,
        fakeScore: 0,
        isVerified: false,
        credibilityScore: 0,
        analysis: {
          keywordMatches: [],
          sentimentScore: 0,
          urgencyLevel: 'low',
          locationRelevance: 0,
          sourceCredibility: 0
        }
      };

      // Keyword analysis
      const keywordMatches = this.findHazardKeywords(post.content);
      analysis.analysis.keywordMatches = keywordMatches;
      
      if (keywordMatches.length > 0) {
        analysis.hazardDetected = true;
        analysis.hazardType = this.determineHazardType(keywordMatches);
        analysis.severity = this.calculateSeverity(keywordMatches, post.content);
        analysis.confidence = this.calculateConfidence(keywordMatches, post);
      }

      // Fake news detection
      analysis.fakeScore = this.calculateFakeScore(post);
      analysis.isFake = analysis.fakeScore > 0.7;

      // Source credibility
      analysis.analysis.sourceCredibility = this.calculateSourceCredibility(post);
      analysis.isVerified = analysis.analysis.sourceCredibility > 0.8;

      // Overall credibility
      analysis.credibilityScore = this.calculateOverallCredibility(analysis);

      // Sentiment analysis
      analysis.analysis.sentimentScore = this.analyzeSentiment(post.content);
      analysis.analysis.urgencyLevel = this.determineUrgencyLevel(post.content, keywordMatches);

      analyzedPosts.push(analysis);
    }

    return analyzedPosts;
  }

  // Find hazard keywords in content
  findHazardKeywords(content) {
    const matches = [];
    const lowerContent = content.toLowerCase();
    
    for (const keyword of this.hazardKeywords) {
      if (lowerContent.includes(keyword.toLowerCase())) {
        matches.push(keyword);
      }
    }
    
    return matches;
  }

  // Determine hazard type from keywords
  determineHazardType(keywords) {
    const hazardTypes = {
      'tsunami': ['tsunami', 'tidal wave'],
      'oil_spill': ['oil spill', 'chemical leak', 'toxic'],
      'storm': ['cyclone', 'hurricane', 'storm surge', 'rough seas'],
      'pollution': ['plastic pollution', 'marine debris', 'sewage', 'contamination'],
      'marine_life': ['shark attack', 'whale beaching', 'marine life stranding'],
      'coastal_erosion': ['coastal erosion', 'sea level rise', 'beach closure'],
      'algal_bloom': ['red tide', 'toxic algae', 'algae bloom'],
      'weather': ['storm warning', 'weather alert', 'high tide']
    };

    for (const [type, typeKeywords] of Object.entries(hazardTypes)) {
      for (const keyword of keywords) {
        if (typeKeywords.some(tk => keyword.toLowerCase().includes(tk))) {
          return type;
        }
      }
    }

    return 'general';
  }

  // Calculate severity based on keywords and content
  calculateSeverity(keywords, content) {
    const criticalKeywords = ['tsunami', 'cyclone', 'oil spill', 'emergency', 'evacuation', 'urgent'];
    const highKeywords = ['warning', 'alert', 'dangerous', 'toxic', 'storm'];
    const mediumKeywords = ['advisory', 'caution', 'pollution', 'debris'];

    const lowerContent = content.toLowerCase();
    
    if (criticalKeywords.some(k => lowerContent.includes(k))) return 'critical';
    if (highKeywords.some(k => lowerContent.includes(k))) return 'high';
    if (mediumKeywords.some(k => lowerContent.includes(k))) return 'medium';
    
    return 'low';
  }

  // Calculate confidence score
  calculateConfidence(keywords, post) {
    let confidence = 0;
    
    // Keyword relevance (0.4 weight)
    confidence += (keywords.length / this.hazardKeywords.length) * 0.4;
    
    // Source credibility (0.3 weight)
    confidence += this.calculateSourceCredibility(post) * 0.3;
    
    // Engagement factor (0.2 weight)
    const engagementScore = Math.min(
      (post.engagement.likes + post.engagement.shares + post.engagement.comments) / 1000,
      1
    );
    confidence += engagementScore * 0.2;
    
    // Location relevance (0.1 weight)
    confidence += (post.location ? 1 : 0) * 0.1;
    
    return Math.min(confidence, 1);
  }

  // Calculate fake score
  calculateFakeScore(post) {
    let fakeScore = 0;
    
    // Check for sensational language
    const sensationalWords = ['shocking', 'unbelievable', 'miracle', 'secret', 'exposed', 'truth revealed'];
    const lowerContent = post.content.toLowerCase();
    const sensationalCount = sensationalWords.filter(word => lowerContent.includes(word)).length;
    fakeScore += (sensationalCount / sensationalWords.length) * 0.3;
    
    // Check source credibility (inverse)
    const sourceCredibility = this.calculateSourceCredibility(post);
    fakeScore += (1 - sourceCredibility) * 0.4;
    
    // Check for excessive punctuation or caps
    const excessivePunctuation = (post.content.match(/[!?]{2,}/g) || []).length;
    const excessiveCaps = (post.content.match(/[A-Z]{3,}/g) || []).length;
    fakeScore += Math.min((excessivePunctuation + excessiveCaps) / 10, 0.2);
    
    // Check engagement patterns (viral but low credibility)
    if (post.engagement.shares > post.engagement.likes * 0.5 && !post.verified) {
      fakeScore += 0.1;
    }
    
    return Math.min(fakeScore, 1);
  }

  // Calculate source credibility
  calculateSourceCredibility(post) {
    let credibility = 0.5; // Base score
    
    // Verified account bonus
    if (post.verified) credibility += 0.3;
    
    // Trusted author bonus
    const trustedAuthors = ['coast guard', 'incois', 'imd', 'ndma', 'marine biologist', 'research'];
    if (trustedAuthors.some(author => post.author.toLowerCase().includes(author))) {
      credibility += 0.2;
    }
    
    // Engagement quality
    const engagementRatio = post.engagement.comments / (post.engagement.likes + 1);
    if (engagementRatio > 0.1) credibility += 0.1; // Good discussion
    
    // Recent post bonus (more credible if recent)
    const postAge = Date.now() - new Date(post.timestamp).getTime();
    if (postAge < 3600000) credibility += 0.1; // Less than 1 hour old
    
    return Math.min(credibility, 1);
  }

  // Calculate overall credibility
  calculateOverallCredibility(analysis) {
    let credibility = 0.5;
    
    // Source credibility (40% weight)
    credibility += analysis.analysis.sourceCredibility * 0.4;
    
    // Fake score penalty (30% weight)
    credibility -= analysis.fakeScore * 0.3;
    
    // Hazard detection confidence (20% weight)
    if (analysis.hazardDetected) {
      credibility += analysis.confidence * 0.2;
    }
    
    // Verification bonus (10% weight)
    if (analysis.isVerified) {
      credibility += 0.1;
    }
    
    return Math.max(0, Math.min(1, credibility));
  }

  // Analyze sentiment
  analyzeSentiment(content) {
    const positiveWords = ['good', 'great', 'excellent', 'beautiful', 'amazing', 'wonderful', 'success'];
    const negativeWords = ['bad', 'terrible', 'awful', 'disaster', 'emergency', 'danger', 'crisis'];
    
    const lowerContent = content.toLowerCase();
    const positiveCount = positiveWords.filter(word => lowerContent.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerContent.includes(word)).length;
    
    return (positiveCount - negativeCount) / (positiveCount + negativeCount + 1);
  }

  // Determine urgency level
  determineUrgencyLevel(content, keywords) {
    const urgentWords = ['urgent', 'emergency', 'immediate', 'breaking', 'alert', 'warning'];
    const lowerContent = content.toLowerCase();
    
    const urgentCount = urgentWords.filter(word => lowerContent.includes(word)).length;
    const criticalKeywords = ['tsunami', 'cyclone', 'oil spill', 'evacuation'];
    const hasCriticalKeyword = keywords.some(k => criticalKeywords.includes(k.toLowerCase()));
    
    if (urgentCount > 0 || hasCriticalKeyword) return 'high';
    if (keywords.length > 2) return 'medium';
    return 'low';
  }

  // Process analytics results
  async processAnalyticsResults(results) {
    const allPosts = results.flatMap(r => r.posts || []);
    
    // Update real-time data
    this.realTimeData.currentAlerts = allPosts
      .filter(p => p.hazardDetected && p.severity !== 'low')
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 10);

    this.realTimeData.fakeNewsDetected = allPosts
      .filter(p => p.isFake)
      .sort((a, b) => b.fakeScore - a.fakeScore)
      .slice(0, 5);

    this.realTimeData.emergencyAlerts = allPosts
      .filter(p => p.severity === 'critical' && p.credibilityScore > 0.8)
      .slice(0, 3);

    // Generate trending topics
    this.realTimeData.trendingTopics = this.generateTrendingTopics(allPosts);

    // Send emergency alerts if needed
    for (const alert of this.realTimeData.emergencyAlerts) {
      await this.sendEmergencyAlert(alert);
    }
  }

  // Generate trending topics
  generateTrendingTopics(posts) {
    const topics = {};
    
    posts.forEach(post => {
      post.analysis.keywordMatches.forEach(keyword => {
        topics[keyword] = (topics[keyword] || 0) + 1;
      });
    });

    return Object.entries(topics)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count, trend: 'up' }));
  }

  // Send emergency alert
  async sendEmergencyAlert(alert) {
    try {
      Alert.alert(
        '🚨 EMERGENCY OCEAN ALERT',
        `${alert.hazardType.toUpperCase()} DETECTED\n\n${alert.content.substring(0, 100)}...\n\nLocation: ${alert.location?.name || 'Coastal Area'}\nConfidence: ${Math.round(alert.confidence * 100)}%`,
        [
          { text: 'Call Coast Guard', onPress: () => this.callEmergencyNumber('1554') },
          { text: 'View Details', onPress: () => console.log('View alert details') },
          { text: 'Dismiss', style: 'cancel' }
        ]
      );
    } catch (error) {
      console.error('Error sending emergency alert:', error);
    }
  }

  // Call emergency number
  callEmergencyNumber(number) {
    // This would integrate with the calling feature
    console.log(`Calling emergency number: ${number}`);
  }

  // Update analytics statistics
  updateAnalyticsStats() {
    const allPosts = Object.values(this.platforms).reduce((total, platform) => total + platform.totalPosts, 0);
    const verifiedPosts = Object.values(this.platforms).reduce((total, platform) => total + platform.verifiedPosts, 0);
    const fakePosts = Object.values(this.platforms).reduce((total, platform) => total + platform.fakePosts, 0);

    this.analyticsStats = {
      totalScanned: allPosts,
      verifiedContent: verifiedPosts,
      fakeContent: fakePosts,
      emergencyAlerts: this.realTimeData.emergencyAlerts.length,
      accuracy: allPosts > 0 ? (verifiedPosts / allPosts) * 100 : 0,
      lastUpdate: new Date().toISOString()
    };
  }

  // Get real-time analytics data
  getRealTimeAnalytics() {
    return {
      isActive: this.isActive,
      platforms: this.platforms,
      realTimeData: this.realTimeData,
      stats: this.analyticsStats,
      lastUpdate: new Date().toISOString()
    };
  }

  // Get platform statistics
  getPlatformStats() {
    return Object.entries(this.platforms).map(([key, platform]) => ({
      platform: key,
      name: platform.name,
      emoji: platform.emoji,
      totalPosts: platform.totalPosts,
      verifiedPosts: platform.verifiedPosts,
      fakePosts: platform.fakePosts,
      accuracy: platform.totalPosts > 0 ? ((platform.verifiedPosts / platform.totalPosts) * 100).toFixed(1) : '0',
      lastScan: platform.lastScan
    }));
  }

  // Get trending hazards
  getTrendingHazards() {
    return this.realTimeData.trendingTopics;
  }

  // Get current alerts
  getCurrentAlerts() {
    return this.realTimeData.currentAlerts;
  }

  // Get fake news detected
  getFakeNewsDetected() {
    return this.realTimeData.fakeNewsDetected;
  }
}

export default new RealSocialAnalyticsService();
