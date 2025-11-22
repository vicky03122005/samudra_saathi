import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const HazardsScreen = () => {
  const [activeTab, setActiveTab] = useState('current');

  const hazardTypes = [
    {
      id: '1',
      name: 'High Waves',
      icon: 'water-outline',
      color: '#2196F3',
      severity: 'High',
      description: 'Wave heights exceeding 3.5 meters',
      locations: ['Kerala Coast', 'Tamil Nadu'],
      lastUpdated: '2 hours ago',
    },
    {
      id: '2',
      name: 'Strong Currents',
      icon: 'arrow-forward-circle-outline',
      color: '#FF9800',
      severity: 'Medium',
      description: 'Current speeds above 1.5 m/s',
      locations: ['Gujarat Coast', 'Maharashtra'],
      lastUpdated: '1 hour ago',
    },
    {
      id: '3',
      name: 'Cyclone Alert',
      icon: 'thunderstorm-outline',
      color: '#F44336',
      severity: 'Critical',
      description: 'Tropical cyclone formation detected',
      locations: ['Bay of Bengal'],
      lastUpdated: '30 minutes ago',
    },
    {
      id: '4',
      name: 'Rough Sea',
      icon: 'boat-outline',
      color: '#9C27B0',
      severity: 'Medium',
      description: 'Sea conditions unfavorable for fishing',
      locations: ['Andhra Pradesh', 'Odisha'],
      lastUpdated: '45 minutes ago',
    },
  ];

  const historicalHazards = [
    {
      id: '1',
      name: 'Cyclone Tauktae',
      date: 'May 2021',
      impact: 'High',
      affected: 'Gujarat, Maharashtra, Kerala',
    },
    {
      id: '2',
      name: 'Cyclone Yaas',
      date: 'May 2021',
      impact: 'High',
      affected: 'West Bengal, Odisha',
    },
    {
      id: '3',
      name: 'High Wave Event',
      date: 'March 2021',
      impact: 'Medium',
      affected: 'Tamil Nadu, Kerala',
    },
  ];

  const HazardCard = ({ hazard }) => (
    <View style={styles.hazardCard}>
      <View style={styles.hazardHeader}>
        <View style={[styles.hazardIcon, { backgroundColor: hazard.color + '20' }]}>
          <Ionicons name={hazard.icon} size={24} color={hazard.color} />
        </View>
        <View style={styles.hazardInfo}>
          <Text style={styles.hazardName}>{hazard.name}</Text>
          <Text style={styles.hazardDescription}>{hazard.description}</Text>
        </View>
        <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(hazard.severity) }]}>
          <Text style={styles.severityText}>{hazard.severity}</Text>
        </View>
      </View>
      
      <View style={styles.hazardDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.detailText}>{hazard.locations.join(', ')}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.detailText}>Updated {hazard.lastUpdated}</Text>
        </View>
      </View>
    </View>
  );

  const HistoricalCard = ({ hazard }) => (
    <View style={styles.historicalCard}>
      <Text style={styles.historicalName}>{hazard.name}</Text>
      <Text style={styles.historicalDate}>{hazard.date}</Text>
      <Text style={styles.historicalAffected}>{hazard.affected}</Text>
      <View style={[styles.impactBadge, { backgroundColor: getImpactColor(hazard.impact) }]}>
        <Text style={styles.impactText}>{hazard.impact} Impact</Text>
      </View>
    </View>
  );

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Critical': return '#F44336';
      case 'High': return '#FF9800';
      case 'Medium': return '#FFC107';
      case 'Low': return '#4CAF50';
      default: return '#9E9E9E';
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'High': return '#F44336';
      case 'Medium': return '#FF9800';
      case 'Low': return '#4CAF50';
      default: return '#9E9E9E';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#FF5722', '#E64A19']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>⚠️ Ocean Hazards</Text>
        <Text style={styles.headerSubtitle}>🌊 Real-time Monitoring & Alerts</Text>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'current' && styles.activeTab]}
          onPress={() => setActiveTab('current')}
        >
          <Text style={[styles.tabText, activeTab === 'current' && styles.activeTabText]}>
            Current Hazards
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'historical' && styles.activeTab]}
          onPress={() => setActiveTab('historical')}
        >
          <Text style={[styles.tabText, activeTab === 'historical' && styles.activeTabText]}>
            Historical Data
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'current' ? (
          <View>
            {/* Alert Summary */}
            <View style={styles.alertSummary}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>4</Text>
                <Text style={styles.summaryLabel}>Active Hazards</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>1</Text>
                <Text style={styles.summaryLabel}>Critical Alerts</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>7</Text>
                <Text style={styles.summaryLabel}>States Affected</Text>
              </View>
            </View>

            {/* Current Hazards List */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Active Hazards</Text>
              {hazardTypes.map((hazard) => (
                <HazardCard key={hazard.id} hazard={hazard} />
              ))}
            </View>

            {/* Safety Guidelines */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Safety Guidelines</Text>
              <View style={styles.guidelineCard}>
                <Ionicons name="shield-checkmark-outline" size={24} color="#4CAF50" />
                <View style={styles.guidelineContent}>
                  <Text style={styles.guidelineTitle}>Stay Safe</Text>
                  <Text style={styles.guidelineText}>
                    • Avoid venturing into the sea during high wave conditions{'\n'}
                    • Follow local authority advisories{'\n'}
                    • Keep emergency contacts handy{'\n'}
                    • Monitor weather updates regularly
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View>
            {/* Historical Data */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Historical Events</Text>
              {historicalHazards.map((hazard, index) => (
                <HistoricalCard key={index} hazard={hazard} />
              ))}
            </View>

            {/* Statistics */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Annual Statistics</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>23</Text>
                  <Text style={styles.statLabel}>Cyclones Tracked</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>156</Text>
                  <Text style={styles.statLabel}>High Wave Events</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>89%</Text>
                  <Text style={styles.statLabel}>Accuracy Rate</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>24hrs</Text>
                  <Text style={styles.statLabel}>Avg. Warning Time</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 30,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.9,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginTop: -15,
    borderRadius: 8,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#FF5722',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  alertSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF5722',
    marginBottom: 5,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  hazardCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  hazardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  hazardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  hazardInfo: {
    flex: 1,
  },
  hazardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  hazardDescription: {
    fontSize: 14,
    color: '#666',
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  severityText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '600',
  },
  hazardDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  historicalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  historicalName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  historicalDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  historicalAffected: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  impactBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  impactText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '600',
  },
  guidelineCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  guidelineContent: {
    flex: 1,
    marginLeft: 12,
  },
  guidelineTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  guidelineText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF5722',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default HazardsScreen;
