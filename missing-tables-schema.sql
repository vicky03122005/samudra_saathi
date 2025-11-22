-- Missing tables schema for Samudra Saathi
-- Run this in your Supabase SQL editor to create the missing tables

-- Create social_media_alerts table
CREATE TABLE IF NOT EXISTS public.social_media_alerts (
    id BIGSERIAL PRIMARY KEY,
    alert_id TEXT UNIQUE NOT NULL,
    platform TEXT NOT NULL,
    content TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    alert_level TEXT NOT NULL CHECK (alert_level IN ('low', 'medium', 'high', 'critical')),
    confidence DOUBLE PRECISION DEFAULT 0.5 CHECK (confidence >= 0 AND confidence <= 1),
    engagement INTEGER DEFAULT 0,
    verified_source BOOLEAN DEFAULT FALSE,
    source_handle TEXT,
    posted_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create hazard_reports table
CREATE TABLE IF NOT EXISTS public.hazard_reports (
    id BIGSERIAL PRIMARY KEY,
    hazard_type TEXT NOT NULL,
    description TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'investigating')),
    reporter_name TEXT,
    reporter_contact TEXT,
    reported_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_social_media_alerts_location ON public.social_media_alerts (latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_social_media_alerts_level ON public.social_media_alerts (alert_level);
CREATE INDEX IF NOT EXISTS idx_social_media_alerts_posted_at ON public.social_media_alerts (posted_at);
CREATE INDEX IF NOT EXISTS idx_hazard_reports_location ON public.hazard_reports (latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_hazard_reports_severity ON public.hazard_reports (severity);
CREATE INDEX IF NOT EXISTS idx_hazard_reports_status ON public.hazard_reports (status);

-- Enable Row Level Security
ALTER TABLE public.social_media_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hazard_reports ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY IF NOT EXISTS "Allow public read access to social_media_alerts" 
ON public.social_media_alerts FOR SELECT 
TO public 
USING (true);

CREATE POLICY IF NOT EXISTS "Allow public read access to hazard_reports" 
ON public.hazard_reports FOR SELECT 
TO public 
USING (true);

-- Create policies for authenticated users to insert
CREATE POLICY IF NOT EXISTS "Allow authenticated users to insert social_media_alerts" 
ON public.social_media_alerts FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Allow authenticated users to insert hazard_reports" 
ON public.hazard_reports FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER IF NOT EXISTS update_social_media_alerts_updated_at 
    BEFORE UPDATE ON public.social_media_alerts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER IF NOT EXISTS update_hazard_reports_updated_at 
    BEFORE UPDATE ON public.hazard_reports 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing
INSERT INTO public.social_media_alerts (alert_id, platform, content, latitude, longitude, alert_level, confidence, engagement, verified_source, source_handle, posted_at)
VALUES 
    ('twitter_sample_001', 'twitter', 'High waves reported near Mumbai coast! #OceanAlert #Mumbai', 19.0760, 72.8777, 'high', 0.8, 156, true, '@MumbaiWeatherLive', NOW() - INTERVAL '1 hour'),
    ('facebook_sample_001', 'facebook', 'Fishermen advised to avoid Chennai waters due to rough sea conditions', 13.0827, 80.2707, 'medium', 0.7, 89, true, 'Chennai Port Trust', NOW() - INTERVAL '2 hours'),
    ('instagram_sample_001', 'instagram', 'Storm warning for Goa beaches! Stay safe 🌊⚠️', 15.2993, 74.1240, 'critical', 0.6, 234, false, '@goa_weather_updates', NOW() - INTERVAL '30 minutes')
ON CONFLICT (alert_id) DO NOTHING;

INSERT INTO public.hazard_reports (hazard_type, description, latitude, longitude, severity, reporter_name, reporter_contact)
VALUES 
    ('High Waves', 'Unusually high waves observed near the coastline, dangerous for small boats', 19.0760, 72.8777, 'high', 'Coast Guard Mumbai', 'mumbai@coastguard.gov.in'),
    ('Rough Sea', 'Sea conditions are rough, fishing activities should be avoided', 13.0827, 80.2707, 'medium', 'Chennai Fisheries Dept', 'chennai@fisheries.gov.in'),
    ('Storm Warning', 'Severe storm approaching, immediate evacuation recommended', 15.2993, 74.1240, 'critical', 'Goa Weather Station', 'goa@weather.gov.in')
ON CONFLICT DO NOTHING;
