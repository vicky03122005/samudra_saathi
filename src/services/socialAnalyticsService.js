import { supabase } from '../config/supabase';

export class SocialAnalyticsService {
  // Simulate social media analytics data
  // In a real implementation, this would connect to Twitter API, Facebook API, etc.
  static async fetchSocialMediaAlerts() {
    try {
      // This simulates fetching data from social media APIs
      // You would replace this with actual API calls to Twitter, Facebook, Instagram, etc.
      const mockSocialData = [
        {
          id: 'twitter_001',
          platform: 'twitter',
          content: 'High waves reported near Mumbai coast! #OceanAlert #Mumbai',
          location: { latitude: 19.0760, longitude: 72.8777 },
          alertLevel: 'high',
          timestamp: new Date().toISOString(),
          engagement: 156,
          verified: true,
          source: '@MumbaiWeatherLive'
        },
        {
          id: 'facebook_001',
          platform: 'facebook',
          content: 'Fishermen advised to avoid Chennai waters due to rough sea conditions',
          location: { latitude: 13.0827, longitude: 80.2707 },
          alertLevel: 'medium',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          engagement: 89,
          verified: true,
          source: 'Chennai Port Trust'
        },
        {
          id: 'instagram_001',
          platform: 'instagram',
          content: 'Storm warning for Goa beaches! Stay safe 🌊⚠️',
          location: { latitude: 15.2993, longitude: 74.1240 },
          alertLevel: 'critical',
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          engagement: 234,
          verified: false,
          source: '@goa_weather_updates'
        },
        {
          id: 'twitter_002',
          platform: 'twitter',
          content: 'Cyclone alert for Visakhapatnam coast. Evacuation recommended.',
          location: { latitude: 17.6868, longitude: 83.2185 },
          alertLevel: 'critical',
          timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          engagement: 567,
          verified: true,
          source: '@APWeatherDept'
        },
        {
          id: 'facebook_002',
          platform: 'facebook',
          content: 'Calm seas reported in Kochi. Good conditions for fishing.',
          location: { latitude: 9.9312, longitude: 76.2673 },
          alertLevel: 'low',
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          engagement: 45,
          verified: true,
          source: 'Kerala Fisheries Department'
        }
      ];

      return { success: true, data: mockSocialData };
    } catch (error) {
      console.error('Error fetching social media alerts:', error);
      return { success: false, error: error.message };
    }
  }

  // Process and analyze social media data for alert levels
  static analyzeSocialMediaData(socialData) {
    const alertKeywords = {
      critical: ['cyclone', 'tsunami', 'evacuation', 'emergency', 'danger', 'storm warning'],
      high: ['high waves', 'rough sea', 'strong winds', 'advisory', 'warning'],
      medium: ['choppy waters', 'moderate waves', 'caution', 'advised'],
      low: ['calm', 'normal', 'good conditions', 'safe']
    };

    return socialData.map(post => {
      const content = post.content.toLowerCase();
      let detectedLevel = 'low';

      // Analyze content for alert keywords
      for (const [level, keywords] of Object.entries(alertKeywords)) {
        if (keywords.some(keyword => content.includes(keyword))) {
          detectedLevel = level;
          break;
        }
      }

      // Boost alert level if post is verified and has high engagement
      if (post.verified && post.engagement > 100) {
        if (detectedLevel === 'medium') detectedLevel = 'high';
        if (detectedLevel === 'high') detectedLevel = 'critical';
      }

      return {
        ...post,
        analyzedAlertLevel: detectedLevel,
        confidence: this.calculateConfidence(post, detectedLevel)
      };
    });
  }

  static calculateConfidence(post, alertLevel) {
    let confidence = 0.5; // Base confidence

    // Increase confidence for verified sources
    if (post.verified) confidence += 0.3;

    // Increase confidence based on engagement
    if (post.engagement > 100) confidence += 0.2;
    if (post.engagement > 200) confidence += 0.1;

    // Increase confidence for recent posts
    const hoursAgo = (Date.now() - new Date(post.timestamp).getTime()) / (1000 * 60 * 60);
    if (hoursAgo < 1) confidence += 0.2;
    else if (hoursAgo < 6) confidence += 0.1;

    return Math.min(confidence, 1.0);
  }

  // Save social media alerts to Supabase
  static async saveSocialMediaAlerts(alerts) {
    try {
      // Check if we should skip database saving (table doesn't exist)
      if (!alerts || alerts.length === 0) {
        return { success: true, data: [], message: 'No alerts to save' };
      }

      const alertsToSave = alerts.map(alert => ({
        alert_id: alert.id,
        platform: alert.platform,
        content: alert.content,
        latitude: alert.location.latitude,
        longitude: alert.location.longitude,
        alert_level: alert.analyzedAlertLevel || alert.alertLevel,
        confidence: alert.confidence || 0.5,
        engagement: alert.engagement,
        verified_source: alert.verified,
        source_handle: alert.source,
        posted_at: alert.timestamp,
        created_at: new Date().toISOString()
      }));

      const { data, error } = await supabase
        .from('social_media_alerts')
        .upsert(alertsToSave, { onConflict: 'alert_id' })
        .select();

      if (error) {
        // If table doesn't exist, just log and continue
        if (error.code === 'PGRST205' || error.message.includes('does not exist')) {
          console.log('social_media_alerts table does not exist, skipping database save');
          return { success: true, data: [], message: 'Table does not exist, using mock data only' };
        }
        throw error;
      }
      
      return { success: true, data };
    } catch (error) {
      console.log('Database save failed, continuing with mock data:', error.message);
      return { success: true, data: [], message: 'Using mock data only' };
    }
  }

