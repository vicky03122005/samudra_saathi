import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const CustomAppIcon = ({ size = 60, style = {} }) => {
  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {/* Outer Ring */}
      <LinearGradient
        colors={['#2196F3', '#1976D2', '#0D47A1']}
        style={[styles.outerRing, { width: size, height: size, borderRadius: size / 2 }]}
      >
        {/* Inner Circle */}
        <LinearGradient
          colors={['#42A5F5', '#2196F3']}
          style={[styles.innerCircle, { 
            width: size * 0.8, 
            height: size * 0.8, 
            borderRadius: (size * 0.8) / 2 
          }]}
        >
          {/* Wave Icon */}
          <Ionicons 
            name="water" 
            size={size * 0.4} 
            color="#ffffff" 
            style={styles.waveIcon}
          />
          
          {/* Shield Overlay */}
          <View style={[styles.shieldOverlay, { 
            width: size * 0.3, 
            height: size * 0.3,
            top: size * 0.1,
            right: size * 0.05
          }]}>
            <LinearGradient
              colors={['#4CAF50', '#2E7D32']}
              style={[styles.shieldGradient, { 
                width: size * 0.25, 
                height: size * 0.25,
                borderRadius: (size * 0.25) / 2
              }]}
            >
              <Ionicons 
                name="shield-checkmark" 
                size={size * 0.15} 
                color="#ffffff" 
              />
            </LinearGradient>
          </View>
        </LinearGradient>
        
        {/* Glow Effect */}
        <View style={[styles.glowEffect, { 
          width: size * 1.1, 
          height: size * 1.1, 
          borderRadius: (size * 1.1) / 2,
          top: -(size * 0.05),
          left: -(size * 0.05)
        }]} />
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2196F3',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 16,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  innerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  waveIcon: {
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  shieldOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#ffffff',
  },
  glowEffect: {
    position: 'absolute',
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: 'rgba(33, 150, 243, 0.3)',
    shadowColor: '#2196F3',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 0,
  },
});

export default CustomAppIcon;
