# 🏠 Home Screen Integration - SMS Alert Card

## 📋 How to Add SMS Alert Card to Your Home Screen

Quick guide to add the Offline SMS Alert card to your existing home screen.

---

## ✅ Simple Integration

### **Step 1: Import the Component**

Add to your home screen file (e.g., `OptimizedHomeScreen.js` or `HomeScreen.js`):

```javascript
import SMSAlertCard from '../components/SMSAlertCard';
```

### **Step 2: Add the Card**

Place it in your ScrollView where you want it to appear:

```javascript
<ScrollView>
  {/* Your existing cards */}
  
  {/* Add SMS Alert Card */}
  <SMSAlertCard 
    onPress={() => navigation.navigate('OfflineSMSAlert')}
  />
  
  {/* Rest of your cards */}
</ScrollView>
```

---

## 🎨 Complete Example

### **Example Home Screen with SMS Alert Card:**

```javascript
import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

// Import the SMS Alert Card
import SMSAlertCard from '../components/SMSAlertCard';

export default function HomeScreen() {
  const navigation = useNavigation();

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Samudra Saathi</Text>
        <Text style={styles.subtitle}>
          🤝 INCOIS Partnership • Ocean Safety Platform
        </Text>
      </View>

      {/* AI Camera Card */}
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: '#2196F3' }]}
        onPress={() => navigation.navigate('AICamera')}
      >
        <View style={styles.cardIcon}>
          <Text style={styles.icon}>📷</Text>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>AI Camera</Text>
          <Text style={styles.cardSubtitle}>
            Upload & analyze ocean hazards
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* Real-Time Map Card */}
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: '#4CAF50' }]}
        onPress={() => navigation.navigate('Map')}
      >
        <View style={styles.cardIcon}>
          <Text style={styles.icon}>🗺️</Text>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Real-Time Map</Text>
          <Text style={styles.cardSubtitle}>
            View live hazard locations
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* Emergency Call Card */}
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: '#F44336' }]}
        onPress={() => navigation.navigate('Emergency')}
      >
        <View style={styles.cardIcon}>
          <Text style={styles.icon}>☎️</Text>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Emergency Call</Text>
          <Text style={styles.cardSubtitle}>
            Direct line to coastal authorities
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* === NEW: SMS Alert Card === */}
      <SMSAlertCard 
        onPress={() => navigation.navigate('OfflineSMSAlert')}
      />
      {/* === End SMS Alert Card === */}

      {/* Report Hazard Card */}
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: '#FF9800' }]}
        onPress={() => navigation.navigate('Report')}
      >
        <View style={styles.cardIcon}>
          <Text style={styles.icon}>⚠️</Text>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Report Hazard</Text>
          <Text style={styles.cardSubtitle}>
            Community reporting system
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* Social Analytics Card */}
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: '#9C27B0' }]}
        onPress={() => navigation.navigate('Analytics')}
      >
        <View style={styles.cardIcon}>
          <Text style={styles.icon}>📊</Text>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Social Analytics</Text>
          <Text style={styles.cardSubtitle}>
            Real-time social media monitoring
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* CNN Verification Card */}
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: '#00BCD4' }]}
        onPress={() => navigation.navigate('CNN')}
      >
        <View style={styles.cardIcon}>
          <Text style={styles.icon}>✓</Text>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>CNN Verification</Text>
          <Text style={styles.cardSubtitle}>
            AI-powered media verification & accuracy
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 24,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 28,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  arrow: {
    fontSize: 32,
    color: '#fff',
    fontWeight: '300',
  },
});
```

---

## 🎯 Placement Recommendations

### **Option 1: After Emergency Call** (Recommended)

Both are safety features, good to group them:

```
1. AI Camera
2. Real-Time Map
3. Emergency Call
4. ⭐ Offline SMS Alert ⭐ ← Add here
5. Report Hazard
6. Social Analytics
7. CNN Verification
```

### **Option 2: Near Top (High Priority)**

For critical safety feature:

```
1. AI Camera
2. ⭐ Offline SMS Alert ⭐ ← Add here
3. Real-Time Map
4. Emergency Call
5. Report Hazard
...
```

### **Option 3: With Other Alert Features**

Group all alert-related features:

```
1. AI Camera
2. Real-Time Map
3. Emergency Call
4. ⭐ Offline SMS Alert ⭐ ← Add here
5. Geofence Alerts
6. Report Hazard
...
```