  // Get aggregated alerts for map display
  static async getMapAlerts(filters = {}) {
    try {
      // Fetch from social media
      const socialResult = await this.fetchSocialMediaAlerts();
      if (!socialResult.success) throw new Error(socialResult.error);

      // Analyze the data
      const analyzedData = this.analyzeSocialMediaData(socialResult.data);

      // Try to save to database (optional - won't fail if table doesn't exist)
      const saveResult = await this.saveSocialMediaAlerts(analyzedData);
      if (!saveResult.success) {
        console.log('Database save skipped:', saveResult.message || 'Table may not exist');
      }

      // Try to fetch hazard reports from database (optional)
      let hazardReports = [];
      try {
        const { data, error } = await supabase
          .from('hazard_reports')
          .select('*')
          .eq('status', 'active')
          .order('reported_at', { ascending: false });

        if (!error && data) {
          hazardReports = data;
        }
      } catch (dbError) {
        console.log('Hazard reports fetch failed (table may not exist):', dbError.message);
      }

      // Combine social media alerts with hazard reports
      const combinedAlerts = [
        ...analyzedData.map(alert => ({
          id: alert.id,
          type: 'social_media',
          title: `${alert.platform.toUpperCase()} Alert`,
          description: alert.content,
          latitude: alert.location.latitude,
          longitude: alert.location.longitude,
          alertLevel: alert.analyzedAlertLevel || alert.alertLevel,
          confidence: alert.confidence,
          timestamp: alert.timestamp,
          source: alert.source,
          verified: alert.verified,
          engagement: alert.engagement
        })),
        ...hazardReports.map(report => ({
          id: report.id,
          type: 'hazard_report',
          title: `${report.hazard_type} Report`,
          description: report.description,
          latitude: report.latitude,
          longitude: report.longitude,
          alertLevel: report.severity,
          confidence: 0.9, // High confidence for official reports
          timestamp: report.reported_at,
          source: 'Official Report',
          verified: true,
          reporterName: report.reporter_name
        }))
      ];

      // Apply filters
      let filteredAlerts = combinedAlerts;
      if (filters.alertLevel) {
        filteredAlerts = filteredAlerts.filter(alert => alert.alertLevel === filters.alertLevel);
      }
      if (filters.minConfidence) {
        filteredAlerts = filteredAlerts.filter(alert => alert.confidence >= filters.minConfidence);
      }
      if (filters.maxAge) {
        const cutoffTime = Date.now() - (filters.maxAge * 60 * 60 * 1000);
        filteredAlerts = filteredAlerts.filter(alert => 
          new Date(alert.timestamp).getTime() > cutoffTime
        );
      }

      return { success: true, data: filteredAlerts };
    } catch (error) {
      console.error('Error getting map alerts:', error);
      return { success: false, error: error.message };
    }
  }

  // Real-time subscription for new alerts
  static subscribeToAlerts(callback) {
    try {
      return supabase
        .channel('social_media_alerts')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'social_media_alerts' }, 
          callback
        )
        .subscribe();
    } catch (error) {
      console.log('Real-time subscription failed (table may not exist):', error.message);
      return null;
    }
  }

  // Get trending alert locations
  static async getTrendingLocations() {
    try {
      const result = await this.getMapAlerts({ maxAge: 24 }); // Last 24 hours
      if (!result.success) throw new Error(result.error);

      const locationCounts = {};
      result.data.forEach(alert => {
        const key = `${alert.latitude.toFixed(2)},${alert.longitude.toFixed(2)}`;
        if (!locationCounts[key]) {
          locationCounts[key] = {
            latitude: alert.latitude,
            longitude: alert.longitude,
            count: 0,
            maxAlertLevel: 'low',
            alerts: []
          };
        }
        locationCounts[key].count++;
        locationCounts[key].alerts.push(alert);
        
        // Update max alert level
        const levels = ['low', 'medium', 'high', 'critical'];
        const currentLevel = levels.indexOf(locationCounts[key].maxAlertLevel);
        const newLevel = levels.indexOf(alert.alertLevel);
        if (newLevel > currentLevel) {
          locationCounts[key].maxAlertLevel = alert.alertLevel;
        }
      });

      return {
        success: true,
        data: Object.values(locationCounts)
          .sort((a, b) => b.count - a.count)
          .slice(0, 10) // Top 10 trending locations
      };
    } catch (error) {
      console.error('Error getting trending locations:', error);
      return { success: false, error: error.message };
    }
  }
}
