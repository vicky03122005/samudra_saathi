/**
 * Verified Hazard Map Service
 * 
 * Manages CNN-verified hazards on the map
 * - Stores verified hazards
 * - Displays on map with credibility badges
 * - Real-time updates
 * - Filtering by verification status
 */

class VerifiedHazardMapService {
  constructor() {
    this.verifiedHazards = [];
    this.listeners = [];
  }

  /**
   * Add verified hazard to map
   */
  addVerifiedHazard(verificationResult) {
    if (!verificationResult.accepted || !verificationResult.mapData) {
      console.log('❌ Hazard not accepted for map display');
      return false;
    }

    const hazard = {
      id: this.generateId(),
      ...verificationResult.mapData,
      timestamp: new Date().toISOString(),
      expiresAt: this.calculateExpiry(verificationResult.hazard.severity),
      
      // Store full verification data
      verification: {
        credibilityScore: verificationResult.credibilityScore,
        authenticityScore: verificationResult.authenticity.score,
        qualityScore: verificationResult.quality.score,
        hazardAccuracy: verificationResult.hazard.accuracy
      },
      
      // Hazard details
      hazardType: verificationResult.hazard.type,
      severity: verificationResult.hazard.severity,
      description: verificationResult.hazard.description,
      
      // Display properties
      color: this.getSeverityColor(verificationResult.hazard.severity),
      icon: this.getHazardIcon(verificationResult.hazard.type),
      credibilityBadge: verificationResult.mapData.credibilityBadge
    };

    this.verifiedHazards.push(hazard);
    this.notifyListeners('hazard_added', hazard);
    
    console.log(`✅ Hazard added to map: ${hazard.hazardType} at (${hazard.coordinates?.lat}, ${hazard.coordinates?.lng})`);
    
    return true;
  }

  /**
   * Get all verified hazards for map display
   */
  getVerifiedHazards(filters = {}) {
    let hazards = [...this.verifiedHazards];
    
    // Remove expired hazards
    const now = new Date();
    hazards = hazards.filter(h => new Date(h.expiresAt) > now);
    
    // Apply filters
    if (filters.minCredibility) {
      hazards = hazards.filter(h => 
        h.verification.credibilityScore >= filters.minCredibility
      );
    }
    
    if (filters.severities && filters.severities.length > 0) {
      hazards = hazards.filter(h => 
        filters.severities.includes(h.severity)
      );
    }
    
    if (filters.hazardTypes && filters.hazardTypes.length > 0) {
      hazards = hazards.filter(h => 
        filters.hazardTypes.includes(h.hazardType)
      );
    }
    
    // Sort by credibility (highest first)
    hazards.sort((a, b) => 
      b.verification.credibilityScore - a.verification.credibilityScore
    );
    
    return hazards;
  }

  /**
   * Get hazards near a location
   */
  getHazardsNearLocation(lat, lng, radiusKm = 10) {
    return this.verifiedHazards.filter(hazard => {
      if (!hazard.coordinates) return false;
      
      const distance = this.calculateDistance(
        lat, lng,
        hazard.coordinates.lat,
        hazard.coordinates.lng
      );
      
      return distance <= radiusKm;
    });
  }

  /**
   * Get map markers for Google Maps
   */
  getMapMarkers() {
    return this.getVerifiedHazards().map(hazard => ({
      id: hazard.id,
      coordinate: {
        latitude: hazard.coordinates.lat,
        longitude: hazard.coordinates.lng
      },
      title: this.getMarkerTitle(hazard),
      description: hazard.description,
      pinColor: hazard.color,
      icon: hazard.icon,
      
      // Custom data
      hazardType: hazard.hazardType,
      severity: hazard.severity,
      credibilityScore: hazard.verification.credibilityScore,
      verifiedAt: hazard.timestamp,
      badge: hazard.credibilityBadge
    }));
  }

  /**
   * Remove expired hazards
   */
  cleanupExpiredHazards() {
    const before = this.verifiedHazards.length;
    const now = new Date();
    
    this.verifiedHazards = this.verifiedHazards.filter(h => 
      new Date(h.expiresAt) > now
    );
    
    const removed = before - this.verifiedHazards.length;
    if (removed > 0) {
      console.log(`🧹 Removed ${removed} expired hazards`);
      this.notifyListeners('hazards_cleaned', { removed });
    }
    
    return removed;
  }

  /**
   * Subscribe to hazard updates
   */
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  /**
   * Notify listeners of changes
   */
  notifyListeners(event, data) {
    this.listeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Listener error:', error);
      }
    });
  }

  /**
   * Calculate hazard expiry time
   */
  calculateExpiry(severity) {
    const now = new Date();
    const hours = {
      'critical': 2,   // 2 hours
      'high': 6,       // 6 hours
      'medium': 12,    // 12 hours
      'low': 24,       // 24 hours
      'safe': 1        // 1 hour
    };
    
    const expiryHours = hours[severity] || 6;
    return new Date(now.getTime() + expiryHours * 60 * 60 * 1000).toISOString();
  }

  /**
   * Get severity color
   */
  getSeverityColor(severity) {
    const colors = {
      'critical': '#D32F2F',  // Red
      'high': '#F57C00',      // Orange
      'medium': '#FFA000',    // Amber
      'low': '#FDD835',       // Yellow
      'safe': '#4CAF50'       // Green
    };
    return colors[severity] || '#9E9E9E';
  }

  /**
   * Get hazard icon
   */
  getHazardIcon(hazardType) {
    const icons = {
      'high_waves': '🌊',
      'shark': '🦈',
      'jellyfish': '🪼',
      'pollution': '🗑️',
      'oil_spill': '🛢️',
      'debris': '🪵',
      'algae_bloom': '🦠',
      'drowning': '🚨',
      'safe': '✅'
    };
    return icons[hazardType] || '⚠️';
  }

  /**
   * Get marker title
   */
  getMarkerTitle(hazard) {
    const type = hazard.hazardType.replace('_', ' ').toUpperCase();
    const score = (hazard.verification.credibilityScore * 100).toFixed(0);
    return `${hazard.icon} ${type} (${score}% verified)`;
  }

  /**
   * Calculate distance between two points (Haversine formula)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  deg2rad(deg) {
    return deg * (Math.PI / 180);
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return `hazard_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get statistics
   */
  getStatistics() {
    const hazards = this.getVerifiedHazards();
    
    return {
      total: hazards.length,
      bySeverity: {
        critical: hazards.filter(h => h.severity === 'critical').length,
        high: hazards.filter(h => h.severity === 'high').length,
        medium: hazards.filter(h => h.severity === 'medium').length,
        low: hazards.filter(h => h.severity === 'low').length
      },
      byType: hazards.reduce((acc, h) => {
        acc[h.hazardType] = (acc[h.hazardType] || 0) + 1;
        return acc;
      }, {}),
      averageCredibility: hazards.length > 0
        ? hazards.reduce((sum, h) => sum + h.verification.credibilityScore, 0) / hazards.length
        : 0
    };
  }

  /**
   * Clear all hazards (for testing)
   */
  clearAll() {
    this.verifiedHazards = [];
    this.notifyListeners('all_cleared', {});
    console.log('🗑️ All hazards cleared');
  }
}

// Export singleton instance
const verifiedHazardMapService = new VerifiedHazardMapService();
export default verifiedHazardMapService;
