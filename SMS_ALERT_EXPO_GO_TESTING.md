# 🧪 Offline SMS Alert - Expo Go Testing Guide

## 📱 Testing in Expo Go

Complete step-by-step guide to test the Offline SMS Alert feature using Expo Go app.

---

## ✅ Prerequisites

**What You Need:**
- ✅ Android phone (SMS works best on Android)
- ✅ Expo Go app installed
- ✅ Active cellular plan (for SMS)
- ✅ GPS enabled on phone

**Optional but Recommended:**
- ✅ Second phone to receive SMS (or use your own number)
- ✅ WiFi you can turn on/off easily

---

## 🚀 Quick Start (5 Minutes)

### **Step 1: Install Dependencies**

```bash
cd "c:\Users\Admin\OneDrive\Desktop\trail modify"
npx expo install expo-sms
npx expo start
```

### **Step 2: Open in Expo Go**

```
1. Scan QR code with Expo Go app
2. Wait for app to load
3. Grant all permissions when asked
```

### **Step 3: Navigate to SMS Feature**

```
1. On home screen, scroll to find:
   📱 "Offline SMS Alert" card (red color)
2. Tap the card
3. You're now in SMS Alert configuration screen
```

---

## 📝 Test Scenarios

### **Test 1: Save Phone Number** ✅ Works in Expo Go

```
Steps:
1. In "Phone Number" section
2. Enter your number: +911234567890
   (Include country code)
3. Tap "💾 Save Phone Number"
4. Should see: "✅ Success - Phone number saved"

Expected Result:
✅ Number saved
✅ Can see in "System Status" section

Time: 30 seconds
```

---

### **Test 2: Send Test SMS** ✅ Works in Expo Go (Android)

```
Steps:
1. After saving phone number
2. Tap "🧪 Send Test SMS"
3. Confirm in dialog
4. SMS app opens with pre-filled message
5. Tap Send in SMS app
6. Check your phone messages

Expected Result:
✅ SMS dialog appears
✅ Message is pre-filled
✅ You receive test message

Platform Support:
✅ Android: Fully works
⚠️ iOS: Dialog appears, requires manual send

Time: 1 minute
```

**Expected SMS Content:**

```
🧪 TEST ALERT from Samudra Saathi

This is a test message to verify SMS alerts are working.

If you receive this, your offline SMS alert system is configured correctly!

Time: [current date/time]
```

---

### **Test 3: Add Hazard Zone** ✅ Works in Expo Go

```
Steps:
1. Scroll to "Hazard Zones" section
2. Tap "+ Add" button
3. Fill form:
   Name: "Test Zone Near Me"
   Latitude: [your current latitude]*
   Longitude: [your current longitude]*
   Radius: 1000 (1 km)
   Severity: high
4. Tap "Add Zone"

*Get your coordinates:
- Use Google Maps on phone
- Long-press your location
- Copy lat/long

Expected Result:
✅ Zone added to list
✅ Shows in Hazard Zones section
✅ Can see zone details

Time: 2 minutes
```

---

### **Test 4: Enable Monitoring** ⚠️ Limited in Expo Go

```
Steps:
1. Scroll to "SMS Monitoring" section
2. Toggle switch to ON
3. Grant location permission
   - Select "Allow all the time" or "Always"
4. Check status changes

Expected Result:
✅ Toggle turns ON
✅ Status shows "✅ Monitoring Active"
⚠️ Background monitoring limited in Expo Go

Note:
- Foreground monitoring works
- Background has limitations
- Full functionality needs dev build

Time: 1 minute
```

---

### **Test 5: Check Network Status** ✅ Works in Expo Go

```
Steps:
1. Check "System Status" section
2. Note "Network" status
3. Turn on Airplane Mode on phone
4. Wait 5 seconds
5. Check status again

Expected Result:
✅ Shows "🟢 Online" when connected
✅ Shows "🔴 Offline" in airplane mode
✅ Updates automatically

Time: 30 seconds
```

---

### **Test 6: Simulated Offline Alert** ⚠️ Partial in Expo Go

**Setup:**
```
1. Save phone number ✅
2. Add zone at current location (radius: 1000m) ✅
3. Enable monitoring ✅
4. Keep app in foreground
```

**Test:**
```
Steps:
1. Turn OFF WiFi and Mobile Data (Airplane Mode)
2. Stay in the app (foreground)
3. Wait 1-2 minutes
4. App detects offline + inside zone
5. SMS dialog should appear

Expected Result in Expo Go:
⚠️ SMS dialog appears (Android)
⚠️ Requires manual send
⚠️ May not work when app is closed

Expected Result in Dev Build:
✅ Automatic SMS sent
✅ Works in background
✅ No manual action needed

Time: 3 minutes
```

