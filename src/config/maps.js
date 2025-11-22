// Google Maps API Configuration
// Note: You'll need to get your own Google Maps API key from Google Cloud Console
// https://console.cloud.google.com/apis/credentials

export const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

// Default map configuration
export const MAP_CONFIG = {
  initialRegion: {
    // Centered on India's coastline
    latitude: 15.2993,
    longitude: 74.1240,
    latitudeDelta: 8.0,
    longitudeDelta: 8.0,
  },
  
  // Map style for ocean monitoring theme
  mapStyle: [
    {
      "featureType": "water",
      "elementType": "geometry",
      "stylers": [
        {
          "color": "#193341"
        }
      ]
    },
    {
      "featureType": "landscape",
      "elementType": "geometry",
      "stylers": [
        {
          "color": "#2c5234"
        }
      ]
    },
    {
      "featureType": "road",
      "elementType": "geometry",
      "stylers": [
        {
          "color": "#29768a"
        }
      ]
    },
    {
      "featureType": "poi",
      "elementType": "geometry",
      "stylers": [
        {
          "color": "#406d80"
        }
      ]
    },
    {
      "featureType": "transit",
      "elementType": "geometry",
      "stylers": [
        {
          "color": "#406d80"
        }
      ]
    },
    {
      "elementType": "labels.text.stroke",
      "stylers": [
        {
          "visibility": "on"
        },
        {
          "color": "#3e606f"
        },
        {
          "weight": 2
        },
        {
          "gamma": 0.84
        }
      ]
    },
    {
      "elementType": "labels.text.fill",
      "stylers": [
        {
          "color": "#ffffff"
        }
      ]
    },
    {
      "featureType": "administrative",
      "elementType": "geometry",
      "stylers": [
        {
          "weight": 0.6
        },
        {
          "color": "#1a3541"
        }
      ]
    },
    {
      "elementType": "labels.icon",
      "stylers": [
        {
          "visibility": "off"
        }
      ]
    },
    {
      "featureType": "poi.park",
      "elementType": "geometry",
      "stylers": [
        {
          "color": "#2c5234"
        }
      ]
    }
  ],

  // Alert level colors
  alertColors: {
    low: '#4CAF50',      // Green
    medium: '#FF9800',   // Orange
    high: '#F44336',     // Red
    critical: '#9C27B0'  // Purple
  },

  // Coastal states and major ports coordinates
  coastalRegions: [
    { name: 'Mumbai', latitude: 19.0760, longitude: 72.8777 },
    { name: 'Chennai', latitude: 13.0827, longitude: 80.2707 },
    { name: 'Kochi', latitude: 9.9312, longitude: 76.2673 },
    { name: 'Visakhapatnam', latitude: 17.6868, longitude: 83.2185 },
    { name: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
    { name: 'Goa', latitude: 15.2993, longitude: 74.1240 },
    { name: 'Mangalore', latitude: 12.9141, longitude: 74.8560 },
    { name: 'Paradip', latitude: 20.3100, longitude: 86.6100 },
    { name: 'Kandla', latitude: 23.0333, longitude: 70.2167 },
    { name: 'Tuticorin', latitude: 8.7642, longitude: 78.1348 }
  ]
};
