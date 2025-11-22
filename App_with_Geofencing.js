/**
 * App.js with Geofencing Integration
 * 
 * This version includes:
 * - Geofence-based notification activation
 * - Permission requests at startup
 * - Location-based offline notifications
 * 
 * Replace your existing App.js with this file
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Location from 'expo-location';

// Import geofence service
import geofenceService from './src/services/geofenceService';

// Import your existing screens
import HomeScreen from './src/screens/HomeScreen';
import AlertsScreen from './src/screens/AlertsScreen';
import CNNVerificationScreen from './src/screens/CNNVerificationScreen';

// Import new geofence screens
import GeofenceMapScreen from './src/screens/GeofenceMapScreen';
import GeofenceConfigScreen from './src/screens/GeofenceConfigScreen';

// Import demo screen (optional)
import OfflineNotificationDemo from './src/components/OfflineNotificationDemo';

const Tab = createBottomTabNavigator();

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [isInsideArea, setIsInsideArea] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Initializing...');

  useEffect(() => {
    initializeApp();

    return () => {
      // Cleanup on app close
      geofenceService.cleanup();
    };
  }, []);

  const initializeApp = async () => {
    try {
      setLoadingMessage('Requesting permissions...');
      
      // Step 1: Request location permissions
      const hasPermissions = await requestLocationPermissions();
      setPermissionsGranted(hasPermissions);

      if (!hasPermissions) {
        Alert.alert(
          'Permissions Required',
          'Location permissions are required for location-based notifications. ' +
          'Please enable them in Settings.',
          [
            { text: 'OK' },
            {
              text: 'Open Settings',
              onPress: () => {
                if (Platform.OS === 'ios') {
                  Linking.openURL('app-settings:');
                } else {
                  Linking.openSettings();
                }
              }
            }
          ]
        );
        setIsReady(true);
        return;
      }

      setLoadingMessage('Initializing geofence service...');

      // Step 2: Initialize geofence service
      const geoInitialized = await geofenceService.initialize();

      if (geoInitialized) {
        // Step 3: Check if inside configured area
        const status = await geofenceService.getStatus();
        setIsInsideArea(status.isInsideArea);

        // Step 4: Set up geofence event listener
        geofenceService.addListener((event, data) => {
          console.log('Geofence event:', event);

          if (event === 'enteredArea') {
            setIsInsideArea(true);
            Alert.alert(
              '📍 Entered Notification Area',
              'Offline notifications are now active',
              [{ text: 'OK' }]
            );
          } else if (event === 'exitedArea') {
            setIsInsideArea(false);
            Alert.alert(
              '👋 Left Notification Area',
              'Offline notifications will pause outside configured areas',
              [{ text: 'OK' }]
            );
          }
        });

        console.log('✅ App initialized successfully');
        console.log('📍 Inside area:', status.isInsideArea);
        console.log('🔔 Notifications:', status.isInsideArea ? 'Active' : 'Inactive');
      } else {
        Alert.alert(
          'Initialization Warning',
          'Geofence service could not be initialized. Some features may not work.',
          [{ text: 'OK' }]
        );
      }

      setIsReady(true);

    } catch (error) {
      console.error('App initialization error:', error);
      Alert.alert('Error', 'Failed to initialize app: ' + error.message);
      setIsReady(true);
    }
  };

  const requestLocationPermissions = async () => {
    try {
      // Request foreground location permission
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        console.warn('Foreground location permission denied');
        return false;
      }

      console.log('✅ Foreground location permission granted');

      // Request background location permission (for geofencing)
      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      
      if (backgroundStatus !== 'granted') {
        console.warn('Background location permission denied');
        
        Alert.alert(
          'Background Location',
          'Background location access allows the app to monitor nearby hazards even when closed. ' +
          'This is optional but recommended for safety.',
          [{ text: 'OK' }]
        );
        
        // Still return true - app can work with foreground only
        return true;
      }

      console.log('✅ Background location permission granted');
      return true;

    } catch (error) {
      console.error('Permission error:', error);
      return false;
    }
  };

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>{loadingMessage}</Text>
        <Text style={styles.loadingSubtext}>
          Please wait while we set up location-based notifications
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2196F3',
          },
          headerTintColor: '#fff',
          tabBarActiveTintColor: '#2196F3',
          headerRight: () => (
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {isInsideArea ? '🟢' : '🔴'}
              </Text>
            </View>
          ),
        }}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>🏠</Text>
            )
          }}
        />
        
        <Tab.Screen 
          name="AreasMap" 
          component={GeofenceMapScreen}
          options={{
            title: 'Areas Map',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>🗺️</Text>
            )
          }}
        />
        
        <Tab.Screen 
          name="Alerts" 
          component={AlertsScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>⚠️</Text>
            )
          }}
        />
        
        <Tab.Screen 
          name="CNN" 
          component={CNNVerificationScreen}
          options={{
            title: 'Detect Hazards',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>📸</Text>
            )
          }}
        />
        
        <Tab.Screen 
          name="Areas" 
          component={GeofenceConfigScreen}
          options={{
            title: 'Notification Areas',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size }}>📍</Text>
            ),
            tabBarBadge: isInsideArea ? '●' : undefined,
            tabBarBadgeStyle: { backgroundColor: '#4CAF50' }
          }}
        />
        
        {/* Optional: Demo screen for testing */}
        {__DEV__ && (
          <Tab.Screen 
            name="Demo" 
            component={OfflineNotificationDemo}
            options={{
              title: 'Test Notifications',
              tabBarIcon: ({ color, size }) => (
                <Text style={{ fontSize: size }}>🧪</Text>
              )
            }}
          />
        )}
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 32,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  statusBadge: {
    marginRight: 16,
  },
  statusText: {
    fontSize: 16,
  },
});