---

## 🎨 Card Design

The SMS Alert Card matches your app's design with:

- **Color**: #FF6B6B (Red/Coral)
- **Icon**: 📱 (Phone emoji)
- **Style**: Rounded corners (16px)
- **Layout**: Icon left, text center, arrow right
- **Effect**: Elevation shadow

**Visual Match:**

```
Similar to your existing cards:
📷 AI Camera (Blue)
🗺️ Real-Time Map (Green)
☎️ Emergency Call (Red)
📱 Offline SMS Alert (Coral Red) ← NEW
⚠️ Report Hazard (Orange)
```

---

## 📝 Navigation Setup

Add the screen to your navigator:

### **Stack Navigator:**

```javascript
import OfflineSMSAlertScreen from './src/screens/OfflineSMSAlertScreen';

<Stack.Navigator>
  <Stack.Screen 
    name="Home" 
    component={HomeScreen}
  />
  
  {/* Add SMS Alert Screen */}
  <Stack.Screen 
    name="OfflineSMSAlert" 
    component={OfflineSMSAlertScreen}
    options={{
      title: 'Offline SMS Alert',
      headerStyle: {
        backgroundColor: '#FF6B6B',
      },
      headerTintColor: '#fff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  />
  
  {/* Your other screens */}
</Stack.Navigator>
```

### **Tab Navigator:**

```javascript
<Tab.Navigator>
  <Tab.Screen name="Home" component={HomeScreen} />
  
  {/* Optional: Add as separate tab */}
  <Tab.Screen 
    name="SMS" 
    component={OfflineSMSAlertScreen}
    options={{
      title: 'SMS Alerts',
      tabBarIcon: ({ color }) => (
        <Text style={{ fontSize: 24 }}>📱</Text>
      ),
    }}
  />
</Tab.Navigator>
```

---

## ✅ Quick Integration Checklist

- [ ] Import `SMSAlertCard` component
- [ ] Add card to ScrollView in home screen
- [ ] Add navigation route for `OfflineSMSAlert`
- [ ] Test navigation works
- [ ] Verify card styling matches theme
- [ ] Test on device

---

## 🎨 Customization Options

### **Change Card Color:**

Edit `SMSAlertCard.js`:

```javascript
backgroundColor: '#FF6B6B', // Change to your color
```

### **Change Icon:**

```javascript
<Text style={styles.icon}>📱</Text> // Change emoji
```

### **Change Text:**

```javascript
<Text style={styles.title}>Offline SMS Alert</Text>
<Text style={styles.subtitle}>Your custom subtitle</Text>
```

### **Add Badge/Indicator:**

```javascript
<View style={styles.card}>
  {monitoring && (
    <View style={styles.badge}>
      <Text>●</Text>
    </View>
  )}
  {/* Rest of card */}
</View>
```

---

## 📱 Visual Result

After integration, your home screen will show:

```
╔════════════════════════════════════╗
║  Samudra Saathi                    ║
║  🤝 INCOIS Partnership             ║
╠════════════════════════════════════╣
║                                    ║
║  ┌──────────────────────────────┐ ║
║  │ 📷  AI Camera            ›   │ ║
║  └──────────────────────────────┘ ║
║                                    ║
║  ┌──────────────────────────────┐ ║
║  │ 🗺️  Real-Time Map       ›   │ ║
║  └──────────────────────────────┘ ║
║                                    ║
║  ┌──────────────────────────────┐ ║
║  │ ☎️  Emergency Call       ›   │ ║
║  └──────────────────────────────┘ ║
║                                    ║
║  ┌──────────────────────────────┐ ║ ← NEW
║  │ 📱  Offline SMS Alert    ›   │ ║ ← NEW
║  │     Get SMS when offline...  │ ║ ← NEW
║  └──────────────────────────────┘ ║ ← NEW
║                                    ║
║  ┌──────────────────────────────┐ ║
║  │ ⚠️  Report Hazard        ›   │ ║
║  └──────────────────────────────┘ ║
║                                    ║
╚════════════════════════════════════╝
```

---

## ✅ Done!

The SMS Alert card is now integrated and matches your app's design perfectly! 🎉

**Test it:**
1. Run app
2. See the red SMS Alert card
3. Tap it
4. Configure SMS alerts
5. Test functionality

**Looks professional and matches your existing UI!** 🚀
