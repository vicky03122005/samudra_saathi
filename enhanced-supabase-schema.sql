-- Enhanced Supabase Schema for Production Samudra Saathi App
-- This schema includes fake detection, real-time monitoring, and advanced analytics

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Enhanced social media alerts table with fake detection
CREATE TABLE IF NOT EXISTS social_media_alerts_enhanced (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    alert_id TEXT UNIQUE NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('twitter', 'facebook', 'instagram', 'youtube', 'tiktok', 'news', 'official')),
    content TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    alert_level TEXT NOT NULL CHECK (alert_level IN ('low', 'medium', 'high', 'critical')),
    confidence DECIMAL(3, 2) DEFAULT 0.5 CHECK (confidence >= 0 AND confidence <= 1),
    fake_score DECIMAL(3, 2) DEFAULT 0.5 CHECK (fake_score >= 0 AND fake_score <= 1),
    credibility_score DECIMAL(3, 2) DEFAULT 0.5 CHECK (credibility_score >= 0 AND credibility_score <= 1),
    is_suspicious BOOLEAN DEFAULT FALSE,
    is_highly_credible BOOLEAN DEFAULT FALSE,
    engagement INTEGER DEFAULT 0,
    verified_source BOOLEAN DEFAULT FALSE,
    source_handle TEXT,
    posted_at TIMESTAMPTZ NOT NULL,
    processed_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Real-time ocean data table