---

### **Test 7: View SMS History** ✅ Works in Expo Go

```
Steps:
1. After sending test SMS
2. Scroll to "SMS History" section
3. Should see sent messages

Expected Result:
✅ Shows sent SMS
✅ Displays timestamp
✅ Shows zone name
✅ Status: ✅ Sent or ❌ Failed

Time: 30 seconds
```

---

## 📊 Feature Support Matrix

| Feature | Expo Go Android | Expo Go iOS | Dev Build |
|---------|----------------|-------------|-----------|
| Save phone number | ✅ | ✅ | ✅ |
| Add hazard zones | ✅ | ✅ | ✅ |
| Test SMS | ✅ | ⚠️ Manual | ✅ |
| Enable monitoring | ⚠️ Limited | ⚠️ Limited | ✅ |
| Foreground detection | ✅ | ✅ | ✅ |
| Background detection | ❌ | ❌ | ✅ |
| SMS when app closed | ❌ | ❌ | ✅ |
| Offline detection | ✅ | ✅ | ✅ |
| SMS history | ✅ | ✅ | ✅ |

**Legend:**
- ✅ Fully works
- ⚠️ Works with limitations
- ❌ Not supported

---

## 🎯 Recommended Testing Flow

### **Quick Test (Expo Go - 5 min)**

```
Purpose: Verify basic setup and UI

1. ✅ Open SMS Alert screen
2. ✅ Save phone number
3. ✅ Send test SMS
4. ✅ Add 1 hazard zone
5. ✅ Enable monitoring
6. ✅ Check network status changes

Result: Configuration works, SMS can be sent
```

### **Full Test (Dev Build - 15 min)**

```
Purpose: Test complete offline scenario

1. ✅ Configure phone + zones
2. ✅ Enable monitoring
3. ✅ Turn on Airplane Mode
4. ✅ Enter configured zone
5. ✅ Wait for automatic SMS
6. ✅ Check SMS received
7. ✅ Close app
8. ✅ Verify background works

Result: Complete offline SMS functionality
```

---

## 📱 Step-by-Step: First Test

### **Complete Walkthrough for Beginners**

**Preparation (2 minutes):**

```
1. Open terminal:
   cd "c:\Users\Admin\OneDrive\Desktop\trail modify"
   
2. Install SMS package:
   npx expo install expo-sms
   
3. Start app:
   npx expo start
   
4. On phone:
   - Open Expo Go app
   - Scan QR code
   - Wait for app to load
```

**Configuration (3 minutes):**

```
1. On Home screen:
   - Find red card "📱 Offline SMS Alert"
   - Tap it

2. In SMS Alert screen:
   - Tap phone number field
   - Enter: +91 [your 10-digit number]
   - Tap "💾 Save Phone Number"
   - Wait for success message

3. Test it:
   - Tap "🧪 Send Test SMS"
   - Tap "Send" in dialog
   - SMS app opens
   - Tap Send
   - Check your messages
```

**Add Zone (2 minutes):**

```
1. Get your location:
   - Open Google Maps
   - Long-press your location
   - Note the latitude/longitude

2. Add zone:
   - Scroll to "Hazard Zones"
   - Tap "+ Add"
   - Enter:
     * Name: "My Test Zone"
     * Lat: [your latitude]
     * Long: [your longitude]
     * Radius: 1000
     * Severity: high
   - Tap "Add Zone"
```

**Enable (1 minute):**

```
1. Toggle monitoring:
   - Find "SMS Monitoring" section
   - Toggle switch ON
   - Grant location permission
   - Select "Allow all the time"

2. Verify:
   - Status shows "✅ Monitoring Active"
   - Phone number is displayed
   - Zone appears in list
```

**Done!** ✅ Basic setup complete

---

## 🔧 Troubleshooting

### **Problem: Test SMS Not Sending**

**Symptoms:** Tap test SMS, nothing happens

**Solutions:**
1. Check phone number is saved (see System Status)
2. Verify SMS permission granted
3. Try restarting app
4. Check device has SMS capability
5. Android: Should work immediately
6. iOS: Dialog appears, tap send manually

---

### **Problem: Can't Add Zone**

**Symptoms:** Error when adding hazard zone

**Solutions:**
1. Check latitude is between -90 and 90
2. Check longitude is between -180 and 180
3. Ensure radius is at least 100 meters
4. Enter valid zone name
5. Don't use special characters

---

### **Problem: Monitoring Won't Enable**

**Symptoms:** Toggle doesn't stay ON

