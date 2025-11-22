import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = 'https://odkdzvbnqlziqsrjlzdk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ka2R6dmJucWx6aXFzcmpsemRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxMjAyNzgsImV4cCI6MjA3MzY5NjI3OH0.fXnnp4GXyhw3yNtm8RtLpV1_Jz92J-iVS7p4rhVK2Rs';

// Try to import AsyncStorage, fallback to memory storage if not available
let storage;
try {
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  storage = AsyncStorage;
} catch (error) {
  console.log('AsyncStorage not available, using memory storage');
  storage = {
    getItem: (key) => Promise.resolve(null),
    setItem: (key, value) => Promise.resolve(),
    removeItem: (key) => Promise.resolve(),
  };
}

// Create Supabase client with proper React Native configuration
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Enable auto refresh of tokens
    autoRefreshToken: true,
    // Persist session in storage
    persistSession: true,
    // Disable URL detection for mobile apps
    detectSessionInUrl: false,
    // Use storage for session persistence
    storage: storage,
    // Additional settings for React Native
    flowType: 'pkce',
  },
});

// Export configuration for reference
export const supabaseConfig = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
};
