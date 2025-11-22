import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HazardContext = createContext();

export const useHazards = () => {
  const context = useContext(HazardContext);
  if (!context) {
    throw new Error('useHazards must be used within a HazardProvider');
  }
  return context;
};

export const HazardProvider = ({ children }) => {
  const [hazards, setHazards] = useState([]);
  const [loading, setLoading] = useState(false);

  // Mock seed data for demonstration
  const seedHazards = [
    {
      id: '1',
      type: 'tsunami',
      severity: 'high',
      title: 'Tsunami Warning',
      description: 'High waves detected off the coast',
      latitude: 19.0760,
      longitude: 72.8777,
      timestamp: new Date().toISOString(),
      source: 'crowdsourced',
      trustScore: 0.9,
      reportedBy: 'Coastal Guard',
      image: null,
    },
    {
      id: '2',
      type: 'storm',
      severity: 'medium',
      title: 'Storm Surge Alert',
      description: 'Moderate storm conditions expected',
      latitude: 18.9220,
      longitude: 72.8347,
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      source: 'social_media',
      trustScore: 0.7,
      reportedBy: 'Weather Station',
      image: null,
    },
    {
      id: '3',
      type: 'oil_spill',
      severity: 'low',
      title: 'Minor Oil Spill',
      description: 'Small oil spill reported near harbor',
      latitude: 19.1136,
      longitude: 72.9083,
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      source: 'crowdsourced',
      trustScore: 0.6,
      reportedBy: 'Local Fisherman',
      image: null,
    },
  ];

  // Load hazards from storage on app start
  useEffect(() => {
    loadHazards();
  }, []);

  const loadHazards = async () => {
    try {
      setLoading(true);
      const storedHazards = await AsyncStorage.getItem('hazards');
      if (storedHazards) {
        setHazards(JSON.parse(storedHazards));
      } else {
        // Initialize with seed data
        setHazards(seedHazards);
        await AsyncStorage.setItem('hazards', JSON.stringify(seedHazards));
      }
    } catch (error) {
      console.error('Error loading hazards:', error);
      setHazards(seedHazards);
    } finally {
      setLoading(false);
    }
  };

  const addHazard = async (hazardData) => {
    try {
      const newHazard = {
        id: Date.now().toString(),
        ...hazardData,
        timestamp: new Date().toISOString(),
        source: 'crowdsourced',
        trustScore: 0.8, // Default trust score for new reports
      };

      const updatedHazards = [newHazard, ...hazards];
      setHazards(updatedHazards);
      await AsyncStorage.setItem('hazards', JSON.stringify(updatedHazards));
      
      return newHazard;
    } catch (error) {
      console.error('Error adding hazard:', error);
      throw error;
    }
  };

  const updateHazard = async (hazardId, updates) => {
    try {
      const updatedHazards = hazards.map(hazard =>
        hazard.id === hazardId ? { ...hazard, ...updates } : hazard
      );
      setHazards(updatedHazards);
      await AsyncStorage.setItem('hazards', JSON.stringify(updatedHazards));
    } catch (error) {
      console.error('Error updating hazard:', error);
      throw error;
    }
  };

  const deleteHazard = async (hazardId) => {
    try {
      const updatedHazards = hazards.filter(hazard => hazard.id !== hazardId);
      setHazards(updatedHazards);
      await AsyncStorage.setItem('hazards', JSON.stringify(updatedHazards));
    } catch (error) {
      console.error('Error deleting hazard:', error);
      throw error;
    }
  };

  // AI-based hazard classification
  const classifyHazard = (description) => {
    const text = description.toLowerCase();
    
    if (text.includes('tsunami') || text.includes('tidal wave') || text.includes('huge wave')) {
      return { type: 'tsunami', severity: 'high' };
    }
    if (text.includes('storm') || text.includes('hurricane') || text.includes('cyclone')) {
      return { type: 'storm', severity: 'medium' };
    }
    if (text.includes('oil') || text.includes('spill') || text.includes('pollution')) {
      return { type: 'oil_spill', severity: 'low' };
    }
    if (text.includes('high tide') || text.includes('flood') || text.includes('surge')) {
      return { type: 'flood', severity: 'medium' };
    }
    if (text.includes('debris') || text.includes('waste') || text.includes('garbage')) {
      return { type: 'debris', severity: 'low' };
    }
    
    // Default classification
    return { type: 'other', severity: 'low' };
  };

  // Get hazards by severity
  const getHazardsBySeverity = (severity) => {
    return hazards.filter(hazard => hazard.severity === severity);
  };

  // Get recent hazards (last 24 hours)
  const getRecentHazards = () => {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return hazards.filter(hazard => new Date(hazard.timestamp) > twentyFourHoursAgo);
  };

  const value = {
    hazards,
    loading,
    addHazard,
    updateHazard,
    deleteHazard,
    classifyHazard,
    getHazardsBySeverity,
    getRecentHazards,
    refreshHazards: loadHazards,
  };

  return (
    <HazardContext.Provider value={value}>
      {children}
    </HazardContext.Provider>
  );
};
