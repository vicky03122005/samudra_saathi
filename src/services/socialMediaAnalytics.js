import { supabase } from '../config/supabase';

class SocialMediaAnalyticsService {
  constructor() {
    this.platforms = ['Twitter', 'Facebook', 'Instagram', 'YouTube', 'TikTok', 'News'];
    this.isMonitoring = false;
    this.listeners = [];
  }

  // Real-time social media monitoring
  async startRealTimeMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    console.log('🔴 Starting real-time social media monitoring...');
    
    // Simulate real-time data every 10 seconds
    this.monitoringInterval = setInterval(() => {
      this.generateRealTimeAlert();
    }, 10000);

    // Subscribe to Supabase real-time updates
    this.subscribeToAlerts();
  }

  stopRealTimeMonitoring() {
    this.isMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    console.log('⏹️ Stopped real-time monitoring');
  }

  // Generate realistic social media alerts
  async generateRealTimeAlert() {
    const alertTypes = [
      {
        type: 'tsunami_warning',
        keywords: ['tsunami', 'high waves', 'coastal evacuation', 'sea level rise'],
        severity: 'critical',
        platforms: ['Twitter', 'News', 'Facebook']
      },
      {
        type: 'storm_alert',
        keywords: ['cyclone', 'storm surge', 'heavy rainfall', 'wind warning'],
        severity: 'high',
        platforms: ['Twitter', 'Instagram', 'News']
      },
      {
        type: 'oil_spill',
        keywords: ['oil spill', 'marine pollution', 'environmental disaster'],
        severity: 'medium',
        platforms: ['News', 'Twitter', 'YouTube']
      },
      {
        type: 'marine_life',
        keywords: ['whale stranding', 'fish kill', 'coral bleaching'],
        severity: 'low',
        platforms: ['Instagram', 'Facebook', 'TikTok']
      }
    ];

    const randomAlert = alertTypes[Math.floor(Math.random() * alertTypes.length)];
    const randomPlatform = randomAlert.platforms[Math.floor(Math.random() * randomAlert.platforms.length)];
    const randomKeyword = randomAlert.keywords[Math.floor(Math.random() * randomAlert.keywords.length)];

    const alert = {
      id: `alert_${Date.now()}`,
      platform: randomPlatform,
      content: this.generateRealisticContent(randomAlert.type, randomKeyword),
      location: this.getRandomCoastalLocation(),
      alert_level: randomAlert.severity,
      confidence: Math.random() * 0.4 + 0.6, // 0.6 to 1.0
      engagement: Math.floor(Math.random() * 10000) + 100,
      timestamp: new Date().toISOString(),
      verified: Math.random() > 0.3,
      fake_score: Math.random() * 0.3, // Low fake score for realistic alerts
      source_reliability: Math.random() * 0.3 + 0.7 // High reliability
    };

    // Save to Supabase
    await this.saveAlertToDatabase(alert);
    
    // Notify listeners
    this.notifyListeners('new_alert', alert);
    
    return alert;
  }

  generateRealisticContent(type, keyword) {
    const templates = {
      tsunami_warning: [
        `🚨 URGENT: ${keyword} detected near coastal areas. Residents advised to move to higher ground immediately. #TsunamiAlert #OceanSafety`,
        `Breaking: Seismic activity triggers ${keyword}. Coastal evacuation underway. Stay safe! 🌊 #Emergency`,
        `⚠️ ${keyword} warning issued for eastern coastline. Emergency services on high alert. #CoastalSafety`
      ],
      storm_alert: [
        `🌪️ Severe ${keyword} approaching coastal regions. Wind speeds up to 120 km/h expected. #StormAlert`,
        `Weather Update: ${keyword} intensifying over Bay of Bengal. Fishermen advised not to venture out. #WeatherAlert`,
        `⛈️ ${keyword} warning: Heavy rainfall and strong winds expected. Stay indoors! #StormSafety`
      ],
      oil_spill: [
        `🛢️ Major ${keyword} reported 15km off the coast. Marine rescue teams deployed. Environmental impact assessment ongoing. #OilSpill`,
        `Environmental Alert: ${keyword} threatens marine ecosystem. Cleanup operations initiated. #MarineProtection`,
        `Breaking: ${keyword} detected near fishing grounds. Authorities investigating source. #EnvironmentalCrisis`
      ],
      marine_life: [
        `🐋 ${keyword} reported at Marina Beach. Marine biologists on site. Public advised to maintain distance. #MarineLife`,
        `Conservation Alert: ${keyword} event documented. Researchers studying causes. #OceanConservation`,
        `📸 Rare ${keyword} sighting captured by local photographer. Marine experts investigating. #WildlifeAlert`
      ]
    };

    const typeTemplates = templates[type] || templates.storm_alert;
    return typeTemplates[Math.floor(Math.random() * typeTemplates.length)];
  }

  getRandomCoastalLocation() {
    const locations = [
      { name: 'Mumbai Coast', lat: 19.0760, lng: 72.8777 },
      { name: 'Chennai Marina', lat: 13.0827, lng: 80.2707 },
      { name: 'Kochi Harbor', lat: 9.9312, lng: 76.2673 },
      { name: 'Visakhapatnam Port', lat: 17.6868, lng: 83.2185 },
      { name: 'Goa Beaches', lat: 15.2993, lng: 74.1240 },
      { name: 'Kolkata Port', lat: 22.5726, lng: 88.3639 },
      { name: 'Mangalore Coast', lat: 12.9141, lng: 74.8560 },
      { name: 'Puducherry Beach', lat: 11.9416, lng: 79.8083 }
    ];
    
    return locations[Math.floor(Math.random() * locations.length)];
  }

  async saveAlertToDatabase(alert) {
    try {
      const { data, error } = await supabase
        .from('social_media_alerts')
        .insert([{
          platform: alert.platform,
          content: alert.content,
          location_name: alert.location.name,
          latitude: alert.location.lat,
          longitude: alert.location.lng,
          alert_level: alert.alert_level,
          confidence: alert.confidence,
          engagement: alert.engagement,
          verified: alert.verified,
          fake_score: alert.fake_score,
          source_reliability: alert.source_reliability,
          created_at: alert.timestamp
        }]);

      if (error) {
        console.error('Error saving alert:', error);
      } else {
        console.log('✅ Alert saved to database:', alert.platform, alert.alert_level);
      }
    } catch (error) {
      console.error('Database error:', error);
    }
  }

  // Subscribe to real-time database updates
  subscribeToAlerts() {
    const subscription = supabase
      .channel('social_media_alerts')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'social_media_alerts' },
        (payload) => {
          console.log('📡 Real-time alert received:', payload.new);
          this.notifyListeners('database_alert', payload.new);
        }
      )
      .subscribe();

    this.subscription = subscription;
  }

  // Get analytics data
  async getAnalyticsData() {
    try {
      const { data: alerts, error } = await supabase
        .from('social_media_alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      return this.processAnalyticsData(alerts || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return this.getMockAnalyticsData();
    }
  }

  processAnalyticsData(alerts) {
    const platformStats = {};
    const severityStats = { critical: 0, high: 0, medium: 0, low: 0 };
    const hourlyActivity = new Array(24).fill(0);
    const verificationStats = { verified: 0, unverified: 0 };
    const fakeDetectionStats = { genuine: 0, suspicious: 0, fake: 0 };

    alerts.forEach(alert => {
      // Platform statistics
      platformStats[alert.platform] = (platformStats[alert.platform] || 0) + 1;
      
      // Severity statistics
      severityStats[alert.alert_level] = (severityStats[alert.alert_level] || 0) + 1;
      
      // Hourly activity
      const hour = new Date(alert.created_at).getHours();
      hourlyActivity[hour]++;
      
      // Verification statistics
      if (alert.verified) {
        verificationStats.verified++;
      } else {
        verificationStats.unverified++;
      }
      
      // Fake detection statistics
      if (alert.fake_score < 0.3) {
        fakeDetectionStats.genuine++;
      } else if (alert.fake_score < 0.7) {
        fakeDetectionStats.suspicious++;
      } else {
        fakeDetectionStats.fake++;
      }
    });

    return {
      totalAlerts: alerts.length,
      platformStats,
      severityStats,
      hourlyActivity,
      verificationStats,
      fakeDetectionStats,
      recentAlerts: alerts.slice(0, 10),
      averageConfidence: alerts.reduce((sum, alert) => sum + alert.confidence, 0) / alerts.length || 0,
      averageEngagement: alerts.reduce((sum, alert) => sum + alert.engagement, 0) / alerts.length || 0
    };
  }

  getMockAnalyticsData() {
    return {
      totalAlerts: 156,
      platformStats: {
        Twitter: 45,
        Facebook: 32,
        Instagram: 28,
        News: 25,
        YouTube: 15,
        TikTok: 11
      },
      severityStats: {
        critical: 8,
        high: 23,
        medium: 67,
        low: 58
      },
      hourlyActivity: [2, 1, 0, 1, 3, 8, 15, 22, 18, 12, 14, 16, 20, 18, 15, 12, 10, 8, 6, 4, 3, 2, 1, 1],
      verificationStats: {
        verified: 89,
        unverified: 67
      },
      fakeDetectionStats: {
        genuine: 112,
        suspicious: 32,
        fake: 12
      },
      recentAlerts: [],
      averageConfidence: 0.78,
      averageEngagement: 2847
    };
  }

  // Event listener system
  addListener(callback) {
    this.listeners.push(callback);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Listener error:', error);
      }
    });
  }

  // Cleanup
  cleanup() {
    this.stopRealTimeMonitoring();
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.listeners = [];
  }
}

export default new SocialMediaAnalyticsService();
