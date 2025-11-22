import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = 'https://odkdzvbnqlziqsrjlzdk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ka2R6dmJucWx6aXFzcmpsemRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxMjAyNzgsImV4cCI6MjA3MzY5NjI3OH0.fXnnp4GXyhw3yNtm8RtLpV1_Jz92J-iVS7p4rhVK2Rs';

// Create Supabase client with minimal configuration for testing
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Disable session persistence for initial testing
    persistSession: false,
    // Disable URL detection for mobile apps
    detectSessionInUrl: false,
    // Use memory storage instead of AsyncStorage
    storage: {
      getItem: (key) => {
        return Promise.resolve(null);
      },
      setItem: (key, value) => {
        return Promise.resolve();
      },
      removeItem: (key) => {
        return Promise.resolve();
      },
    },
  },
});

// Export configuration for reference
export const supabaseConfig = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
};
