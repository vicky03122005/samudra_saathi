import { supabase } from '../config/supabase';

export class RealSocialAnalyticsService {
  // Configuration for real API endpoints
  static config = {
    twitter: {
      apiKey: process.env.TWITTER_API_KEY || 'your_twitter_api_key',
      bearerToken: process.env.TWITTER_BEARER_TOKEN || 'your_twitter_bearer_token',
      baseUrl: 'https://api.twitter.com/2'
    },
    newsApi: {
      apiKey: process.env.NEWS_API_KEY || 'your_news_api_key',
      baseUrl: 'https://newsapi.org/v2'
    },
    openWeather: {
      apiKey: process.env.OPENWEATHER_API_KEY || 'your_openweather_api_key',
      baseUrl: 'https://api.openweathermap.org/data/2.5'
    }
  };

  // Fake detection keywords and patterns
  static fakeDetectionPatterns = {
    // Common fake news indicators
    sensationalWords: [
      'shocking', 'unbelievable', 'miracle', 'secret', 'exposed', 'revealed',
      'doctors hate this', 'you won\'t believe', 'this will shock you',
      'breaking: scientists discover', 'government doesn\'t want you to know'
    ],
    
    // Reliable source indicators
    reliableSources: [
      'reuters.com', 'ap.org', 'bbc.com', 'cnn.com', 'nytimes.com',
      'washingtonpost.com', 'theguardian.com', 'npr.org', 'pbs.org',
      'incois.gov.in', 'imd.gov.in', 'ndma.gov.in'
    ],
    
    // Ocean/weather specific reliable sources
    oceanSources: [
      'incois.gov.in', 'imd.gov.in', 'noaa.gov', 'weather.gov',
      'nhc.noaa.gov', 'tsunami.gov', 'oceanservice.noaa.gov'
    ],
    
    // Suspicious patterns
    suspiciousPatterns: [
      /\d+% of (doctors|scientists|experts) (agree|recommend|say)/i,
      /this (one|simple) trick/i,
      /they don't want you to know/i,
      /click here to see/i,
      /you won't believe what happened next/i
    ]
  };

