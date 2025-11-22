import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const AboutScreen = () => {
  const FeatureCard = ({ icon, title, description, color }) => (
    <View style={styles.featureCard}>
      <View style={[styles.featureIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  );

  const TeamMember = ({ name, role, icon }) => (
    <View style={styles.teamMember}>
      <View style={styles.memberIcon}>
        <Ionicons name={icon} size={32} color="#2196F3" />
      </View>
      <Text style={styles.memberName}>{name}</Text>
      <Text style={styles.memberRole}>{role}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={['#2196F3', '#1976D2']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>🌊 About Samudra Saathi</Text>
          <Text style={styles.headerSubtitle}>
            🛡️ Empowering Coastal Communities Through Technology
          </Text>
        </LinearGradient>

        {/* About Content */}
        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What is Samudra Saathi?</Text>
            <Text style={styles.sectionText}>
              Samudra Saathi is a comprehensive ocean safety platform developed by INCOIS 
              (Indian National Centre for Ocean Information Services) under the Ministry of 
              Earth Sciences, Government of India. Our platform serves as a bridge between 
              advanced oceanographic research and coastal communities, providing real-time 
              hazard information and safety solutions.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Our Impact</Text>
            <View style={styles.impactGrid}>
              <View style={styles.impactItem}>
                <Text style={styles.impactNumber}>7,517 km</Text>
                <Text style={styles.impactLabel}>Coastline Monitored</Text>
              </View>
              <View style={styles.impactItem}>
                <Text style={styles.impactNumber}>13</Text>
                <Text style={styles.impactLabel}>States & UTs Covered</Text>
              </View>
              <View style={styles.impactItem}>
                <Text style={styles.impactNumber}>400M+</Text>
                <Text style={styles.impactLabel}>People Protected</Text>
              </View>
              <View style={styles.impactItem}>
                <Text style={styles.impactNumber}>24/7</Text>
                <Text style={styles.impactLabel}>Monitoring</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Key Features</Text>
            <View style={styles.featuresGrid}>
              <FeatureCard
                icon="warning-outline"
                title="Hazard Reporting"
                description="Real-time reporting and tracking of ocean hazards"
                color="#FF5722"
              />
              <FeatureCard
                icon="analytics-outline"
                title="Data Analytics"
                description="Advanced analytics for coastal safety insights"
                color="#2196F3"
              />
              <FeatureCard
                icon="notifications-outline"
                title="Early Warnings"
                description="Timely alerts for potential ocean hazards"
                color="#FF9800"
              />
              <FeatureCard
                icon="people-outline"
                title="Community Network"
                description="Collaborative platform for coastal communities"
                color="#4CAF50"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Our Technology</Text>
            <Text style={styles.sectionText}>
              Samudra Saathi leverages cutting-edge technologies including satellite 
              observations, numerical models, IoT sensors, and machine learning algorithms 
              to provide accurate and timely ocean information. Our platform integrates 
              multiple data sources to deliver comprehensive coastal safety solutions.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>INCOIS Team</Text>
            <View style={styles.teamGrid}>
              <TeamMember
                name="Dr. Sudhir Kumar"
                role="Director, INCOIS"
                icon="person-circle-outline"
              />
              <TeamMember
                name="Research Team"
                role="Ocean Scientists"
                icon="flask-outline"
              />
              <TeamMember
                name="Tech Team"
                role="Platform Developers"
                icon="code-slash-outline"
              />
              <TeamMember
                name="Operations"
                role="24/7 Monitoring"
                icon="time-outline"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Get Involved</Text>
            <Text style={styles.sectionText}>
              Join our mission to make India's coastline safer. Whether you're a fisherman, 
              coastal resident, researcher, or simply someone who cares about ocean safety, 
              your participation makes a difference.
            </Text>
            
            <TouchableOpacity style={styles.ctaButton}>
              <Text style={styles.ctaButtonText}>Join Our Community</Text>
              <Ionicons name="arrow-forward" size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#ffffff',
    textAlign: 'center',
    opacity: 0.9,
  },
  content: {
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 25,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  sectionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666',
    textAlign: 'justify',
  },
  impactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  impactItem: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  impactNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 5,
  },
  impactLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    alignItems: 'center',
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },
  teamGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  teamMember: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 20,
  },
  memberIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e3f2fd',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  memberName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
  },
  memberRole: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  ctaButton: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginTop: 20,
  },
  ctaButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 10,
  },
});

export default AboutScreen;
