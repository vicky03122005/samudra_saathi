import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const UserProfileScreen = ({ navigation }) => {
  const [userProfile, setUserProfile] = useState({
    fullName: 'Dr. Marine Researcher',
    email: 'marine.researcher@incois.gov.in',
    phone: '+91 98765 43210',
    organization: 'Indian National Centre for Ocean Information Services',
    userType: 'authority',
    joinedAt: '2024-01-15',
    reportsSubmitted: 23,
    reportsVerified: 156,
    proximityRadius: 10,
    enableNotifications: true,
    preferences: {
      alertTypes: ['critical', 'high', 'medium'],
      platforms: ['twitter', 'instagram', 'facebook'],
      autoVerification: true,
      emailNotifications: true,
      pushNotifications: true,
    }
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({ ...userProfile });

  const handleSaveProfile = () => {
    setUserProfile({ ...editedProfile });
    setIsEditing(false);
    Alert.alert('Success', 'Profile updated successfully!');
  };

  const handleCancelEdit = () => {
    setEditedProfile({ ...userProfile });
    setIsEditing(false);
  };

  const togglePreference = (category, item) => {
    setEditedProfile(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [category]: category === 'alertTypes' 
          ? prev.preferences[category].includes(item)
            ? prev.preferences[category].filter(type => type !== item)
            : [...prev.preferences[category], item]
          : category === 'platforms'
            ? prev.preferences[category].includes(item)
              ? prev.preferences[category].filter(platform => platform !== item)
              : [...prev.preferences[category], item]
            : !prev.preferences[category]
      }
    }));
  };

  const getUserTypeIcon = (type) => {
    const icons = {
      individual: 'person',
      organization: 'business',
      authority: 'shield-checkmark'
    };
    return icons[type] || 'person';
  };

  const getUserTypeColor = (type) => {
    const colors = {
      individual: '#4CAF50',
      organization: '#2196F3',
      authority: '#FF9800'
    };
    return colors[type] || '#4CAF50';
  };

  const StatCard = ({ icon, value, label, color }) => (
    <View style={styles.statCard}>
      <LinearGradient colors={[color, color + 'CC']} style={styles.statGradient}>
        <Ionicons name={icon} size={24} color="#fff" />
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={['#2196F3', '#1976D2']} style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Profile</Text>
            <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
              <Ionicons name={isEditing ? "close" : "create"} size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Profile Info */}
        <View style={styles.profileSection}>
          <View style={styles.profileHeader}>
            <View style={[styles.avatar, { backgroundColor: getUserTypeColor(userProfile.userType) }]}>
              <Ionicons name={getUserTypeIcon(userProfile.userType)} size={40} color="#fff" />
            </View>
            <View style={styles.profileInfo}>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={editedProfile.fullName}
                  onChangeText={(text) => setEditedProfile(prev => ({ ...prev, fullName: text }))}
                  placeholder="Full Name"
                />
              ) : (
                <Text style={styles.profileName}>{userProfile.fullName}</Text>
              )}
              <View style={styles.userTypeBadge}>
                <Text style={styles.userTypeText}>
                  {userProfile.userType.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.joinDate}>
                Member since {new Date(userProfile.joinedAt).toLocaleDateString()}
              </Text>
            </View>
          </View>

          {/* Contact Info */}
          <View style={styles.contactSection}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            
            <View style={styles.contactItem}>
              <Ionicons name="mail-outline" size={20} color="#666" />
              {isEditing ? (
                <TextInput
                  style={styles.contactEditInput}
                  value={editedProfile.email}
                  onChangeText={(text) => setEditedProfile(prev => ({ ...prev, email: text }))}
                  placeholder="Email"
                  keyboardType="email-address"
                />
              ) : (
                <Text style={styles.contactText}>{userProfile.email}</Text>
              )}
            </View>

            <View style={styles.contactItem}>
              <Ionicons name="call-outline" size={20} color="#666" />
              {isEditing ? (
                <TextInput
                  style={styles.contactEditInput}
                  value={editedProfile.phone}
                  onChangeText={(text) => setEditedProfile(prev => ({ ...prev, phone: text }))}
                  placeholder="Phone"
                  keyboardType="phone-pad"
                />
              ) : (
                <Text style={styles.contactText}>{userProfile.phone}</Text>
              )}
            </View>

            <View style={styles.contactItem}>
              <Ionicons name="business-outline" size={20} color="#666" />
              {isEditing ? (
                <TextInput
                  style={styles.contactEditInput}
                  value={editedProfile.organization}
                  onChangeText={(text) => setEditedProfile(prev => ({ ...prev, organization: text }))}
                  placeholder="Organization"
                />
              ) : (
                <Text style={styles.contactText}>{userProfile.organization}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Activity Statistics</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon="document-text-outline"
              value={userProfile.reportsSubmitted}
              label="Reports Submitted"
              color="#2196F3"
            />
            <StatCard
              icon="checkmark-circle-outline"
              value={userProfile.reportsVerified}
              label="Reports Verified"
              color="#4CAF50"
            />
            <StatCard
              icon="location-outline"
              value={`${userProfile.proximityRadius}km`}
              label="Alert Radius"
              color="#FF9800"
            />
            <StatCard
              icon="notifications-outline"
              value={userProfile.enableNotifications ? 'ON' : 'OFF'}
              label="Notifications"
              color="#9C27B0"
            />
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.preferencesSection}>
          <Text style={styles.sectionTitle}>Notification Preferences</Text>
          
          {/* Proximity Radius */}
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Proximity Alert Radius</Text>
            {isEditing ? (
              <View style={styles.radiusSelector}>
                {[5, 10, 15, 20].map(radius => (
                  <TouchableOpacity
                    key={radius}
                    style={[
                      styles.radiusButton,
                      editedProfile.proximityRadius === radius && styles.selectedRadius
                    ]}
                    onPress={() => setEditedProfile(prev => ({ ...prev, proximityRadius: radius }))}
                  >
                    <Text style={[
                      styles.radiusText,
                      editedProfile.proximityRadius === radius && styles.selectedRadiusText
                    ]}>
                      {radius}km
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={styles.preferenceValue}>{userProfile.proximityRadius}km</Text>
            )}
          </View>

          {/* Alert Types */}
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Alert Severity Levels</Text>
            <View style={styles.checkboxGroup}>
              {['critical', 'high', 'medium', 'low'].map(type => (
                <TouchableOpacity
                  key={type}
                  style={styles.checkboxItem}
                  onPress={() => isEditing && togglePreference('alertTypes', type)}
                  disabled={!isEditing}
                >
                  <Ionicons
                    name={editedProfile.preferences.alertTypes.includes(type) ? "checkbox" : "square-outline"}
                    size={20}
                    color={editedProfile.preferences.alertTypes.includes(type) ? "#2196F3" : "#666"}
                  />
                  <Text style={styles.checkboxLabel}>{type.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Social Media Platforms */}
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Monitor Platforms</Text>
            <View style={styles.checkboxGroup}>
              {['twitter', 'instagram', 'facebook'].map(platform => (
                <TouchableOpacity
                  key={platform}
                  style={styles.checkboxItem}
                  onPress={() => isEditing && togglePreference('platforms', platform)}
                  disabled={!isEditing}
                >
                  <Ionicons
                    name={editedProfile.preferences.platforms.includes(platform) ? "checkbox" : "square-outline"}
                    size={20}
                    color={editedProfile.preferences.platforms.includes(platform) ? "#2196F3" : "#666"}
                  />
                  <Text style={styles.checkboxLabel}>{platform.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Notification Toggles */}
          <View style={styles.toggleGroup}>
            <View style={styles.toggleItem}>
              <Text style={styles.toggleLabel}>Push Notifications</Text>
              <Switch
                value={editedProfile.preferences.pushNotifications}
                onValueChange={(value) => togglePreference('pushNotifications', value)}
                disabled={!isEditing}
                trackColor={{ false: '#e0e0e0', true: '#2196F3' }}
                thumbColor={editedProfile.preferences.pushNotifications ? '#fff' : '#f4f3f4'}
              />
            </View>

            <View style={styles.toggleItem}>
              <Text style={styles.toggleLabel}>Email Notifications</Text>
              <Switch
                value={editedProfile.preferences.emailNotifications}
                onValueChange={(value) => togglePreference('emailNotifications', value)}
                disabled={!isEditing}
                trackColor={{ false: '#e0e0e0', true: '#2196F3' }}
                thumbColor={editedProfile.preferences.emailNotifications ? '#fff' : '#f4f3f4'}
              />
            </View>

            <View style={styles.toggleItem}>
              <Text style={styles.toggleLabel}>Auto-Verify Reports</Text>
              <Switch
                value={editedProfile.preferences.autoVerification}
                onValueChange={(value) => togglePreference('autoVerification', value)}
                disabled={!isEditing}
                trackColor={{ false: '#e0e0e0', true: '#2196F3' }}
                thumbColor={editedProfile.preferences.autoVerification ? '#fff' : '#f4f3f4'}
              />
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        {isEditing && (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelEdit}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
              <LinearGradient colors={['#4CAF50', '#45A049']} style={styles.saveButtonGradient}>
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Additional Options */}
        <View style={styles.optionsSection}>
          <TouchableOpacity style={styles.optionItem}>
            <Ionicons name="document-text-outline" size={20} color="#666" />
            <Text style={styles.optionText}>My Reports</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionItem}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#666" />
            <Text style={styles.optionText}>Privacy Settings</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionItem}>
            <Ionicons name="help-circle-outline" size={20} color="#666" />
            <Text style={styles.optionText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.optionItem, styles.logoutItem]}>
            <Ionicons name="log-out-outline" size={20} color="#FF5722" />
            <Text style={[styles.optionText, styles.logoutText]}>Sign Out</Text>
          </TouchableOpacity>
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
    paddingTop: 10,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileSection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: -10,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  editInput: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#2196F3',
    paddingBottom: 4,
    marginBottom: 8,
  },
  userTypeBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  userTypeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  joinDate: {
    fontSize: 14,
    color: '#666',
  },
  contactSection: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 12,
    flex: 1,
  },
  contactEditInput: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#2196F3',
    paddingBottom: 4,
  },
  statsSection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 70) / 2,
    marginBottom: 15,
    borderRadius: 12,
    overflow: 'hidden',
  },
  statGradient: {
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#fff',
    marginTop: 4,
    textAlign: 'center',
  },
  preferencesSection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  preferenceItem: {
    marginBottom: 20,
  },
  preferenceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  preferenceValue: {
    fontSize: 16,
    color: '#666',
  },
  radiusSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  radiusButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  selectedRadius: {
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD',
  },
  radiusText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  selectedRadiusText: {
    color: '#2196F3',
  },
  checkboxGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 8,
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    fontWeight: '600',
  },
  toggleGroup: {
    marginTop: 10,
  },
  toggleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  toggleLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    marginRight: 10,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    marginLeft: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  optionsSection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    marginBottom: 30,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  logoutItem: {
    borderBottomWidth: 0,
  },
  logoutText: {
    color: '#FF5722',
  },
});

export default UserProfileScreen;
