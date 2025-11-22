import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('today');

  const dashboardStats = {
    today: {
      hazardReports: 12,
      activeAlerts: 4,
      usersOnline: 1247,
      dataPoints: 15680,
    },
    week: {
      hazardReports: 89,
      activeAlerts: 23,
      usersOnline: 8934,
      dataPoints: 109760,
    },
    month: {
      hazardReports: 356,
      activeAlerts: 78,
      usersOnline: 34567,
      dataPoints: 467890,
    },
  };

  const recentActivities = [
    {
      id: '1',
      type: 'hazard_report',
      title: 'High Wave Alert',
      location: 'Kerala Coast',
      time: '2 hours ago',
      severity: 'high',
      icon: 'warning',
    },
    {
      id: '2',
      type: 'user_join',
      title: 'New User Registration',
      location: 'Tamil Nadu',
      time: '3 hours ago',
      severity: 'low',
      icon: 'person-add',
    },
    {
      id: '3',
      type: 'data_update',
      title: 'Weather Data Updated',
      location: 'Bay of Bengal',
      time: '4 hours ago',
      severity: 'medium',
      icon: 'cloud-download',
    },
    {
      id: '4',
      type: 'alert',
      title: 'Cyclone Formation',
      location: 'Arabian Sea',
      time: '6 hours ago',
      severity: 'critical',
      icon: 'thunderstorm',
    },
  ];

  const coastalStates = [
    { name: 'Kerala', alerts: 3, users: 234, status: 'active' },
    { name: 'Tamil Nadu', alerts: 2, users: 456, status: 'active' },
    { name: 'Karnataka', alerts: 1, users: 123, status: 'active' },
    { name: 'Goa', alerts: 0, users: 89, status: 'safe' },
    { name: 'Maharashtra', alerts: 2, users: 345, status: 'active' },
    { name: 'Gujarat', alerts: 4, users: 567, status: 'warning' },
  ];

  // Quick Action Handlers
  const handleReportHazard = () => {
    console.log('Report Hazard button pressed');
    navigation.navigate('ReportHazard');
  };

  const handleExportData = () => {
    console.log('Export Data button pressed');
    Alert.alert(
      '📊 Export Data',
      'Choose data export format:',
      [
        { text: 'CSV Format', onPress: () => exportData('csv') },
        { text: 'JSON Format', onPress: () => exportData('json') },
        { text: 'PDF Report', onPress: () => exportData('pdf') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleSettings = () => {
    console.log('Settings button pressed');
    Alert.alert(
      '⚙️ Settings',
      'Settings panel would open here. Configure app preferences, notifications, and account settings.',
      [{ text: 'OK' }]
    );
  };

  const handleHelp = () => {
    console.log('Help button pressed');
    Alert.alert(
      '❓ Help & Support',
      'Need assistance?\n\n• View user guide\n• Contact support team\n• Report bugs\n• FAQ section\n\nEmail: support@samudrasaathi.gov.in\nPhone: 1800-XXX-XXXX',
      [
        { text: 'Contact Support', onPress: () => contactSupport() },
        { text: 'View FAQ', onPress: () => showFAQ() },
        { text: 'Close' }
      ]
    );
  };

  const exportData = (format) => {
    Alert.alert(
      '✅ Export Started',
      `Exporting dashboard data in ${format.toUpperCase()} format. You will be notified when the export is complete.`,
      [{ text: 'OK' }]
    );
  };

  const contactSupport = () => {
    Alert.alert(
      '📧 Contact Support',
      'Opening support contact form...',
      [{ text: 'OK' }]
    );
  };

  const showFAQ = () => {
    Alert.alert(
      '❓ Frequently Asked Questions',
      'Q: How do I report a hazard?\nA: Use the "Report Hazard" button or navigate to the Reports section.\n\nQ: How often is data updated?\nA: Real-time data is updated every 30 seconds.\n\nQ: Can I export historical data?\nA: Yes, use the Export Data feature to download reports.',
      [{ text: 'Got it!' }]
    );
  };

  const StatCard = ({ title, value, icon, color, change }) => (
    <View style={styles.statCard}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
          <Ionicons name={icon} size={24} color={color} />
        </View>
        <View style={styles.changeIndicator}>
          <Ionicons 
            name={change > 0 ? 'trending-up' : 'trending-down'} 
            size={16} 
            color={change > 0 ? '#4CAF50' : '#F44336'} 
          />
          <Text style={[styles.changeText, { color: change > 0 ? '#4CAF50' : '#F44336' }]}>
            {Math.abs(change)}%
          </Text>
        </View>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  const ActivityItem = ({ activity }) => {
    const getSeverityColor = (severity) => {
      switch (severity) {
        case 'critical': return '#F44336';
        case 'high': return '#FF9800';
        case 'medium': return '#2196F3';
        case 'low': return '#4CAF50';
        default: return '#9E9E9E';
      }
    };

    const handleActivityPress = () => {
      Alert.alert(
        `📋 ${activity.title}`,
        `Location: ${activity.location}\nTime: ${activity.time}\nSeverity: ${activity.severity.toUpperCase()}\nType: ${activity.type.replace('_', ' ')}\n\nView full details of this activity.`,
        [
          { text: 'View Full Details', onPress: () => console.log(`Viewing activity ${activity.id}`) },
          { text: 'Close' }
        ]
      );
    };

    return (
      <TouchableOpacity 
        style={styles.activityItem}
        onPress={handleActivityPress}
        activeOpacity={0.7}
      >
        <View style={[styles.activityIcon, { backgroundColor: getSeverityColor(activity.severity) + '20' }]}>
          <Ionicons name={activity.icon} size={20} color={getSeverityColor(activity.severity)} />
        </View>
        <View style={styles.activityContent}>
          <Text style={styles.activityTitle}>{activity.title}</Text>
          <Text style={styles.activityLocation}>{activity.location}</Text>
          <Text style={styles.activityTime}>{activity.time}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const StateCard = ({ state }) => {
    const getStatusColor = (status) => {
      switch (status) {
        case 'warning': return '#F44336';
        case 'active': return '#FF9800';
        case 'safe': return '#4CAF50';
        default: return '#9E9E9E';
      }
    };

    const handleStatePress = () => {
      Alert.alert(
        `📍 ${state.name} Details`,
        `Status: ${state.status.toUpperCase()}\nActive Alerts: ${state.alerts}\nOnline Users: ${state.users}\n\nTap to view detailed coastal information and real-time updates for ${state.name}.`,
        [
          { text: 'View Details', onPress: () => console.log(`Viewing ${state.name} details`) },
          { text: 'Close' }
        ]
      );
    };

    return (
      <TouchableOpacity 
        style={styles.stateCard}
        onPress={handleStatePress}
        activeOpacity={0.7}
      >
        <View style={styles.stateHeader}>
          <Text style={styles.stateName}>{state.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(state.status) }]}>
            <Text style={styles.statusText}>{state.status.toUpperCase()}</Text>
          </View>
        </View>
        <View style={styles.stateStats}>
          <View style={styles.statePair}>
            <Ionicons name="warning-outline" size={16} color="#FF9800" />
            <Text style={styles.stateStatText}>{state.alerts} alerts</Text>
          </View>
          <View style={styles.statePair}>
            <Ionicons name="people-outline" size={16} color="#2196F3" />
            <Text style={styles.stateStatText}>{state.users} users</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const currentStats = dashboardStats[selectedPeriod];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#2196F3', '#1976D2']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>📊 Dashboard</Text>
        <Text style={styles.headerSubtitle}>🌊 Ocean Safety Analytics</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {['today', 'week', 'month'].map((period) => (
            <TouchableOpacity
              key={period}
              style={[styles.periodButton, selectedPeriod === period && styles.activePeriod]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[styles.periodText, selectedPeriod === period && styles.activePeriodText]}>
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Hazard Reports"
            value={currentStats.hazardReports}
            icon="warning-outline"
            color="#F44336"
            change={12}
          />
          <StatCard
            title="Active Alerts"
            value={currentStats.activeAlerts}
            icon="notifications-outline"
            color="#FF9800"
            change={-5}
          />
          <StatCard
            title="Users Online"
            value={currentStats.usersOnline.toLocaleString()}
            icon="people-outline"
            color="#4CAF50"
            change={8}
          />
          <StatCard
            title="Data Points"
            value={currentStats.dataPoints.toLocaleString()}
            icon="analytics-outline"
            color="#2196F3"
            change={15}
          />
        </View>

        {/* Recent Activities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activities</Text>
          <View style={styles.activitiesContainer}>
            {recentActivities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </View>
        </View>

        {/* Coastal States Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Coastal States Status</Text>
          <View style={styles.statesGrid}>
            {coastalStates.map((state, index) => (
              <StateCard key={index} state={state} />
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleReportHazard}
              activeOpacity={0.7}
            >
              <Ionicons name="add-circle-outline" size={24} color="#2196F3" />
              <Text style={styles.actionText}>Report Hazard</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleExportData}
              activeOpacity={0.7}
            >
              <Ionicons name="download-outline" size={24} color="#4CAF50" />
              <Text style={styles.actionText}>Export Data</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleSettings}
              activeOpacity={0.7}
            >
              <Ionicons name="settings-outline" size={24} color="#FF9800" />
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleHelp}
              activeOpacity={0.7}
            >
              <Ionicons name="help-circle-outline" size={24} color="#9C27B0" />
              <Text style={styles.actionText}>Help</Text>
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
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  activePeriod: {
    backgroundColor: '#2196F3',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activePeriodText: {
    color: '#ffffff',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  statCard: {
    width: (width - 60) / 2,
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
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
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
  activitiesContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  activityLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
  statesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  stateCard: {
    width: (width - 60) / 2,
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
  stateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stateName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
  stateStats: {
    flexDirection: 'column',
  },
  statePair: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  stateStatText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: (width - 60) / 2,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default DashboardScreen;