**Solutions:**
1. Save phone number first
2. Grant location permission
3. Select "Allow all the time"
4. Check GPS is enabled
5. Restart app and try again

---

### **Problem: Network Status Not Changing**

**Symptoms:** Shows always online or offline

**Solutions:**
1. Actually toggle airplane mode
2. Wait 5-10 seconds
3. Check device has working network
4. Restart app
5. Re-check in System Status section

---

### **Problem: No SMS Received in Offline Test**

**Symptoms:** In airplane mode, entered zone, no SMS

**This is EXPECTED in Expo Go:**
- Background monitoring limited
- App must be in foreground
- SMS requires manual confirmation
- Full automation needs dev build

**To get full functionality:**
```bash
# Build development version
eas build --platform android --profile development
```

---

## 💡 Tips for Testing

### **Tip 1: Use Larger Radius**

For testing, use big radius (10-50 km):
```
Radius: 50000 (50 km)
```
Makes it easier to stay inside zone during tests.

### **Tip 2: Test with Your Own Number**

Send SMS to yourself for easy verification.

### **Tip 3: Check SMS History**

After each test, check "SMS History" section to see what happened.

### **Tip 4: Use Airplane Mode**

Easiest way to simulate offline:
1. Turn on Airplane Mode
2. Wait for status to update
3. Keep app open
4. SMS dialog should appear

### **Tip 5: Keep App in Foreground**

In Expo Go, keep app visible:
- Background monitoring limited
- Foreground works better
- Don't minimize app during test

---

## 📸 Expected Screenshots

### **1. Home Screen**

```
[Red card with:]
📱 Offline SMS Alert
Get SMS when offline in hazard zones
›
```

### **2. SMS Alert Screen (Top)**

```
System Status
Monitoring: ✅ Active
Network: 🟢 Online
Phone Number: +911234567890
Active Zones: 2 zones
```

### **3. Test SMS Dialog**

```
[SMS app opens with:]
To: +911234567890
Message: 🧪 TEST ALERT from Samudra Saathi...
[Send button]
```

### **4. Hazard Zone List**

```
Test Zone Near Me
19.0760, 72.8777
Radius: 1.0 km • high
[🗑️]
```

---

## ✅ Success Criteria

After testing, you should have:

- [x] Phone number saved
- [x] Test SMS received
- [x] At least 1 hazard zone configured
- [x] Monitoring enabled
- [x] Network status changes with airplane mode
- [x] SMS history showing test message
- [x] Understanding of Expo Go limitations

---

## 🎯 What Works vs. What Doesn't

### **✅ What WORKS in Expo Go:**

1. Save/load phone number
2. Send test SMS (Android)
3. Add/remove hazard zones
4. Enable monitoring toggle
5. Network status detection
6. SMS history tracking
7. UI and navigation
8. Foreground location tracking

### **⚠️ What's LIMITED in Expo Go:**

1. Background location updates
2. Automatic SMS when app closed
3. iOS SMS (requires manual confirmation)

### **✅ What FULLY WORKS in Dev Build:**

1. Everything above +
2. Background location monitoring
3. Automatic SMS (no confirmation)
4. Works when app is closed
5. Full geofencing capabilities

---

## 🚀 Next Steps

### **After Expo Go Testing:**

1. **Build Development Version:**
   ```bash
   eas build --platform android --profile development
   ```

2. **Install on Device:**
   - Download APK from EAS
   - Install on Android phone
   - Test full offline scenario

3. **Production Build:**
   ```bash
   eas build --platform android --profile production
   ```

### **Real-World Deployment:**

1. Configure actual hazard zones (coastal areas)
2. Test with real users
3. Monitor SMS history
4. Adjust cooldown if needed
5. Add more zones as needed

---

## 📞 Quick Commands

```bash
# Install dependencies
npx expo install expo-sms

# Start development server
npx expo start

# Clear cache if issues
npx expo start --clear

# Build development version
eas build --platform android --profile development
```

---

## ✅ Summary

**Testing in Expo Go:**
- ✅ Perfect for UI and configuration testing
- ✅ Test SMS works on Android
- ⚠️ Background features limited
- ⚠️ Need dev build for full automation

**Recommended Approach:**
1. Test UI/config in Expo Go (5 min)
2. Build development version (30 min)
3. Test full offline scenarios (15 min)
4. Deploy to production

**The feature works! Just needs dev build for full background automation.** 🎉

---

## 🎊 Ready to Test!

Follow the steps above and you'll have:
- ✅ SMS alert system configured
- ✅ Test message sent
- ✅ Hazard zones set up
- ✅ Monitoring enabled
- ✅ Ready for real-world use

**Start with Test 1 and work your way through! Good luck! 📱**
