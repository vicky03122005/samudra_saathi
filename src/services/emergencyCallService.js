import { Alert, Linking, Platform } from 'react-native';
import * as Location from 'expo-location';

class EmergencyCallService {
  constructor() {
    this.emergencyContacts = {
      // National Emergency Numbers
      coastGuard: {
        number: '1554',
        name: 'Indian Coast Guard',
        description: 'Maritime emergencies, search and rescue',
        available24x7: true,
        languages: ['Hindi', 'English', 'Regional']
      },
      
      // Regional Coast Guard Numbers
      mumbai: {
        number: '022-22618521',
        name: 'Coast Guard Mumbai',
        description: 'Western coast maritime emergencies',
        region: 'Maharashtra, Gujarat',
        coordinates: { lat: 19.0760, lng: 72.8777 }
      },
      
      chennai: {
        number: '044-24618531',
        name: 'Coast Guard Chennai',
        description: 'Eastern coast maritime emergencies',
        region: 'Tamil Nadu, Andhra Pradesh',
        coordinates: { lat: 13.0827, lng: 80.2707 }
      },
      
      kochi: {
        number: '0484-2666672',
        name: 'Coast Guard Kochi',
        description: 'South-western coast emergencies',
        region: 'Kerala, Karnataka',
        coordinates: { lat: 9.9312, lng: 76.2673 }
      },
      
      visakhapatnam: {
        number: '0891-2564825',
        name: 'Coast Guard Visakhapatnam',
        description: 'Eastern coast emergencies',
        region: 'Andhra Pradesh, Odisha',
        coordinates: { lat: 17.6868, lng: 83.2185 }
      },
      
      portBlair: {
        number: '03192-245530',
        name: 'Coast Guard Port Blair',
        description: 'Andaman & Nicobar Islands',
        region: 'Andaman & Nicobar Islands',
        coordinates: { lat: 11.6234, lng: 92.7265 }
      },
      
      // Other Emergency Services
      police: {
        number: '100',
        name: 'Police Emergency',
        description: 'General emergency and law enforcement',
        available24x7: true
      },
      
      fire: {
        number: '101',
        name: 'Fire Department',
        description: 'Fire emergencies and rescue',
        available24x7: true
      },
      
      ambulance: {
        number: '108',
        name: 'Emergency Medical Services',
        description: 'Medical emergencies and ambulance',
        available24x7: true
      },
      
      disaster: {
        number: '1078',
        name: 'Disaster Management',
        description: 'Natural disasters and NDMA helpline',
        available24x7: true
      },
      
      // Specialized Marine Services
      fisheries: {
        number: '1962',
        name: 'Fisheries Helpline',
        description: 'Fishing community support and emergencies',
        available24x7: false
      },
      
      pollution: {
        number: '1800-11-0031',
        name: 'Pollution Control Board',
        description: 'Environmental pollution reporting',
        available24x7: false
      }
    };

    this.currentLocation = null;
    this.nearestAuthority = null;
    this.callHistory = [];
  }

