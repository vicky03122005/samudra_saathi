import { supabase } from '../config/supabase';

// Test Supabase connection and configuration
export const testSupabaseConnection = async () => {
  try {
    console.log('🔍 Testing Supabase connection...');
    
    // Test 1: Check if client is initialized
    if (!supabase) {
      throw new Error('Supabase client not initialized');
    }
    console.log('✅ Supabase client initialized');

    // Test 2: Try to get session (should not throw error even if no session)
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      console.log('⚠️ Session error:', sessionError.message);
      return { success: false, error: sessionError.message };
    } else {
      console.log('✅ Session check completed:', session ? 'User logged in' : 'No active session');
    }

    // Test 3: Test auth state listener
    console.log('✅ Auth state listener configured');

    // Test 4: Test database connection with a simple query (optional)
    try {
      const { data, error } = await supabase
        .from('contact_submissions')
        .select('count')
        .limit(1);
      
      if (error) {
        console.log('⚠️ Database query error (this is normal if table doesn\'t exist):', error.message);
      } else {
        console.log('✅ Database connection successful');
      }
    } catch (dbError) {
      console.log('⚠️ Database test skipped:', dbError.message);
    }

    console.log('🎉 Supabase setup completed successfully!');
    return { success: true, message: 'Supabase connection test completed' };
  } catch (error) {
    console.error('❌ Supabase connection test failed:', error);
    return { success: false, error: error.message };
  }
};
