import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const ReportHazardScreen = () => {
  const [formData, setFormData] = useState({
    hazardType: '',
    location: '',
    severity: '',
    description: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
  });

  const [currentStep, setCurrentStep] = useState(1);

  const hazardTypes = [
    { id: 'high_waves', name: 'High Waves', icon: 'water', color: '#2196F3' },
    { id: 'strong_currents', name: 'Strong Currents', icon: 'arrow-forward-circle', color: '#FF9800' },
    { id: 'cyclone', name: 'Cyclone/Storm', icon: 'thunderstorm', color: '#F44336' },
    { id: 'rough_sea', name: 'Rough Sea Conditions', icon: 'boat', color: '#9C27B0' },
    { id: 'oil_spill', name: 'Oil Spill', icon: 'warning', color: '#795548' },
    { id: 'marine_debris', name: 'Marine Debris', icon: 'trash', color: '#607D8B' },
    { id: 'unusual_activity', name: 'Unusual Marine Activity', icon: 'fish', color: '#4CAF50' },
    { id: 'other', name: 'Other', icon: 'ellipsis-horizontal', color: '#9E9E9E' },
  ];

  const severityLevels = [
    { id: 'low', name: 'Low', description: 'Minor concern, no immediate danger', color: '#4CAF50' },
    { id: 'medium', name: 'Medium', description: 'Moderate risk, caution advised', color: '#FF9800' },
    { id: 'high', name: 'High', description: 'Significant risk, avoid area', color: '#F44336' },
    { id: 'critical', name: 'Critical', description: 'Immediate danger, emergency response needed', color: '#D32F2F' },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNext = () => {
    // Validate current step before proceeding
    if (currentStep === 1 && !formData.hazardType) {
      Alert.alert('Required Field', 'Please select a hazard type to continue.');
      return;
    }
    
    if (currentStep === 2 && (!formData.location || !formData.severity)) {
      Alert.alert('Required Fields', 'Please fill in location and severity level to continue.');
      return;
    }
    
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    // Validate form
    if (!formData.hazardType || !formData.location || !formData.severity) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    // Submit form
    Alert.alert(
      'Report Submitted',
      'Thank you for reporting this hazard. Our team will review it shortly and take appropriate action.',
      [
        {
          text: 'OK',
          onPress: () => {
            // Reset form
            setFormData({
              hazardType: '',
              location: '',
              severity: '',
              description: '',
              contactName: '',
              contactPhone: '',
              contactEmail: '',
            });
            setCurrentStep(1);
          }
        }
      ]
    );
  };

  const HazardTypeCard = ({ hazard, selected, onSelect }) => (
    <TouchableOpacity
      style={[styles.hazardTypeCard, selected && styles.selectedCard]}
      onPress={() => onSelect(hazard.id)}
    >
      <View style={[styles.hazardTypeIcon, { backgroundColor: hazard.color + '20' }]}>
        <Ionicons name={hazard.icon} size={24} color={hazard.color} />
      </View>
      <Text style={[styles.hazardTypeName, selected && styles.selectedText]}>
        {hazard.name}
      </Text>
      {selected && (
        <Ionicons name="checkmark-circle" size={20} color="#2196F3" />
      )}
    </TouchableOpacity>
  );

  const SeverityCard = ({ severity, selected, onSelect }) => (
    <TouchableOpacity
      style={[styles.severityCard, selected && styles.selectedCard]}
      onPress={() => onSelect(severity.id)}
    >
      <View style={styles.severityHeader}>
        <Text style={[styles.severityName, { color: severity.color }]}>
          {severity.name}
        </Text>
        {selected && (
          <Ionicons name="checkmark-circle" size={20} color="#2196F3" />
        )}
      </View>
      <Text style={styles.severityDescription}>{severity.description}</Text>
    </TouchableOpacity>
  );

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What type of hazard are you reporting?</Text>
            <Text style={styles.stepSubtitle}>Select the category that best describes the hazard</Text>
            
            <View style={styles.hazardTypesGrid}>
              {hazardTypes.map((hazard) => (
                <HazardTypeCard
                  key={hazard.id}
                  hazard={hazard}
                  selected={formData.hazardType === hazard.id}
                  onSelect={(id) => handleInputChange('hazardType', id)}
                />
              ))}
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Hazard Details</Text>
            <Text style={styles.stepSubtitle}>Provide location and severity information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Location *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter specific location (e.g., Beach name, coordinates)"
                value={formData.location}
                onChangeText={(value) => handleInputChange('location', value)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Severity Level *</Text>
              {severityLevels.map((severity) => (
                <SeverityCard
                  key={severity.id}
                  severity={severity}
                  selected={formData.severity === severity.id}
                  onSelect={(id) => handleInputChange('severity', id)}
                />
              ))}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Provide additional details about the hazard..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={formData.description}
                onChangeText={(value) => handleInputChange('description', value)}
              />
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Contact Information</Text>
            <Text style={styles.stepSubtitle}>Help us reach you for follow-up if needed</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Your Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your full name"
                value={formData.contactName}
                onChangeText={(value) => handleInputChange('contactName', value)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your phone number"
                keyboardType="phone-pad"
                value={formData.contactPhone}
                onChangeText={(value) => handleInputChange('contactPhone', value)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your email address"
                keyboardType="email-address"
                value={formData.contactEmail}
                onChangeText={(value) => handleInputChange('contactEmail', value)}
              />
            </View>

            {/* Summary */}
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryTitle}>Report Summary</Text>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Hazard Type:</Text>
                <Text style={styles.summaryValue}>
                  {hazardTypes.find(h => h.id === formData.hazardType)?.name || 'Not selected'}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Location:</Text>
                <Text style={styles.summaryValue}>{formData.location || 'Not provided'}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Severity:</Text>
                <Text style={styles.summaryValue}>
                  {severityLevels.find(s => s.id === formData.severity)?.name || 'Not selected'}
                </Text>
              </View>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#F44336', '#D32F2F']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Report Hazard</Text>
        <Text style={styles.headerSubtitle}>Help keep our coastline safe</Text>
      </LinearGradient>

      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        {[1, 2, 3].map((step) => (
          <View key={step} style={styles.progressStep}>
            <View style={[
              styles.progressCircle,
              currentStep >= step && styles.activeProgressCircle
            ]}>
              <Text style={[
                styles.progressText,
                currentStep >= step && styles.activeProgressText
              ]}>
                {step}
              </Text>
            </View>
            {step < 3 && (
              <View style={[
                styles.progressLine,
                currentStep > step && styles.activeProgressLine
              ]} />
            )}
          </View>
        ))}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderStep()}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        <View style={styles.buttonRow}>
          {currentStep > 1 ? (
            <TouchableOpacity style={styles.secondaryButton} onPress={handlePrevious}>
              <Ionicons name="chevron-back" size={20} color="#2196F3" />
              <Text style={styles.secondaryButtonText}>Previous</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.buttonPlaceholder} />
          )}
          
          {currentStep < 3 ? (
            <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
              <Text style={styles.primaryButtonText}>Next</Text>
              <Ionicons name="chevron-forward" size={20} color="#ffffff" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit}>
              <Text style={styles.primaryButtonText}>Submit Report</Text>
              <Ionicons name="send" size={20} color="#ffffff" />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <Text style={styles.stepText}>Step {currentStep} of 3</Text>
        </View>
      </View>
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
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginTop: -15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  progressStep: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeProgressCircle: {
    backgroundColor: '#2196F3',
  },
  progressText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  activeProgressText: {
    color: '#ffffff',
  },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 10,
  },
  activeProgressLine: {
    backgroundColor: '#2196F3',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  stepContent: {
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  hazardTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  hazardTypeCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 15,
    minHeight: 120, // Ensure consistent height
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  selectedCard: {
    borderColor: '#2196F3',
    backgroundColor: '#e3f2fd',
  },
  hazardTypeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  hazardTypeName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
    lineHeight: 16,
  },
  selectedText: {
    color: '#2196F3',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  severityCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  severityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  severityName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  severityDescription: {
    fontSize: 14,
    color: '#666',
  },
  summaryContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  summaryItem: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    width: 100,
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  navigationContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 60, // Extra space for floating tab bar
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonPlaceholder: {
    minWidth: 120,
  },
  stepIndicator: {
    alignItems: 'center',
  },
  stepText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: '#F44336',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 120,
    justifyContent: 'center',
    shadowColor: '#F44336',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#2196F3',
    backgroundColor: '#ffffff',
    minWidth: 120,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryButtonText: {
    color: '#2196F3',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
});

export default ReportHazardScreen;
