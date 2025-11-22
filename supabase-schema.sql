l -- Supabase Database Schema for Samudra Saathi App
-- Run this script in your Supabase SQL Editor

-- Enable Row Level Security (RLS) for all tables
-- This ensures data security and proper access control

-- 1. Contact Submissions Table
CREATE TABLE IF NOT EXISTS contact_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Hazard Reports Table
CREATE TABLE IF NOT EXISTS hazard_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    hazard_type VARCHAR(100) NOT NULL,
    location VARCHAR(500) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    severity VARCHAR(50) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT,
    reporter_name VARCHAR(255),
    reporter_contact VARCHAR(255),
    reported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'resolved', 'dismissed')),
    user_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(20),
    location VARCHAR(500),
    organization VARCHAR(255),
    avatar_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Ocean Data Table (for dashboard statistics)
CREATE TABLE IF NOT EXISTS ocean_data (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    data_type VARCHAR(100) NOT NULL,
    value DECIMAL(15, 6),
    unit VARCHAR(50),
    location VARCHAR(500),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    source VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info' CHECK (type IN ('info', 'warning', 'alert', 'success')),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE
);

-- 6. Social Media Alerts Table
CREATE TABLE IF NOT EXISTS social_media_alerts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    alert_id VARCHAR(255) UNIQUE NOT NULL,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('twitter', 'facebook', 'instagram', 'youtube', 'tiktok')),
    content TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    alert_level VARCHAR(50) NOT NULL CHECK (alert_level IN ('low', 'medium', 'high', 'critical')),
    confidence DECIMAL(3, 2) DEFAULT 0.5 CHECK (confidence >= 0 AND confidence <= 1),
    engagement INTEGER DEFAULT 0,
    verified_source BOOLEAN DEFAULT FALSE,
    source_handle VARCHAR(255),
    posted_at TIMESTAMP WITH TIME ZONE NOT NULL,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_contact_submissions_email ON contact_submissions(email);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_submitted_at ON contact_submissions(submitted_at);
CREATE INDEX IF NOT EXISTS idx_hazard_reports_location ON hazard_reports(location);
CREATE INDEX IF NOT EXISTS idx_hazard_reports_severity ON hazard_reports(severity);
CREATE INDEX IF NOT EXISTS idx_hazard_reports_status ON hazard_reports(status);
CREATE INDEX IF NOT EXISTS idx_hazard_reports_reported_at ON hazard_reports(reported_at);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_ocean_data_type ON ocean_data(data_type);
CREATE INDEX IF NOT EXISTS idx_ocean_data_recorded_at ON ocean_data(recorded_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_social_media_alerts_alert_id ON social_media_alerts(alert_id);
CREATE INDEX IF NOT EXISTS idx_social_media_alerts_platform ON social_media_alerts(platform);
CREATE INDEX IF NOT EXISTS idx_social_media_alerts_alert_level ON social_media_alerts(alert_level);
CREATE INDEX IF NOT EXISTS idx_social_media_alerts_location ON social_media_alerts(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_social_media_alerts_posted_at ON social_media_alerts(posted_at);

-- Enable Row Level Security
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE hazard_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ocean_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_media_alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Contact Submissions: Allow insert for everyone, select/update for authenticated users
CREATE POLICY "Allow public contact submissions" ON contact_submissions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated users to view contact submissions" ON contact_submissions
    FOR SELECT USING (auth.role() = 'authenticated');

-- Hazard Reports: Allow insert for everyone, full access for authenticated users
CREATE POLICY "Allow public hazard reporting" ON hazard_reports
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated users full access to hazard reports" ON hazard_reports
    FOR ALL USING (auth.role() = 'authenticated');

-- User Profiles: Users can only access their own profile
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Ocean Data: Read-only for authenticated users
CREATE POLICY "Allow authenticated users to view ocean data" ON ocean_data
    FOR SELECT USING (auth.role() = 'authenticated');

-- Notifications: Users can only access their own notifications
CREATE POLICY "Users can view own notifications" ON notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON notifications
    FOR UPDATE USING (auth.uid() = user_id);

-- Social Media Alerts: Read access for all authenticated users, insert for system
CREATE POLICY "Allow authenticated users to view social media alerts" ON social_media_alerts
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow system to insert social media alerts" ON social_media_alerts
    FOR INSERT WITH CHECK (true);

-- Functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_contact_submissions_updated_at BEFORE UPDATE ON contact_submissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hazard_reports_updated_at BEFORE UPDATE ON hazard_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_social_media_alerts_updated_at BEFORE UPDATE ON social_media_alerts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing (optional)
INSERT INTO ocean_data (data_type, value, unit, location, latitude, longitude, source) VALUES
    ('wave_height', 2.5, 'meters', 'Mumbai Coast', 19.0760, 72.8777, 'INCOIS Buoy'),
    ('water_temperature', 28.5, 'celsius', 'Chennai Coast', 13.0827, 80.2707, 'Satellite Data'),
    ('wind_speed', 15.2, 'kmh', 'Kochi Coast', 9.9312, 76.2673, 'Weather Station'),
    ('tide_level', 1.8, 'meters', 'Visakhapatnam Coast', 17.6868, 83.2185, 'Tide Gauge');

-- Create a view for dashboard statistics
CREATE OR REPLACE VIEW dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM hazard_reports) as total_hazards,
    (SELECT COUNT(*) FROM hazard_reports WHERE status = 'active') as active_hazards,
    (SELECT COUNT(*) FROM hazard_reports WHERE status = 'resolved') as resolved_hazards,
    (SELECT COUNT(*) FROM contact_submissions) as total_contacts,
    (SELECT COUNT(*) FROM user_profiles) as total_users;

-- Grant access to the view
GRANT SELECT ON dashboard_stats TO authenticated;
GRANT SELECT ON dashboard_stats TO anon;