  // Real Twitter API integration
  static async fetchTwitterData(query = 'ocean hazard OR tsunami OR cyclone OR storm surge', maxResults = 50) {
    try {
      const url = `${this.config.twitter.baseUrl}/tweets/search/recent`;
      const params = new URLSearchParams({
        query: `${query} -is:retweet lang:en`,
        max_results: maxResults.toString(),
        'tweet.fields': 'created_at,author_id,public_metrics,context_annotations,geo',
        'user.fields': 'verified,public_metrics,description',
        'expansions': 'author_id,geo.place_id'
      });

      const response = await fetch(`${url}?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.config.twitter.bearerToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Twitter API error: ${response.status}`);
      }

      const data = await response.json();
      return this.processTwitterData(data);
    } catch (error) {
      console.error('Twitter API fetch error:', error);
      // Fallback to enhanced mock data with fake detection
      return this.getEnhancedMockData();
    }
  }

  // Process Twitter API response
  static processTwitterData(twitterResponse) {
    const { data: tweets = [], includes = {} } = twitterResponse;
    const users = includes.users || [];
    const places = includes.places || [];

    return tweets.map(tweet => {
      const author = users.find(user => user.id === tweet.author_id) || {};
      const place = places.find(p => p.id === tweet.geo?.place_id);
      
      const processedTweet = {
        id: `twitter_${tweet.id}`,
        platform: 'twitter',
        content: tweet.text,
        location: this.extractLocationFromTweet(tweet, place),
        alertLevel: this.determineAlertLevel(tweet.text),
        timestamp: tweet.created_at,
        engagement: tweet.public_metrics?.like_count || 0,
        verified: author.verified || false,
        source: `@${author.username || 'unknown'}`,
        authorMetrics: author.public_metrics,
        fakeScore: this.calculateFakeScore(tweet, author),
        credibilityScore: this.calculateCredibilityScore(tweet, author)
      };

      return processedTweet;
    });
  }

  // Enhanced mock data with fake detection for development/testing
  static getEnhancedMockData() {
    const mockData = [
      {
        id: 'twitter_real_001',
        platform: 'twitter',
        content: 'INCOIS issues high wave alert for Mumbai coast. Fishermen advised to avoid deep sea fishing. Wave heights expected 3-4 meters.',
        location: { latitude: 19.0760, longitude: 72.8777 },
        alertLevel: 'high',
        timestamp: new Date().toISOString(),
        engagement: 156,
        verified: true,
        source: '@INCOIS_Official',
        fakeScore: 0.05, // Very low fake probability
        credibilityScore: 0.95, // Very high credibility
        isReal: true
      },
      {
        id: 'twitter_fake_001',
        platform: 'twitter',
        content: 'SHOCKING: Scientists discover this ONE SIMPLE TRICK to predict tsunamis! Government doesn\'t want you to know! Click here to see what happens next!',
        location: { latitude: 13.0827, longitude: 80.2707 },
        alertLevel: 'critical',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        engagement: 2340,
        verified: false,
        source: '@FakeNewsBot123',
        fakeScore: 0.92, // Very high fake probability
        credibilityScore: 0.08, // Very low credibility
        isReal: false
      },
      {
        id: 'news_real_001',
        platform: 'news',
        content: 'IMD Weather Update: Cyclone Biparjoy intensifies over Arabian Sea. Coastal areas of Gujarat on high alert.',
        location: { latitude: 22.2587, longitude: 71.1924 },
        alertLevel: 'critical',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        engagement: 567,
        verified: true,
        source: 'Times of India',
        fakeScore: 0.02,
        credibilityScore: 0.98,
        isReal: true
      },
      {
        id: 'social_fake_001',
        platform: 'facebook',
        content: '99% of marine biologists HATE this simple trick! Local fisherman discovers secret method to predict ocean storms using this weird technique!',
        location: { latitude: 15.2993, longitude: 74.1240 },
        alertLevel: 'medium',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        engagement: 1200,
        verified: false,
        source: 'Ocean Secrets Revealed',
        fakeScore: 0.88,
        credibilityScore: 0.12,
        isReal: false
      },
      {
        id: 'official_real_001',
        platform: 'official',
        content: 'National Disaster Management Authority: Storm surge warning issued for Odisha coast. Evacuation recommended for low-lying areas.',
        location: { latitude: 20.9517, longitude: 85.0985 },
        alertLevel: 'critical',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        engagement: 89,
        verified: true,
        source: 'NDMA Official',
        fakeScore: 0.01,
        credibilityScore: 0.99,
        isReal: true
      }
    ];

    return mockData;
  }

  // Calculate fake news probability score (0-1, where 1 is definitely fake)
  static calculateFakeScore(tweet, author = {}) {
    let fakeScore = 0.1; // Base score

    const content = tweet.text || tweet.content || '';
    const contentLower = content.toLowerCase();

    // Check for sensational language
    const sensationalCount = this.fakeDetectionPatterns.sensationalWords
      .filter(word => contentLower.includes(word)).length;
    fakeScore += sensationalCount * 0.15;

    // Check for suspicious patterns
    const suspiciousPatterns = this.fakeDetectionPatterns.suspiciousPatterns
      .filter(pattern => pattern.test(content)).length;
    fakeScore += suspiciousPatterns * 0.25;

    // Check source credibility
    const source = tweet.source || author.username || '';
    const isReliableSource = this.fakeDetectionPatterns.reliableSources
      .some(domain => source.includes(domain));
    if (!isReliableSource) fakeScore += 0.2;

    // Verification status
    if (!author.verified && !tweet.verified) fakeScore += 0.15;

    // Engagement anomalies (very high engagement on unverified accounts)
    const engagement = tweet.engagement || tweet.public_metrics?.like_count || 0;
    if (engagement > 1000 && !author.verified) fakeScore += 0.2;

    // Content quality indicators
    if (content.includes('!!!') || content.includes('???')) fakeScore += 0.1;
    if (content.toUpperCase() === content && content.length > 20) fakeScore += 0.15;

    return Math.min(fakeScore, 1.0);
  }

  // Calculate credibility score (0-1, where 1 is highly credible)
  static calculateCredibilityScore(tweet, author = {}) {
    let credibilityScore = 0.3; // Base score

    const content = tweet.text || tweet.content || '';
    const source = tweet.source || author.username || '';

    // Official sources get high credibility
    const isOfficialSource = this.fakeDetectionPatterns.oceanSources
      .some(domain => source.includes(domain));
    if (isOfficialSource) credibilityScore += 0.4;

    // Verified accounts get credibility boost
    if (author.verified || tweet.verified) credibilityScore += 0.2;

    // Reliable news sources
    const isReliableNews = this.fakeDetectionPatterns.reliableSources
      .some(domain => source.includes(domain));
    if (isReliableNews) credibilityScore += 0.3;

    // Content quality indicators
    if (content.includes('http') && !content.includes('bit.ly')) credibilityScore += 0.1;
    if (content.length > 100 && content.length < 280) credibilityScore += 0.1;

    // Author metrics (for Twitter)
    if (author.public_metrics?.followers_count > 10000) credibilityScore += 0.1;
    if (author.public_metrics?.followers_count > 100000) credibilityScore += 0.1;

    return Math.min(credibilityScore, 1.0);
  }

  // Determine alert level from content
  static determineAlertLevel(content) {
    const contentLower = content.toLowerCase();
    
    const criticalKeywords = ['tsunami', 'cyclone', 'evacuation', 'emergency', 'critical', 'severe storm'];
    const highKeywords = ['high waves', 'storm surge', 'rough sea', 'warning', 'alert'];
    const mediumKeywords = ['advisory', 'caution', 'moderate', 'watch'];
    
    if (criticalKeywords.some(keyword => contentLower.includes(keyword))) return 'critical';
    if (highKeywords.some(keyword => contentLower.includes(keyword))) return 'high';
    if (mediumKeywords.some(keyword => contentLower.includes(keyword))) return 'medium';
    
    return 'low';
  }

  // Extract location from tweet data
  static extractLocationFromTweet(tweet, place) {
    if (place && place.geo && place.geo.bbox) {
      const bbox = place.geo.bbox;
      return {
        latitude: (bbox[1] + bbox[3]) / 2,
        longitude: (bbox[0] + bbox[2]) / 2
      };
    }
    
    // Fallback to content-based location extraction
    const content = tweet.text.toLowerCase();
    const locationMap = {
      'mumbai': { latitude: 19.0760, longitude: 72.8777 },
      'chennai': { latitude: 13.0827, longitude: 80.2707 },
      'kolkata': { latitude: 22.5726, longitude: 88.3639 },
      'kochi': { latitude: 9.9312, longitude: 76.2673 },
      'visakhapatnam': { latitude: 17.6868, longitude: 83.2185 },
      'goa': { latitude: 15.2993, longitude: 74.1240 },
      'gujarat': { latitude: 22.2587, longitude: 71.1924 },
      'odisha': { latitude: 20.9517, longitude: 85.0985 }
    };
    
    for (const [city, coords] of Object.entries(locationMap)) {
      if (content.includes(city)) return coords;
    }
    
    // Default to Indian Ocean center
    return { latitude: 10.0, longitude: 80.0 };
  }

  // Fetch real weather data from OpenWeatherMap
  static async fetchWeatherData(lat, lon) {
    try {
      const url = `${this.config.openWeather.baseUrl}/weather`;
      const params = new URLSearchParams({
        lat: lat.toString(),
        lon: lon.toString(),
        appid: this.config.openWeather.apiKey,
        units: 'metric'
      });

      const response = await fetch(`${url}?${params}`);
      if (!response.ok) throw new Error(`Weather API error: ${response.status}`);
      
      const data = await response.json();
      return this.processWeatherData(data);
    } catch (error) {
      console.error('Weather API fetch error:', error);
      return null;
    }
  }

  // Process weather data for ocean safety
  static processWeatherData(weatherData) {
    const windSpeed = weatherData.wind?.speed || 0;
    const visibility = weatherData.visibility || 10000;
    const conditions = weatherData.weather?.[0]?.main || 'Clear';
    
    let alertLevel = 'low';
    if (windSpeed > 15 || visibility < 1000 || conditions.includes('Storm')) {
      alertLevel = 'critical';
    } else if (windSpeed > 10 || visibility < 5000 || conditions.includes('Rain')) {
      alertLevel = 'high';
    } else if (windSpeed > 5 || conditions.includes('Clouds')) {
      alertLevel = 'medium';
    }
    
    return {
      windSpeed,
      visibility,
      conditions,
      alertLevel,
      temperature: weatherData.main?.temp || 0,
      humidity: weatherData.main?.humidity || 0
    };
  }

  // Main method to get real social media alerts with fake detection
  static async getRealSocialMediaAlerts(options = {}) {
    try {
      const {
        includeFakeDetection = true,
        filterFakeNews = false,
        minCredibilityScore = 0.0,
        maxFakeScore = 1.0
      } = options;

      // For development, use enhanced mock data
      // In production, this would call real APIs
      let alerts = this.getEnhancedMockData();
      
      // Try to fetch real Twitter data (will fallback to mock if API unavailable)
      try {
        const twitterAlerts = await this.fetchTwitterData();
        if (twitterAlerts && twitterAlerts.length > 0) {
          alerts = [...alerts, ...twitterAlerts];
        }
      } catch (error) {
        console.log('Using mock data due to API limitations:', error.message);
      }

      // Apply fake detection and filtering
      if (includeFakeDetection) {
        alerts = alerts.map(alert => ({
          ...alert,
          fakeScore: alert.fakeScore || this.calculateFakeScore(alert),
          credibilityScore: alert.credibilityScore || this.calculateCredibilityScore(alert),
          isSuspicious: (alert.fakeScore || 0) > 0.7,
          isHighlyCredible: (alert.credibilityScore || 0) > 0.8
        }));
      }

      // Filter based on criteria
      if (filterFakeNews) {
        alerts = alerts.filter(alert => 
          (alert.fakeScore || 0) <= maxFakeScore &&
          (alert.credibilityScore || 0) >= minCredibilityScore
        );
      }

      // Sort by credibility and recency
      alerts.sort((a, b) => {
        const credibilityDiff = (b.credibilityScore || 0) - (a.credibilityScore || 0);
        if (Math.abs(credibilityDiff) > 0.1) return credibilityDiff;
        return new Date(b.timestamp) - new Date(a.timestamp);
      });

      return { success: true, data: alerts };
    } catch (error) {
      console.error('Error fetching real social media alerts:', error);
      return { success: false, error: error.message };
    }
  }

  // Save alerts with fake detection scores to database
  static async saveAlertsWithFakeDetection(alerts) {
    try {
      const alertsToSave = alerts.map(alert => ({
        alert_id: alert.id,
        platform: alert.platform,
        content: alert.content,
        latitude: alert.location.latitude,
        longitude: alert.location.longitude,
        alert_level: alert.alertLevel,
        confidence: alert.credibilityScore || 0.5,
        fake_score: alert.fakeScore || 0.5,
        credibility_score: alert.credibilityScore || 0.5,
        is_suspicious: alert.isSuspicious || false,
        is_highly_credible: alert.isHighlyCredible || false,
        engagement: alert.engagement,
        verified_source: alert.verified,
        source_handle: alert.source,
        posted_at: alert.timestamp,
        created_at: new Date().toISOString()
      }));

      const { data, error } = await supabase
        .from('social_media_alerts_enhanced')
        .upsert(alertsToSave, { onConflict: 'alert_id' })
        .select();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error saving alerts with fake detection:', error);
      return { success: false, error: error.message };
    }
  }

  // Get fake news statistics
  static async getFakeNewsStatistics() {
    try {
      const result = await this.getRealSocialMediaAlerts({ includeFakeDetection: true });
      if (!result.success) throw new Error(result.error);

      const alerts = result.data;
      const total = alerts.length;
      const suspicious = alerts.filter(alert => alert.isSuspicious).length;
      const highlyCredible = alerts.filter(alert => alert.isHighlyCredible).length;
      const verified = alerts.filter(alert => alert.verified).length;

      return {
        success: true,
        data: {
          totalAlerts: total,
          suspiciousAlerts: suspicious,
          highlyCredibleAlerts: highlyCredible,
          verifiedSources: verified,
          fakeNewsPercentage: total > 0 ? ((suspicious / total) * 100).toFixed(1) : 0,
          credibilityPercentage: total > 0 ? ((highlyCredible / total) * 100).toFixed(1) : 0
        }
      };
    } catch (error) {
      console.error('Error getting fake news statistics:', error);
      return { success: false, error: error.message };
    }
  }
}
