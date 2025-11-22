import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Linking,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { DatabaseService } from '../services/databaseService';

const ContactScreen = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contactMethods = [
    {
      id: '1',
      title: 'Emergency Hotline',
      subtitle: '24/7 Ocean Emergency Response',
      icon: 'call',
      value: '+91-1800-123-4567',
      color: '#F44336',
      action: () => Linking.openURL('tel:+911800123456'),
    },
    {
      id: '2',
      title: 'Email Support',
      subtitle: 'General inquiries and support',
      icon: 'mail',
      value: 'support@samudrasaathi.gov.in',
      color: '#2196F3',
      action: () => Linking.openURL('mailto:support@samudrasaathi.gov.in'),
    },
    {
      id: '3',
      title: 'WhatsApp',
      subtitle: 'Quick updates and alerts',
      icon: 'logo-whatsapp',
      value: '+91-98765-43210',
      color: '#4CAF50',
      action: () => Linking.openURL('whatsapp://send?phone=919876543210'),
    },
    {
      id: '4',
      title: 'Telegram',
      subtitle: 'Join our community channel',
      icon: 'paper-plane',
      value: '@SamudraSaathi',
      color: '#2196F3',
      action: () => Linking.openURL('https://t.me/SamudraSaathi'),
    },
  ];

  const offices = [
    {
      name: 'INCOIS Headquarters',
      address: 'Pragathi Nagar, Nizampet, Hyderabad, Telangana 500090',
      phone: '+91-40-2389-5000',
      email: 'director@incois.gov.in',
      coordinates: '17.4924° N, 78.3984° E',
    },
    {
      name: 'Regional Office - Chennai',
      address: 'Anna University Campus, Chennai, Tamil Nadu 600025',
      phone: '+91-44-2235-7890',
      email: 'chennai@incois.gov.in',
      coordinates: '13.0827° N, 80.2707° E',
    },
    {
      name: 'Regional Office - Mumbai',
      address: 'Naval Dockyard, Mumbai, Maharashtra 400001',
      phone: '+91-22-2265-4321',
      email: 'mumbai@incois.gov.in',
      coordinates: '18.9220° N, 72.8347° E',
    },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
      Alert.alert('Validation Error', 'Please fill in all required fields (Name, Email, Subject, and Message).');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await DatabaseService.submitContactForm(formData);
      
      if (result.success) {
        Alert.alert(
          'Success!', 
          'Your message has been sent successfully. We will get back to you soon.',
          [{ text: 'OK', onPress: () => {
            // Reset form
            setFormData({
              name: '',
              email: '',
              phone: '',
              subject: '',
              message: '',
            });
          }}]
        );
      } else {
        Alert.alert('Error', result.error || 'Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Form submission error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const ContactMethodCard = ({ method }) => (
    <TouchableOpacity style={styles.contactCard} onPress={method.action}>
      <View style={[styles.contactIcon, { backgroundColor: method.color + '20' }]}>
        <Ionicons name={method.icon} size={24} color={method.color} />
      </View>
      <View style={styles.contactInfo}>
        <Text style={styles.contactTitle}>{method.title}</Text>
        <Text style={styles.contactSubtitle}>{method.subtitle}</Text>
        <Text style={[styles.contactValue, { color: method.color }]}>{method.value}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  const OfficeCard = ({ office }) => (
    <View style={styles.officeCard}>
      <Text style={styles.officeName}>{office.name}</Text>
      <View style={styles.officeDetail}>
        <Ionicons name="location-outline" size={16} color="#666" />
        <Text style={styles.officeText}>{office.address}</Text>
      </View>
      <View style={styles.officeDetail}>
        <Ionicons name="call-outline" size={16} color="#666" />
        <Text style={styles.officeText}>{office.phone}</Text>
      </View>
      <View style={styles.officeDetail}>
        <Ionicons name="mail-outline" size={16} color="#666" />
        <Text style={styles.officeText}>{office.email}</Text>
      </View>
      <View style={styles.officeDetail}>
        <Ionicons name="navigate-outline" size={16} color="#666" />
        <Text style={styles.officeText}>{office.coordinates}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#9C27B0', '#7B1FA2']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Contact Us</Text>
        <Text style={styles.headerSubtitle}>Get in touch with our team</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick Contact Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Contact</Text>
          {contactMethods.map((method) => (
            <ContactMethodCard key={method.id} method={method} />
          ))}
        </View>

        {/* Contact Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Send us a Message</Text>
          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your full name"
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your email address"
                keyboardType="email-address"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your phone number"
                keyboardType="phone-pad"
                value={formData.phone}
                onChangeText={(value) => handleInputChange('phone', value)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Subject *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter message subject"
                value={formData.subject}
                onChangeText={(value) => handleInputChange('subject', value)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Message *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Enter your message here..."
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                value={formData.message}
                onChangeText={(value) => handleInputChange('message', value)}
              />
            </View>

            <TouchableOpacity 
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]} 
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <ActivityIndicator size="small" color="#ffffff" />
                  <Text style={[styles.submitButtonText, { marginLeft: 10 }]}>Sending...</Text>
                </>
              ) : (
                <>
                  <Text style={styles.submitButtonText}>Send Message</Text>
                  <Ionicons name="send" size={20} color="#ffffff" />
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Office Locations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Offices</Text>
          {offices.map((office, index) => (
            <OfficeCard key={index} office={office} />
          ))}
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          <View style={styles.faqContainer}>
            <View style={styles.faqItem}>
              <Text style={styles.faqQuestion}>How do I report an ocean hazard?</Text>
              <Text style={styles.faqAnswer}>
                You can report hazards through the 'Report Hazard' section in the app, 
                call our emergency hotline, or use the quick report feature on the dashboard.
              </Text>
            </View>
            
            <View style={styles.faqItem}>
              <Text style={styles.faqQuestion}>What areas does Samudra Saathi cover?</Text>
              <Text style={styles.faqAnswer}>
                We monitor all 7,517 km of India's coastline across 13 coastal states 
                and union territories, providing 24/7 ocean safety information.
              </Text>
            </View>
            
            <View style={styles.faqItem}>
              <Text style={styles.faqQuestion}>How accurate are the weather predictions?</Text>
              <Text style={styles.faqAnswer}>
                Our predictions have an accuracy rate of 89% with an average warning 
                time of 24 hours, using advanced satellite data and numerical models.
              </Text>
            </View>
          </View>
        </View>

        {/* Social Media Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Follow Us</Text>
          <View style={styles.socialContainer}>
            <TouchableOpacity style={styles.socialButton}>
              <Ionicons name="logo-twitter" size={24} color="#1DA1F2" />
              <Text style={styles.socialText}>Twitter</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialButton}>
              <Ionicons name="logo-facebook" size={24} color="#4267B2" />
              <Text style={styles.socialText}>Facebook</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialButton}>
              <Ionicons name="logo-instagram" size={24} color="#E4405F" />
              <Text style={styles.socialText}>Instagram</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialButton}>
              <Ionicons name="logo-youtube" size={24} color="#FF0000" />
              <Text style={styles.socialText}>YouTube</Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  contactCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  contactIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  contactSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  formContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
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
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#9C27B0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 10,
  },
  submitButtonDisabled: {
    backgroundColor: '#9C27B0AA',
    opacity: 0.7,
  },
  officeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  officeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  officeDetail: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  officeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    flex: 1,
    lineHeight: 20,
  },
  faqContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  faqItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  socialContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  socialButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    width: '48%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  socialText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 8,
  },
});

export default ContactScreen;
