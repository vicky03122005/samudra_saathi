# 📱 Offline SMS Alert System - Complete Guide

## 📋 Overview

The **Offline SMS Alert** system automatically sends SMS messages when users enter predefined ocean hazard zones **while offline**. Perfect for coastal safety when internet is unavailable.

---

## ✨ Key Features

✅ **Automatic SMS Alerts** - Sends SMS when entering hazard zones offline  
✅ **Background Monitoring** - Works even when app is closed  
✅ **Location-Based** - Detects when you enter danger zones  
✅ **Offline Detection** - Only sends SMS when internet is unavailable  
✅ **Configurable Zones** - Add/remove hazard zones easily  
✅ **SMS History** - Track all sent alerts  
✅ **Test Mode** - Send test SMS to verify setup  
✅ **Cooldown Period** - Prevents spam (30 min between alerts for same zone)  

---

## 🎯 How It Works

```
1. User configures phone number
        ↓
2. User adds hazard zones (lat/long/radius)
        ↓
3. User enables SMS monitoring
        ↓
4. App monitors location in background
        ↓
5. User enters hazard zone + Offline
        ↓
6. 🚨 Automatic SMS sent to configured number
```

### **Example SMS:**

```
🚨 OCEAN HAZARD ALERT 🚨

You are 2.5 km inside:
Mumbai High Wave Zone

Severity: HIGH
Status: OFFLINE (No internet)

⚠️ Stay alert and follow safety protocols.

- Samudra Saathi (Ocean Safety)
```

---

## 🚀 Setup Instructions

### **Step 1: Install Dependencies**

```bash
# Install required packages
npx expo install expo-sms @react-native-async-storage/async-storage
```

**Already installed:**
- `expo-location` ✅
- `@react-native-community/netinfo` ✅
- `expo-task-manager` ✅

### **Step 2: Update app.json**

Add SMS permissions:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow Samudra Saathi to monitor your location and send SMS alerts when you enter ocean hazard zones.",
          "isAndroidBackgroundLocationEnabled": true,
          "isAndroidForegroundServiceEnabled": true
        }
      ]
    ],
    "android": {
      "permissions": [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION",
        "SEND_SMS",
        "READ_SMS"
      ]
    },
    "ios": {
      "infoPlist": {
        "NSLocationAlwaysAndWhenInUseUsageDescription": "Samudra Saathi needs your location to send SMS alerts when you enter ocean hazard zones while offline."
      }
    }
  }
}
```

### **Step 3: Add to Navigation**

Update your main App.js or navigation file:

```javascript
import OfflineSMSAlertScreen from './src/screens/OfflineSMSAlertScreen';
import SMSAlertCard from './src/components/SMSAlertCard';

// In your navigator:
<Stack.Screen 
  name="OfflineSMSAlert" 
  component={OfflineSMSAlertScreen}
  options={{
    title: 'Offline SMS Alert',
    headerStyle: { backgroundColor: '#FF6B6B' },
    headerTintColor: '#fff',
  }}
/>

// In your Home screen:
<SMSAlertCard onPress={() => navigation.navigate('OfflineSMSAlert')} />
```

### **Step 4: Run the App**

```bash
npx expo start
```

---

## 📱 User Guide

### **First Time Setup**

1. **Open the app** → Go to Home
2. **Tap "Offline SMS Alert" card** (red card with 📱 icon)
3. **Enter your phone number**
   - Format: +911234567890
   - Include country code
4. **Tap "💾 Save Phone Number"**
5. **Tap "🧪 Send Test SMS"** to verify
6. **Check your phone** - you should receive a test message

### **Configure Hazard Zones**

1. **In SMS Alert screen** → Scroll to "Hazard Zones"
2. **Tap "+ Add" button**
3. **Enter zone details:**
   - **Name**: e.g., "Mumbai High Wave Zone"
   - **Latitude**: e.g., 19.0760
   - **Longitude**: e.g., 72.8777
   - **Radius**: e.g., 5000 (meters = 5 km)
   - **Severity**: Select low/medium/high/critical
4. **Tap "Add Zone"**

**Default Zones (Pre-configured):**
- Mumbai High Wave Zone (5 km radius)
- Cyclone Alert Zone (10 km radius)

### **Enable Monitoring**

1. **Toggle "SMS Monitoring" switch** to ON
2. **Grant location permissions** when prompted
   - Allow "All the time" for background monitoring
3. **Status should show:** ✅ Monitoring Active

### **How Alerts Work**

**When Online:**
- No SMS sent (uses normal notifications)
- Status shows: 🟢 Online

**When Offline + In Hazard Zone:**
- Automatic SMS sent to your number
- Status shows: 🔴 Offline
- Check SMS history in app

**Cooldown:**
- 30 minutes between alerts for same zone
- Prevents spam if you stay in zone

---

## 🧪 Testing Guide

### **Test 1: Basic Setup**

```
1. Open app → Offline SMS Alert
2. Enter phone number: Your actual number
3. Tap "Save Phone Number"
4. Tap "Send Test SMS"
5. Check your phone

