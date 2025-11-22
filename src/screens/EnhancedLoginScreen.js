import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const EnhancedLoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [enableNotifications, setEnableNotifications] = useState(true);
  const [userType, setUserType] = useState('individual'); // individual, organization, authority

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!isLogin && !agreeToTerms) {
      Alert.alert('Error', 'Please agree to the terms and conditions');
      return;
    }

    setLoading(true);
    
    try {
      // Simulate authentication with user profile creation
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const userProfile = {
        email,
        fullName: fullName || 'Ocean Safety User',
        phone,
        organization,
        userType,
        enableNotifications,
        joinedAt: new Date().toISOString(),
        reportsSubmitted: 0,
        reportsVerified: 0,
        proximityRadius: 5, // km
        preferences: {
          alertTypes: ['critical', 'high'],
          platforms: ['twitter', 'instagram', 'facebook'],
          autoVerification: false
        }
      };

      // Store user profile (in real app, this would go to Supabase)
      console.log('User profile created:', userProfile);
      
      Alert.alert(
        'Success',
        isLogin ? 'Welcome back to Samudra Saathi!' : 'Account created successfully! Welcome to our ocean safety community.',
        [
          {
            text: 'Continue',
            onPress: () => navigation.navigate('Main')
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const UserTypeSelector = () => (
    <View style={styles.userTypeContainer}>
      <Text style={styles.userTypeLabel}>I am a:</Text>
      <View style={styles.userTypeButtons}>
        {[
          { key: 'individual', label: 'Individual', icon: 'person-outline' },
          { key: 'organization', label: 'Organization', icon: 'business-outline' },
          { key: 'authority', label: 'Authority', icon: 'shield-outline' }
        ].map(type => (
          <TouchableOpacity
            key={type.key}
            style={[
              styles.userTypeButton,
              userType === type.key && styles.selectedUserType
            ]}
            onPress={() => setUserType(type.key)}
          >
            <Ionicons 
              name={type.icon} 
              size={16} 
              color={userType === type.key ? '#2196F3' : '#666'} 
            />
            <Text style={[
              styles.userTypeText,
              userType === type.key && styles.selectedUserTypeText
            ]}>
              {type.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <LinearGradient
            colors={['#0D47A1', '#1976D2', '#2196F3']}
            style={styles.header}
          >
            <View style={styles.logoContainer}>
              <View style={styles.logo}>
                <Ionicons name="water" size={40} color="#fff" />
                <Ionicons name="shield-checkmark" size={24} color="#fff" style={styles.shieldIcon} />
              </View>
              <Text style={styles.appName}>Samudra Saathi</Text>
              <Text style={styles.tagline}>Ocean Safety Guardian</Text>
              <Text style={styles.partnership}>🤝 In Partnership with INCOIS</Text>
            </View>
          </LinearGradient>

          {/* Form Container */}
          <View style={styles.formContainer}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>
                {isLogin ? 'Welcome Back' : 'Join Our Mission'}
              </Text>
              <Text style={styles.formSubtitle}>
                {isLogin ? 'Sign in to continue protecting our oceans' : 'Help us monitor and protect our marine ecosystem'}
              </Text>
            </View>

            {/* Form Fields */}
            <View style={styles.form}>
              {!isLogin && <UserTypeSelector />}

              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                >
                  <Ionicons 
                    name={showPassword ? "eye-outline" : "eye-off-outline"} 
                    size={20} 
                    color="#666" 
                  />
                </TouchableOpacity>
              </View>

              {!isLogin && (
                <>
                  <View style={styles.inputContainer}>
                    <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Full name *"
                      value={fullName}
                      onChangeText={setFullName}
                      autoCapitalize="words"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Phone number (optional)"
                      value={phone}
                      onChangeText={setPhone}
                      keyboardType="phone-pad"
                    />
                  </View>

                  {(userType === 'organization' || userType === 'authority') && (
                    <View style={styles.inputContainer}>
                      <Ionicons name="business-outline" size={20} color="#666" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder={userType === 'authority' ? 'Authority/Department name' : 'Organization name'}
                        value={organization}
                        onChangeText={setOrganization}
                        autoCapitalize="words"
                      />
                    </View>
                  )}

                  {/* Notification Preference */}
                  <View style={styles.switchContainer}>
                    <View style={styles.switchLabel}>
                      <Ionicons name="notifications-outline" size={20} color="#666" />
                      <Text style={styles.switchText}>Enable proximity alerts</Text>
                    </View>
                    <Switch
                      value={enableNotifications}
                      onValueChange={setEnableNotifications}
                      trackColor={{ false: '#e0e0e0', true: '#2196F3' }}
                      thumbColor={enableNotifications ? '#fff' : '#f4f3f4'}
                    />
                  </View>

                  {/* Terms Agreement */}
                  <View style={styles.termsContainer}>
                    <TouchableOpacity
                      style={styles.checkbox}
                      onPress={() => setAgreeToTerms(!agreeToTerms)}
                    >
                      <Ionicons 
                        name={agreeToTerms ? "checkbox" : "square-outline"} 
                        size={20} 
                        color={agreeToTerms ? "#2196F3" : "#666"} 
                      />
                    </TouchableOpacity>
                    <Text style={styles.termsText}>
                      I agree to the{' '}
                      <Text style={styles.termsLink}>Terms of Service</Text>
                      {' '}and{' '}
                      <Text style={styles.termsLink}>Privacy Policy</Text>
                    </Text>
                  </View>
                </>
              )}

              {isLogin && (
                <TouchableOpacity style={styles.forgotPassword}>
                  <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                </TouchableOpacity>
              )}

              {/* Auth Button */}
              <TouchableOpacity
                style={[styles.authButton, loading && styles.authButtonDisabled]}
                onPress={handleAuth}
                disabled={loading}
              >
                <LinearGradient
                  colors={['#2196F3', '#1976D2']}
                  style={styles.authButtonGradient}
                >
                  {loading ? (
                    <Text style={styles.authButtonText}>Processing...</Text>
                  ) : (
                    <Text style={styles.authButtonText}>
                      {isLogin ? 'Sign In' : 'Create Account'}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Toggle Auth Mode */}
              <View style={styles.toggleContainer}>
                <Text style={styles.toggleText}>
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                </Text>
                <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
                  <Text style={styles.toggleLink}>
                    {isLogin ? 'Sign Up' : 'Sign In'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Enhanced Features Preview */}
          <View style={styles.featuresContainer}>
            <Text style={styles.featuresTitle}>Advanced Ocean Safety Features</Text>
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <Ionicons name="map-outline" size={20} color="#2196F3" />
                <Text style={styles.featureText}>Real-time Hazard Maps with AI Detection</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="notifications-outline" size={20} color="#2196F3" />
                <Text style={styles.featureText}>Smart Proximity Alerts</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="analytics-outline" size={20} color="#2196F3" />
                <Text style={styles.featureText}>AI-Powered Social Media Monitoring</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="people-outline" size={20} color="#2196F3" />
                <Text style={styles.featureText}>Crowdsourced Report Verification</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="camera-outline" size={20} color="#2196F3" />
                <Text style={styles.featureText}>Image Recognition for Hazards</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="shield-checkmark-outline" size={20} color="#2196F3" />
                <Text style={styles.featureText}>Government Partnership (INCOIS)</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    position: 'relative',
    marginBottom: 15,
  },
  shieldIcon: {
    position: 'absolute',
    bottom: -5,
    right: -5,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  partnership: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
  formContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  userTypeContainer: {
    marginBottom: 20,
  },
  userTypeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  userTypeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  userTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  selectedUserType: {
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD',
  },
  userTypeText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
    fontWeight: '600',
  },
  selectedUserTypeText: {
    color: '#2196F3',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: '#f9f9f9',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
  },
  eyeIcon: {
    padding: 4,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  switchText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  termsLink: {
    color: '#2196F3',
    fontWeight: '600',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '600',
  },
  authButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  authButtonDisabled: {
    opacity: 0.7,
  },
  authButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  authButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleText: {
    color: '#666',
    fontSize: 14,
  },
  toggleLink: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '600',
  },
  featuresContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 40,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  featuresList: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    flex: 1,
  },
});

export default EnhancedLoginScreen;
