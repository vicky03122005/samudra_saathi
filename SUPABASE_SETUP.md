# Supabase Integration Setup Guide

This guide will help you set up Supabase backend integration for the Samudra Saathi mobile app.

## 🚀 Quick Start

### 1. Database Setup

1. **Login to your Supabase Dashboard**
   - Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
   - Navigate to your project: `odkdzvbnqlziqsrjlzdk`

2. **Run the Database Schema**
   - Go to the SQL Editor in your Supabase dashboard
   - Copy and paste the contents of `supabase-schema.sql`
   - Click "Run" to create all tables and policies

### 2. API Keys Configuration
 
The app is already configured with your Supabase API keys:
- **Project URL**: `https://odkdzvbnqlziqsrjlzdk.supabase.co`
- **Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (configured)
- **Service Role Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (for admin operations)

### 3. Test the Integration

1. **Start the Expo development server**:
   ```bash
   npm start
   ```

2. **Test Contact Form**:
   - Navigate to Contact screen
   - Fill out and submit the contact form
   - Check your Supabase dashboard → Table Editor → `contact_submissions`

3. **Test Authentication**:
   - Navigate to Login screen
   - Create a new account
   - Check your Supabase dashboard → Authentication → Users

## 📊 Database Tables Created

### Core Tables

1. **`contact_submissions`** - Stores contact form submissions
   - `id`, `name`, `email`, `phone`, `subject`, `message`
   - `submitted_at`, `status`, `created_at`, `updated_at`

2. **`hazard_reports`** - Stores ocean hazard reports
   - `id`, `hazard_type`, `location`, `latitude`, `longitude`
   - `severity`, `description`, `reporter_name`, `reporter_contact`
   - `reported_at`, `status`, `user_id`

3. **`user_profiles`** - Extended user profile information
   - `id`, `user_id`, `full_name`, `phone`, `location`
   - `organization`, `avatar_url`, `is_verified`

4. **`ocean_data`** - Ocean monitoring data for dashboard
   - `id`, `data_type`, `value`, `unit`, `location`
   - `latitude`, `longitude`, `recorded_at`, `source`

5. **`notifications`** - User notifications
   - `id`, `user_id`, `title`, `message`, `type`
   - `is_read`, `created_at`, `expires_at`

### Views

- **`dashboard_stats`** - Aggregated statistics for dashboard

## 🔐 Security Features

### Row Level Security (RLS)
- All tables have RLS enabled
- Users can only access their own data
- Public access allowed for contact submissions and hazard reports
- Authenticated users have appropriate permissions

### Authentication Policies
- **Contact Submissions**: Public insert, authenticated read
- **Hazard Reports**: Public insert, authenticated full access
- **User Profiles**: Users can only access their own profiles
- **Ocean Data**: Read-only for authenticated users
- **Notifications**: Users can only access their own notifications

## 🛠 Available Services

### AuthService (`src/services/authService.js`)
- `signUp(email, password, userData)` - User registration
- `signIn(email, password)` - User login
- `signOut()` - User logout
- `getCurrentUser()` - Get current user
- `resetPassword(email)` - Password reset
- `updateProfile(updates)` - Update user profile
- `onAuthStateChange(callback)` - Listen to auth changes

### DatabaseService (`src/services/databaseService.js`)
- `submitContactForm(formData)` - Submit contact form
- `reportHazard(hazardData)` - Report ocean hazard
- `getHazards(filters)` - Get hazard reports
- `getDashboardStats()` - Get dashboard statistics
- `createUserProfile(userId, profileData)` - Create user profile
- `getUserProfile(userId)` - Get user profile
- `updateUserProfile(userId, updates)` - Update user profile
- `subscribeToHazards(callback)` - Real-time hazard updates

## 🎯 Features Implemented

### ✅ Completed
- [x] Supabase client configuration
- [x] Authentication service with full auth flow
- [x] Database service with CRUD operations
- [x] Contact form integration with Supabase
- [x] User registration and login
- [x] Row Level Security policies
- [x] Real-time subscriptions setup
- [x] Error handling and validation

### 🔄 Ready for Implementation
- [ ] Hazard reporting integration
- [ ] Dashboard statistics from Supabase
- [ ] Real-time notifications
- [ ] User profile management
- [ ] Social login integration
- [ ] Push notifications
- [ ] Offline data synchronization

## 🧪 Testing

### Manual Testing Steps

1. **Contact Form**:
   ```
   1. Open Contact screen
   2. Fill required fields (Name, Email, Subject, Message)
   3. Submit form
   4. Verify success message
   5. Check Supabase dashboard for new record
   ```

2. **User Registration**:
   ```
   1. Open Login screen
   2. Switch to Register tab
   3. Fill registration form
   4. Submit registration
   5. Check email for verification link
   6. Verify user in Supabase Auth dashboard
   ```

3. **User Login**:
   ```
   1. Open Login screen
   2. Enter registered email/password
   3. Submit login
   4. Verify successful authentication
   ```

### Database Verification

Check your Supabase dashboard:
- **Table Editor** → Verify data in tables
- **Authentication** → Check registered users
- **API** → Test API endpoints
- **Logs** → Monitor real-time activity

## 🚨 Troubleshooting

### Common Issues

1. **"Failed to send message"**
   - Check internet connection
   - Verify Supabase project is active
   - Check API keys are correct

2. **Authentication errors**
   - Ensure email confirmation is enabled in Supabase Auth settings
   - Check RLS policies are properly configured
   - Verify user has confirmed their email

3. **Database connection issues**
   - Check Supabase project status
   - Verify API keys match your project
   - Ensure tables are created properly

### Debug Mode

Enable debug logging by adding to your app:
```javascript
// In App.js or main component
console.log('Supabase URL:', supabaseConfig.url);
console.log('Auth state:', user);
```

## 📱 Expo Go Compatibility

The integration is fully compatible with Expo Go:
- No native modules required
- All dependencies are Expo-compatible
- Real-time features work in development
- Authentication flows work seamlessly

## 🔄 Next Steps

1. **Test the current integration**:
   - Run the app in Expo Go
   - Test contact form submission
   - Test user registration/login

2. **Extend functionality**:
   - Implement hazard reporting
   - Add dashboard statistics
   - Set up real-time notifications

3. **Production deployment**:
   - Configure production Supabase settings
   - Set up proper email templates
   - Configure custom domains

## 📞 Support

If you encounter any issues:
1. Check the Supabase dashboard logs
2. Review the console output in Expo
3. Verify all environment variables are set correctly
4. Test API endpoints directly in Supabase dashboard

---

**🌊 Your Samudra Saathi app is now powered by Supabase!**

The backend is ready to handle user authentication, contact submissions, hazard reporting, and real-time data synchronization. Test the integration and extend it based on your specific requirements.