Expected: ✅ Test SMS received
```

### **Test 2: Add Hazard Zone**

```
1. Tap "+ Add" in Hazard Zones
2. Enter:
   - Name: "Test Zone"
   - Lat: Your current latitude
   - Long: Your current longitude
   - Radius: 1000 (1 km)
   - Severity: high
3. Tap "Add Zone"

Expected: ✅ Zone appears in list
```

### **Test 3: Enable Monitoring**

```
1. Toggle "SMS Monitoring" ON
2. Grant location permissions
3. Check status

Expected: ✅ Monitoring Active
```

### **Test 4: Simulate Offline Alert** (Real Device Required)

**Option A: Using Airplane Mode**

```
1. Configure phone number + zone at current location
2. Enable monitoring
3. Turn on Airplane Mode (offline)
4. Wait 1-2 minutes
5. Check if SMS received

Expected: ✅ SMS with hazard alert
```

**Option B: Using Development Build**

```
1. Build development version (not Expo Go)
2. Configure phone + zones
3. Enable monitoring
4. Turn off WiFi/Data
5. Enter configured zone
6. Wait for SMS

Expected: ✅ SMS received when offline in zone
```

---

## ⚠️ Important Notes

### **Expo Go Limitations**

**SMS sending in Expo Go:**
- ✅ **Android**: Works! SMS can be sent
- ❌ **iOS**: SMS dialog appears but requires manual send

**Background location in Expo Go:**
- ⚠️ **Limited**: Background tasks have restrictions
- ✅ **Development Build**: Full background support

### **For Full Functionality**

Use a **development build** or **standalone app**:

```bash
# Create development build
eas build --platform android --profile development

# Or standalone
eas build --platform android --profile production
```

### **Permissions Required**

**Android:**
- ✅ Location (Always/All the time)
- ✅ SMS sending

**iOS:**
- ✅ Location (Always)
- ⚠️ SMS (requires user confirmation)

---

## 🎨 UI Components

### **Home Screen Card**

```javascript
// Red card with rounded corners
<SMSAlertCard onPress={() => navigation.navigate('OfflineSMSAlert')} />
```

**Design:**
- 📱 Icon in circle (white background)
- Title: "Offline SMS Alert"
- Subtitle: "Get SMS when offline in hazard zones"
- Right arrow indicator
- Red (#FF6B6B) background
- Matches app theme

### **Configuration Screen**

**Sections:**
1. **System Status** - Shows monitoring state, network, phone number
2. **Phone Number** - Input field + save button
3. **SMS Monitoring** - Toggle switch to enable/disable
4. **Hazard Zones** - List of configured zones + add button
5. **SMS History** - Last 5 sent alerts
6. **Info Card** - How it works

---

## 📊 File Structure

```
trail modify/
├── src/
│   ├── services/
│   │   └── offlineSMSService.js           ✅ NEW - SMS logic
│   │
│   ├── screens/
│   │   └── OfflineSMSAlertScreen.js       ✅ NEW - Config UI
│   │
│   └── components/
│       └── SMSAlertCard.js                ✅ NEW - Home card
│
├── OFFLINE_SMS_ALERT_GUIDE.md             ✅ NEW - This file
└── SMS_ALERT_EXPO_GO_TESTING.md           ✅ Coming next
```

---

## 💻 Code Examples

### **Navigate to SMS Screen**

```javascript
import { useNavigation } from '@react-navigation/native';

const navigation = useNavigation();

<TouchableOpacity onPress={() => navigation.navigate('OfflineSMSAlert')}>
  <Text>Configure SMS Alerts</Text>
</TouchableOpacity>
```

### **Check SMS Service Status**

```javascript
import offlineSMSService from './services/offlineSMSService';

const status = await offlineSMSService.getStatus();

console.log('Monitoring:', status.isMonitoring);
console.log('Phone:', status.phoneNumber);
console.log('Online:', status.isOnline);
console.log('Zones:', status.hazardZones);
```

### **Manually Trigger SMS**

```javascript
const success = await offlineSMSService.testSMS();