  // Initialize service and get location
  async initialize() {
    try {
      console.log('📞 Initializing Emergency Call Service...');
      
      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        await this.updateCurrentLocation();
      }
      
      console.log('✅ Emergency Call Service initialized');
      return true;
    } catch (error) {
      console.error('Error initializing emergency call service:', error);
      return false;
    }
  }

  // Update current location
  async updateCurrentLocation() {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      this.currentLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: new Date().toISOString()
      };
      
      // Find nearest coastal authority
      this.nearestAuthority = this.findNearestCoastalAuthority();
      
      console.log('📍 Location updated, nearest authority:', this.nearestAuthority?.name);
    } catch (error) {
      console.error('Error updating location:', error);
    }
  }

  // Find nearest coastal authority based on location
  findNearestCoastalAuthority() {
    if (!this.currentLocation) return this.emergencyContacts.coastGuard;

    const coastalAuthorities = [
      this.emergencyContacts.mumbai,
      this.emergencyContacts.chennai,
      this.emergencyContacts.kochi,
      this.emergencyContacts.visakhapatnam,
      this.emergencyContacts.portBlair
    ];

    let nearest = coastalAuthorities[0];
    let minDistance = this.calculateDistance(
      this.currentLocation,
      nearest.coordinates
    );

    coastalAuthorities.forEach(authority => {
      if (authority.coordinates) {
        const distance = this.calculateDistance(
          this.currentLocation,
          authority.coordinates
        );
        
        if (distance < minDistance) {
          minDistance = distance;
          nearest = authority;
        }
      }
    });

    return nearest;
  }

  // Calculate distance between two coordinates
  calculateDistance(coord1, coord2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(coord2.lat - coord1.latitude);
    const dLon = this.toRad(coord2.lng - coord1.longitude);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRad(coord1.latitude)) * Math.cos(this.toRad(coord2.lat)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Convert degrees to radians
  toRad(degrees) {
    return degrees * (Math.PI / 180);
  }

  // Show emergency call options
  showEmergencyOptions(emergencyType = 'general') {
    const options = this.getEmergencyOptions(emergencyType);
    
    Alert.alert(
      '🚨 Emergency Call Options',
      'Choose the appropriate emergency service:',
      [
        ...options.map(option => ({
          text: `📞 ${option.name}`,
          onPress: () => this.initiateCall(option)
        })),
        {
          text: '❌ Cancel',
          style: 'cancel'
        }
      ]
    );
  }

  // Get emergency options based on type
  getEmergencyOptions(emergencyType) {
    const baseOptions = [
      this.nearestAuthority || this.emergencyContacts.coastGuard,
      this.emergencyContacts.coastGuard
    ];

    switch (emergencyType) {
      case 'marine':
      case 'ocean':
        return [
          this.nearestAuthority || this.emergencyContacts.coastGuard,
          this.emergencyContacts.coastGuard,
          this.emergencyContacts.fisheries
        ];
      
      case 'pollution':
        return [
          this.emergencyContacts.pollution,
          this.nearestAuthority || this.emergencyContacts.coastGuard,
          this.emergencyContacts.coastGuard
        ];
      
      case 'disaster':
        return [
          this.emergencyContacts.disaster,
          this.emergencyContacts.coastGuard,
          this.emergencyContacts.police
        ];
      
      case 'medical':
        return [
          this.emergencyContacts.ambulance,
          this.emergencyContacts.coastGuard,
          this.emergencyContacts.police
        ];
      
      default:
        return baseOptions;
    }
  }

  // Initiate emergency call
  async initiateCall(contact) {
    try {
      // Show confirmation dialog
      Alert.alert(
        `📞 Call ${contact.name}?`,
        `${contact.description}\n\nNumber: ${contact.number}\n${contact.region ? `Region: ${contact.region}` : ''}\n${contact.available24x7 ? '🟢 Available 24x7' : '🟡 Limited hours'}`,
        [
          {
            text: '📞 Call Now',
            onPress: async () => {
              await this.makeCall(contact);
            }
          },
          {
            text: '📱 Open Samudra Saathi',
            onPress: () => {
              Alert.alert(
                '📱 App Information',
                'Samudra Saathi - Ocean Safety App\n\n🌊 Real-time ocean hazard monitoring\n🤖 AI-powered fake news detection\n📸 Community reporting system\n🗺️ Interactive hazard maps\n\nDownload from Play Store or App Store',
                [{ text: 'OK' }]
              );
            }
          },
          {
            text: '❌ Cancel',
            style: 'cancel'
          }
        ]
      );
    } catch (error) {
      console.error('Error initiating call:', error);
      Alert.alert('Error', 'Unable to initiate call. Please try again.');
    }
  }

  // Make the actual call
  async makeCall(contact) {
    try {
      const phoneNumber = Platform.OS === 'ios' ? `tel:${contact.number}` : `tel:${contact.number}`;
      
      // Check if device can make calls
      const canCall = await Linking.canOpenURL(phoneNumber);
      
      if (canCall) {
        // Add to call history
        this.addToCallHistory(contact);
        
        // Make the call
        await Linking.openURL(phoneNumber);
        
        console.log(`📞 Calling ${contact.name} at ${contact.number}`);
      } else {
        // Fallback: show number to dial manually
        Alert.alert(
          'Manual Dial Required',
          `Please dial manually:\n\n${contact.number}\n\n${contact.name}\n${contact.description}`,
          [
            {
              text: 'Copy Number',
              onPress: () => {
                // In a real app, you'd copy to clipboard
                console.log('Number copied to clipboard');
              }
            },
            { text: 'OK' }
          ]
        );
      }
    } catch (error) {
      console.error('Error making call:', error);
      Alert.alert(
        'Call Failed',
        `Unable to make call. Please dial manually:\n\n${contact.number}\n\n${contact.name}`,
        [{ text: 'OK' }]
      );
    }
  }

  // Add call to history
  addToCallHistory(contact) {
    const callRecord = {
      id: Date.now().toString(),
      contact: contact,
      timestamp: new Date().toISOString(),
      location: this.currentLocation,
      type: 'emergency'
    };
    
    this.callHistory.unshift(callRecord);
    
    // Keep only last 50 calls
    if (this.callHistory.length > 50) {
      this.callHistory = this.callHistory.slice(0, 50);
    }
  }

  // Quick call to Coast Guard
  async quickCallCoastGuard() {
    const coastGuard = this.nearestAuthority || this.emergencyContacts.coastGuard;
    await this.initiateCall(coastGuard);
  }

  // Emergency call with location sharing
  async emergencyCallWithLocation(emergencyType, hazardDetails = null) {
    try {
      // Update location first
      await this.updateCurrentLocation();
      
      const contact = this.nearestAuthority || this.emergencyContacts.coastGuard;
      
      let message = `🚨 EMERGENCY CALL\n\n`;
      message += `Type: ${emergencyType.toUpperCase()}\n`;
      
      if (this.currentLocation) {
        message += `📍 Location: ${this.currentLocation.latitude.toFixed(6)}, ${this.currentLocation.longitude.toFixed(6)}\n`;
      }
      
      if (hazardDetails) {
        message += `⚠️ Hazard: ${hazardDetails.type}\n`;
        message += `📊 Severity: ${hazardDetails.severity}\n`;
        message += `🎯 Confidence: ${Math.round(hazardDetails.confidence * 100)}%\n`;
      }
      
      message += `\n📞 Calling: ${contact.name}\n${contact.number}`;
      
      Alert.alert(
        '🚨 Emergency Call',
        message,
        [
          {
            text: '📞 Call Now',
            onPress: async () => {
              await this.makeCall(contact);
            }
          },
          {
            text: '📍 Share Location',
            onPress: () => {
              this.shareLocationDetails();
            }
          },
          {
            text: '❌ Cancel',
            style: 'cancel'
          }
        ]
      );
    } catch (error) {
      console.error('Error in emergency call with location:', error);
      await this.quickCallCoastGuard();
    }
  }

  // Share location details
  shareLocationDetails() {
    if (!this.currentLocation) {
      Alert.alert('Location Not Available', 'Unable to get current location. Please enable location services.');
      return;
    }

    const locationText = `📍 Emergency Location Details:\n\nLatitude: ${this.currentLocation.latitude.toFixed(6)}\nLongitude: ${this.currentLocation.longitude.toFixed(6)}\n\nGoogle Maps: https://maps.google.com/?q=${this.currentLocation.latitude},${this.currentLocation.longitude}\n\nTimestamp: ${new Date().toLocaleString()}`;

    Alert.alert(
      '📍 Location Details',
      locationText,
      [
        {
          text: '📋 Copy Details',
          onPress: () => {
            // In a real app, copy to clipboard
            console.log('Location details copied');
          }
        },
        {
          text: '🗺️ Open in Maps',
          onPress: () => {
            const mapsUrl = Platform.OS === 'ios' 
              ? `maps:${this.currentLocation.latitude},${this.currentLocation.longitude}`
              : `geo:${this.currentLocation.latitude},${this.currentLocation.longitude}`;
            Linking.openURL(mapsUrl);
          }
        },
        { text: 'OK' }
      ]
    );
  }

  // Get all emergency contacts
  getAllEmergencyContacts() {
    return this.emergencyContacts;
  }

  // Get call history
  getCallHistory() {
    return this.callHistory;
  }

  // Get nearest authority info
  getNearestAuthority() {
    return this.nearestAuthority || this.emergencyContacts.coastGuard;
  }

  // Show app promotion (caller tune feature)
  showAppPromotion() {
    Alert.alert(
      '📱 Samudra Saathi - Ocean Safety App',
      '🌊 Protect Our Oceans Together!\n\n✨ Features:\n• 🤖 AI-powered hazard detection\n• 📸 Community reporting system\n• 🗺️ Real-time hazard maps\n• 📊 Social media monitoring\n• 🚨 Emergency alert system\n• 👥 Community validation\n\n📞 For emergencies, call Coast Guard: 1554\n\n🔗 Download from Play Store or App Store',
      [
        {
          text: '📞 Emergency Call',
          onPress: () => this.quickCallCoastGuard()
        },
        {
          text: '📱 Learn More',
          onPress: () => {
            Alert.alert(
              'App Benefits',
              '🎯 Why Samudra Saathi?\n\n• Real-time ocean safety monitoring\n• AI detects fake news about ocean hazards\n• Community-driven hazard reporting\n• Direct connection to coastal authorities\n• Multilingual support\n• Works offline for emergencies\n\n🌊 Join thousands protecting our coastline!'
            );
          }
        },
        { text: 'OK' }
      ]
    );
  }

  // Handle unemployment/awareness scenario
  handleUnemploymentScenario() {
    Alert.alert(
      '📱 Ocean Safety Information',
      '🌊 Don\'t have the Samudra Saathi app?\n\nNo problem! You can still report ocean emergencies:\n\n📞 Coast Guard: 1554\n📞 Emergency: 100\n📞 Disaster Helpline: 1078\n\n💡 For better ocean safety:\n• Download Samudra Saathi app\n• Get real-time hazard alerts\n• Report incidents with photos\n• Connect with coastal community\n\n🎯 Stay informed, stay safe!',
      [
        {
          text: '📞 Call Coast Guard',
          onPress: () => this.quickCallCoastGuard()
        },
        {
          text: '📱 About App',
          onPress: () => this.showAppPromotion()
        },
        { text: 'OK' }
      ]
    );
  }
}

export default new EmergencyCallService();
