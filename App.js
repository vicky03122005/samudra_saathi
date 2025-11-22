import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { theme } from './src/config/theme';

// Import Screens - Optimized and compressed
import OptimizedHomeScreen from './src/screens/OptimizedHomeScreen';
import ComprehensiveDashboard from './src/screens/ComprehensiveDashboard';
import HazardMapScreen from './src/screens/HazardMapScreen';
import HazardsScreen from './src/screens/HazardsScreen';
import ReportHazardScreen from './src/screens/ReportHazardScreen';
import AboutScreen from './src/screens/AboutScreen';
import ContactScreen from './src/screens/ContactScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';

// Advanced Feature Screens
import RealTimeHazardMapScreen from './src/screens/RealTimeHazardMapScreen';
import GoogleMapsScreen from './src/screens/GoogleMapsScreen';
import EnhancedLoginScreen from './src/screens/EnhancedLoginScreen';
import UserProfileScreen from './src/screens/UserProfileScreen';
import MediaUploadScreen from './src/screens/MediaUploadScreen';
import AICameraScreen from './src/screens/AICameraScreen';
import CNNVerificationScreen from './src/screens/CNNVerificationScreen';
import OfflineSMSAlertScreen from './src/screens/OfflineSMSAlertScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Tab Navigator
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Dashboard') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'Map') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'Camera') {
            iconName = focused ? 'camera' : 'camera-outline';
          } else if (route.name === 'Report') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.text.muted,
        tabBarStyle: {
          backgroundColor: theme.colors.background.secondary,
          borderTopWidth: 0,
          height: 70,
          paddingBottom: 20,
          paddingTop: 12,
          position: 'absolute',
          bottom: 38,
          left: 0,
          right: 0,
          borderTopLeftRadius: theme.borderRadius.xl,
          borderTopRightRadius: theme.borderRadius.xl,
          ...theme.shadows.xl,
        },
        tabBarLabelStyle: {
          fontSize: theme.fontSize.xs,
          fontWeight: theme.fontWeight.medium,
          marginTop: -4,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={OptimizedHomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen 
        name="Dashboard" 
        component={ComprehensiveDashboard}
        options={{ tabBarLabel: 'Dashboard' }}
      />
      <Tab.Screen 
        name="Map" 
        component={GoogleMapsScreen}
        options={{ tabBarLabel: 'Map' }}
      />
      <Tab.Screen 
        name="Camera" 
        component={MediaUploadScreen}
        options={{ tabBarLabel: 'AI Camera' }}
      />
      <Tab.Screen 
        name="Report" 
        component={ReportHazardScreen}
        options={{ tabBarLabel: 'Report' }}
      />
    </Tab.Navigator>
  );
}

// Main App - Simple version without context providers for now
export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Login" component={EnhancedLoginScreen} />
        <Stack.Screen name="Main" component={TabNavigator} />
        <Stack.Screen name="About" component={AboutScreen} />
        <Stack.Screen name="Contact" component={ContactScreen} />
        <Stack.Screen name="Analytics" component={AnalyticsScreen} />
        <Stack.Screen name="RealTimeMap" component={RealTimeHazardMapScreen} />
        <Stack.Screen name="GoogleMaps" component={GoogleMapsScreen} />
        <Stack.Screen name="UserProfile" component={UserProfileScreen} />
        <Stack.Screen name="MediaUpload" component={MediaUploadScreen} />
        <Stack.Screen name="AICamera" component={AICameraScreen} />
        <Stack.Screen name="CNNVerification" component={CNNVerificationScreen} />
        <Stack.Screen name="OfflineSMSAlert" component={OfflineSMSAlertScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}