if (success) {
  Alert.alert('SMS Sent!');
}
```

---

## 🐛 Troubleshooting

### **SMS Not Sending**

**Problem:** No SMS received

**Solutions:**
1. Check phone number is saved correctly
2. Verify SMS monitoring is enabled
3. Confirm location permissions granted
4. Test with "Send Test SMS" button
5. Check SMS History for errors
6. Try on real Android device (not Expo Go)

### **Location Not Tracking**

**Problem:** Not detecting zone entry

**Solutions:**
1. Enable "Allow all the time" location permission
2. Check hazard zones are configured
3. Verify monitoring toggle is ON
4. Test with larger radius (e.g., 10 km)
5. Check GPS signal is good

### **Not Working Offline**

**Problem:** SMS not sent when offline

**Solutions:**
1. Actually turn off internet (Airplane mode)
2. Wait 1-2 minutes for location update
3. Check you're inside zone radius
4. Review SMS History for attempts
5. Build development version for full testing

### **Background Not Working**

**Problem:** Stops when app closed

**Solutions:**
1. Use development build (not Expo Go)
2. Enable background location permission
3. Disable battery optimization for app
4. Check foreground service notification appears

---

## 🔒 Privacy & Security

### **What's Stored**

- ✅ Phone number (locally on device)
- ✅ Hazard zones (locally on device)
- ✅ SMS history (locally on device)
- ❌ No data sent to servers

### **Location Tracking**

- Only used for hazard zone detection
- Not shared or uploaded
- Can be disabled anytime
- Transparent to user

### **SMS Costs**

- SMS sent using device's cellular plan
- Standard SMS rates apply
- User's carrier may charge per SMS
- Cooldown prevents excessive messages

---

## ✅ Checklist

Before deploying:

- [ ] Install all dependencies
- [ ] Update app.json with permissions
- [ ] Add SMS screen to navigation
- [ ] Add SMS card to home screen
- [ ] Test phone number save
- [ ] Test SMS sending
- [ ] Test zone configuration
- [ ] Test monitoring enable/disable
- [ ] Test on real Android device
- [ ] Test offline scenario
- [ ] Build development/standalone version
- [ ] Verify background location works

---

## 📈 Advanced Features

### **Custom Cooldown Period**

Edit in `offlineSMSService.js`:

```javascript
this.alertCooldown = 30 * 60 * 1000; // Change 30 to desired minutes
```

### **Custom SMS Message**

Edit in `offlineSMSService.js`, `sendSMSAlert()` method:

```javascript
const message = `Your custom message here`;
```

### **Add Multiple Phone Numbers**

Modify `sendSMSAlert()`:

```javascript
const numbers = [this.phoneNumber, '+911234567890', '+919876543210'];
await SMS.sendSMSAsync(numbers, message);
```

### **Integration with Other Features**

```javascript
// Trigger SMS from CNN detection
if (hazardDetected && !isOnline) {
  await offlineSMSService.checkLocationAndSendSMS(currentLocation);
}
```

---

## 🎯 Use Cases

### **Fishermen Safety**

- Configure fishing area zones
- Get SMS when entering high-risk areas offline
- No internet needed at sea

### **Coastal Workers**

- Monitor hazard zones near work area
- Automatic alerts when danger zones form
- Works in remote coastal areas

### **Beach Tourists**

- Get warnings about dangerous beach conditions
- SMS works when roaming/no data
- Safety even without app running

### **Emergency Responders**

- Monitor multiple hazard zones
- Quick SMS alerts for rapid response
- Works in disaster scenarios (network down)

---

## 📚 Additional Resources

**Expo SMS Documentation:**
https://docs.expo.dev/versions/latest/sdk/sms/

**Expo Location Documentation:**
https://docs.expo.dev/versions/latest/sdk/location/

**Expo TaskManager Documentation:**
https://docs.expo.dev/versions/latest/sdk/task-manager/

---

## ✅ Summary

**Created:**
- ✅ offlineSMSService.js (600+ lines)
- ✅ OfflineSMSAlertScreen.js (800+ lines)
- ✅ SMSAlertCard.js (component)
- ✅ Complete documentation

**Features:**
- ✅ Automatic SMS alerts when offline in hazard zones
- ✅ Background location monitoring
- ✅ Configurable phone number
- ✅ Configurable hazard zones
- ✅ SMS history tracking
- ✅ Test mode
- ✅ Cooldown system

**Setup:**
1. Install expo-sms
2. Update app.json
3. Add to navigation
4. Configure phone number
5. Add hazard zones
6. Enable monitoring
7. Test!

**The Offline SMS Alert system is ready to use! 📱**

---

## 🎉 Next Steps

1. **Install dependencies**
2. **Test in Expo Go** (Android for SMS)
3. **Build development version** for full testing
4. **Configure your zones**
5. **Test offline scenarios**
6. **Deploy to production**

**Read SMS_ALERT_EXPO_GO_TESTING.md for detailed Expo Go testing steps!**