CREATE TABLE IF NOT EXISTS ocean_data_real (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    station_id TEXT NOT NULL,
    station_name TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    temperature DECIMAL(5, 2),
    wind_speed DECIMAL(5, 2),
    wind_direction INTEGER CHECK (wind_direction >= 0 AND wind_direction <= 360),
    wave_height DECIMAL(5, 2),
    wave_period DECIMAL(5, 2),
    tide_level DECIMAL(5, 2),
    tide_flow TEXT CHECK (tide_flow IN ('Flood', 'Ebb', 'Slack')),
    safety_score INTEGER CHECK (safety_score >= 0 AND safety_score <= 100),
    alert_level TEXT CHECK (alert_level IN ('low', 'medium', 'high', 'critical')),
    conditions TEXT,
    visibility DECIMAL(5, 2),
    humidity INTEGER CHECK (humidity >= 0 AND humidity <= 100),
    pressure DECIMAL(7, 2),
    uv_index DECIMAL(3, 1),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User push tokens for real notifications
CREATE TABLE IF NOT EXISTS user_push_tokens (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    push_token TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    device_info JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Notification log for analytics and rate limiting
CREATE TABLE IF NOT EXISTS notification_log (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    alert_id TEXT,
    notification_id TEXT,
    type TEXT NOT NULL CHECK (type IN ('ocean_alert', 'weather_warning', 'safety_reminder', 'daily_tip', 'test')),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    alert_level TEXT CHECK (alert_level IN ('low', 'medium', 'high', 'critical')),
    push_token TEXT,
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    delivered_at TIMESTAMPTZ,
    opened_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fake news detection log
CREATE TABLE IF NOT EXISTS fake_detection_log (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    alert_id TEXT NOT NULL,
    content TEXT NOT NULL,
    fake_score DECIMAL(3, 2) NOT NULL,
    credibility_score DECIMAL(3, 2) NOT NULL,
    detection_method TEXT NOT NULL,
    keywords_detected TEXT[],
    source_reliability TEXT CHECK (source_reliability IN ('high', 'medium', 'low', 'unknown')),
    verification_status TEXT CHECK (verification_status IN ('verified', 'unverified', 'disputed', 'false')),
    flagged_by_users INTEGER DEFAULT 0,
    reviewed_by_admin BOOLEAN DEFAULT FALSE,
    admin_verdict TEXT CHECK (admin_verdict IN ('real', 'fake', 'misleading', 'satire', 'pending')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User preferences for notifications and filtering
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    notification_settings JSONB DEFAULT '{
        "enablePushNotifications": true,
        "alertLevels": ["critical", "high"],
        "enableFakeDetection": true,
        "minCredibilityScore": 0.5,
        "maxFakeScore": 0.7,
        "locationRadius": 50,
        "quietHours": {"start": "22:00", "end": "07:00"},
        "categories": ["tsunami", "cyclone", "storm", "tide"]
    }'::jsonb,
    location_preferences JSONB DEFAULT '{
        "homeLocation": null,
        "watchedLocations": [],
        "autoLocation": true
    }'::jsonb,
    privacy_settings JSONB DEFAULT '{
        "shareLocation": false,
        "anonymousReporting": true,
        "dataCollection": true
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Alert verification by community
CREATE TABLE IF NOT EXISTS alert_verifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    alert_id TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    verification_type TEXT NOT NULL CHECK (verification_type IN ('confirm', 'dispute', 'flag_fake', 'add_info')),
    confidence_score DECIMAL(3, 2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    additional_info TEXT,
    location_confirmed BOOLEAN,
    evidence_provided BOOLEAN DEFAULT FALSE,
    evidence_urls TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(alert_id, user_id)
);

-- Real-time monitoring stations status
CREATE TABLE IF NOT EXISTS monitoring_stations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    station_id TEXT UNIQUE NOT NULL,
    station_name TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    station_type TEXT NOT NULL CHECK (station_type IN ('weather', 'tide', 'wave', 'seismic', 'tsunami')),
    operator TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_data_received TIMESTAMPTZ,
    data_frequency_minutes INTEGER DEFAULT 15,
    equipment_status JSONB DEFAULT '{
        "sensors": "operational",
        "communication": "operational",
        "power": "operational",
        "lastMaintenance": null
    }'::jsonb,
    alert_thresholds JSONB DEFAULT '{
        "windSpeed": {"medium": 10, "high": 15, "critical": 25},
        "waveHeight": {"medium": 1.5, "high": 2.5, "critical": 4.0},
        "visibility": {"medium": 5, "high": 1, "critical": 0.5}
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- API usage tracking for rate limiting and analytics
CREATE TABLE IF NOT EXISTS api_usage_log (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    api_name TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    ip_address INET,
    request_count INTEGER DEFAULT 1,
    response_status INTEGER,
    response_time_ms INTEGER,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enhanced hazard reports with verification
CREATE TABLE IF NOT EXISTS hazard_reports_enhanced (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    hazard_type TEXT NOT NULL,
    location TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT NOT NULL,
    reporter_name TEXT NOT NULL,
    reporter_contact TEXT,
    reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'disputed', 'false')),
    verification_count INTEGER DEFAULT 0,
    confidence_score DECIMAL(3, 2) DEFAULT 0.5,
    evidence_photos TEXT[],
    weather_conditions JSONB,
    reported_at TIMESTAMPTZ DEFAULT NOW(),
    verified_at TIMESTAMPTZ,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'expired', 'false_alarm')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_social_alerts_location ON social_media_alerts_enhanced USING GIST (ST_Point(longitude, latitude));
CREATE INDEX IF NOT EXISTS idx_social_alerts_timestamp ON social_media_alerts_enhanced (posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_social_alerts_fake_score ON social_media_alerts_enhanced (fake_score DESC);
CREATE INDEX IF NOT EXISTS idx_social_alerts_credibility ON social_media_alerts_enhanced (credibility_score DESC);
CREATE INDEX IF NOT EXISTS idx_social_alerts_level ON social_media_alerts_enhanced (alert_level);

CREATE INDEX IF NOT EXISTS idx_ocean_data_station_time ON ocean_data_real (station_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_ocean_data_location ON ocean_data_real USING GIST (ST_Point(longitude, latitude));
CREATE INDEX IF NOT EXISTS idx_ocean_data_alert_level ON ocean_data_real (alert_level);

CREATE INDEX IF NOT EXISTS idx_notification_log_user_time ON notification_log (user_id, sent_at DESC);
CREATE INDEX IF NOT EXISTS idx_notification_log_alert ON notification_log (alert_id);

CREATE INDEX IF NOT EXISTS idx_fake_detection_score ON fake_detection_log (fake_score DESC);
CREATE INDEX IF NOT EXISTS idx_fake_detection_alert ON fake_detection_log (alert_id);

CREATE INDEX IF NOT EXISTS idx_hazard_reports_location ON hazard_reports_enhanced USING GIST (ST_Point(longitude, latitude));
CREATE INDEX IF NOT EXISTS idx_hazard_reports_status ON hazard_reports_enhanced (status, reported_at DESC);

-- Row Level Security (RLS) Policies

-- Social media alerts - public read, authenticated insert/update
ALTER TABLE social_media_alerts_enhanced ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view social media alerts" ON social_media_alerts_enhanced FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert alerts" ON social_media_alerts_enhanced FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update their own alerts" ON social_media_alerts_enhanced FOR UPDATE USING (auth.uid()::text = source_handle OR auth.role() = 'service_role');

-- Ocean data - public read, service role insert
ALTER TABLE ocean_data_real ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view ocean data" ON ocean_data_real FOR SELECT USING (true);
CREATE POLICY "Service role can insert ocean data" ON ocean_data_real FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- User push tokens - users can only access their own
ALTER TABLE user_push_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own push tokens" ON user_push_tokens FOR ALL USING (auth.uid() = user_id);

-- Notification log - users can only see their own notifications
ALTER TABLE notification_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own notifications" ON notification_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role can insert notifications" ON notification_log FOR INSERT WITH CHECK (auth.role() = 'service_role' OR auth.uid() = user_id);

-- User preferences - users can only access their own
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own preferences" ON user_preferences FOR ALL USING (auth.uid() = user_id);

-- Alert verifications - authenticated users can verify
ALTER TABLE alert_verifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view verifications" ON alert_verifications FOR SELECT USING (true);
CREATE POLICY "Authenticated users can verify alerts" ON alert_verifications FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update their own verifications" ON alert_verifications FOR UPDATE USING (auth.uid() = user_id);

-- Monitoring stations - public read, admin write
ALTER TABLE monitoring_stations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view monitoring stations" ON monitoring_stations FOR SELECT USING (true);
CREATE POLICY "Service role can manage stations" ON monitoring_stations FOR ALL WITH CHECK (auth.role() = 'service_role');

-- Enhanced hazard reports - public read, authenticated write
ALTER TABLE hazard_reports_enhanced ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view hazard reports" ON hazard_reports_enhanced FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create reports" ON hazard_reports_enhanced FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update their own reports" ON hazard_reports_enhanced FOR UPDATE USING (auth.uid() = reporter_id OR auth.role() = 'service_role');

-- Functions for real-time triggers and data processing

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at columns
CREATE TRIGGER update_social_alerts_updated_at BEFORE UPDATE ON social_media_alerts_enhanced FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_tokens_updated_at BEFORE UPDATE ON user_push_tokens FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_monitoring_stations_updated_at BEFORE UPDATE ON monitoring_stations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hazard_reports_updated_at BEFORE UPDATE ON hazard_reports_enhanced FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate fake score based on content analysis
CREATE OR REPLACE FUNCTION calculate_fake_score(content TEXT, source_handle TEXT, verified_source BOOLEAN)
RETURNS DECIMAL(3,2) AS $$
DECLARE
    fake_score DECIMAL(3,2) := 0.1;
    sensational_words TEXT[] := ARRAY['shocking', 'unbelievable', 'miracle', 'secret', 'exposed', 'revealed'];
    reliable_sources TEXT[] := ARRAY['incois.gov.in', 'imd.gov.in', 'reuters.com', 'bbc.com'];
    word TEXT;
    source TEXT;
BEGIN
    -- Check for sensational language
    FOREACH word IN ARRAY sensational_words
    LOOP
        IF LOWER(content) LIKE '%' || word || '%' THEN
            fake_score := fake_score + 0.15;
        END IF;
    END LOOP;
    
    -- Check source reliability
    IF NOT verified_source THEN
        fake_score := fake_score + 0.2;
    END IF;
    
    -- Check if source is in reliable sources list
    FOREACH source IN ARRAY reliable_sources
    LOOP
        IF LOWER(source_handle) LIKE '%' || source || '%' THEN
            fake_score := fake_score - 0.3;
            EXIT;
        END IF;
    END LOOP;
    
    -- Ensure score is between 0 and 1
    fake_score := GREATEST(0, LEAST(1, fake_score));
    
    RETURN fake_score;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-calculate credibility score
CREATE OR REPLACE FUNCTION calculate_credibility_score(content TEXT, source_handle TEXT, verified_source BOOLEAN, engagement INTEGER)
RETURNS DECIMAL(3,2) AS $$
DECLARE
    credibility_score DECIMAL(3,2) := 0.3;
    official_sources TEXT[] := ARRAY['incois', 'imd', 'ndma', 'reuters', 'bbc', 'cnn'];
    source TEXT;
BEGIN
    -- Boost for verified sources
    IF verified_source THEN
        credibility_score := credibility_score + 0.3;
    END IF;
    
    -- Check for official sources
    FOREACH source IN ARRAY official_sources
    LOOP
        IF LOWER(source_handle) LIKE '%' || source || '%' THEN
            credibility_score := credibility_score + 0.4;
            EXIT;
        END IF;
    END LOOP;
    
    -- Boost for reasonable engagement
    IF engagement > 100 AND engagement < 10000 THEN
        credibility_score := credibility_score + 0.1;
    END IF;
    
    -- Content quality indicators
    IF LENGTH(content) > 100 AND LENGTH(content) < 500 THEN
        credibility_score := credibility_score + 0.1;
    END IF;
    
    -- Ensure score is between 0 and 1
    credibility_score := GREATEST(0, LEAST(1, credibility_score));
    
    RETURN credibility_score;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-calculate fake and credibility scores
CREATE OR REPLACE FUNCTION auto_calculate_scores()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculate fake score if not provided
    IF NEW.fake_score IS NULL OR NEW.fake_score = 0.5 THEN
        NEW.fake_score := calculate_fake_score(NEW.content, NEW.source_handle, NEW.verified_source);
    END IF;
    
    -- Calculate credibility score if not provided
    IF NEW.credibility_score IS NULL OR NEW.credibility_score = 0.5 THEN
        NEW.credibility_score := calculate_credibility_score(NEW.content, NEW.source_handle, NEW.verified_source, NEW.engagement);
    END IF;
    
    -- Set flags based on scores
    NEW.is_suspicious := NEW.fake_score > 0.7;
    NEW.is_highly_credible := NEW.credibility_score > 0.8;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_calculate_alert_scores 
    BEFORE INSERT OR UPDATE ON social_media_alerts_enhanced 
    FOR EACH ROW EXECUTE FUNCTION auto_calculate_scores();

-- Views for common queries

-- View for high-credibility alerts only
CREATE OR REPLACE VIEW verified_alerts AS
SELECT * FROM social_media_alerts_enhanced 
WHERE credibility_score > 0.7 AND fake_score < 0.3
ORDER BY posted_at DESC;

-- View for suspicious content that needs review
CREATE OR REPLACE VIEW suspicious_alerts AS
SELECT * FROM social_media_alerts_enhanced 
WHERE fake_score > 0.7 OR is_suspicious = true
ORDER BY fake_score DESC, posted_at DESC;

-- View for current ocean conditions summary
CREATE OR REPLACE VIEW current_ocean_conditions AS
SELECT DISTINCT ON (station_id) 
    station_id, station_name, latitude, longitude, 
    temperature, wind_speed, wave_height, safety_score, 
    alert_level, timestamp
FROM ocean_data_real 
ORDER BY station_id, timestamp DESC;

-- View for notification analytics
CREATE OR REPLACE VIEW notification_analytics AS
SELECT 
    DATE(sent_at) as date,
    type,
    alert_level,
    COUNT(*) as total_sent,
    COUNT(delivered_at) as delivered,
    COUNT(opened_at) as opened,
    ROUND(COUNT(delivered_at)::decimal / COUNT(*) * 100, 2) as delivery_rate,
    ROUND(COUNT(opened_at)::decimal / COUNT(*) * 100, 2) as open_rate
FROM notification_log 
GROUP BY DATE(sent_at), type, alert_level
ORDER BY date DESC;

-- Insert default monitoring stations
INSERT INTO monitoring_stations (station_id, station_name, latitude, longitude, station_type, operator) VALUES
('mumbai_001', 'Mumbai Coastal Station', 19.0760, 72.8777, 'weather', 'INCOIS'),
('chennai_001', 'Chennai Port Station', 13.0827, 80.2707, 'tide', 'INCOIS'),
('kolkata_001', 'Kolkata Marine Station', 22.5726, 88.3639, 'wave', 'INCOIS'),
('kochi_001', 'Kochi Naval Station', 9.9312, 76.2673, 'weather', 'Indian Navy'),
('visakhapatnam_001', 'Visakhapatnam Port', 17.6868, 83.2185, 'seismic', 'INCOIS'),
('goa_001', 'Goa Coastal Observatory', 15.2993, 74.1240, 'weather', 'INCOIS'),
('paradip_001', 'Paradip Port Station', 20.2648, 86.6947, 'tide', 'INCOIS'),
('kandla_001', 'Kandla Port Authority', 23.0225, 70.2208, 'weather', 'Gujarat Maritime Board')
ON CONFLICT (station_id) DO NOTHING;
