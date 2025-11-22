import { supabase } from '../config/supabase';

export class DatabaseService {
  // Contact form submissions
  static async submitContactForm(formData) {
    try {
      const { data, error } = await supabase
        .from('contact_submissions')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            subject: formData.subject,
            message: formData.message,
            submitted_at: new Date().toISOString(),
          }
        ])
        .select();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Contact form submission error:', error);
      return { success: false, error: error.message };
    }
  }

  // Hazard reporting
  static async reportHazard(hazardData) {
    try {
      const { data, error } = await supabase
        .from('hazard_reports')
        .insert([
          {
            hazard_type: hazardData.type,
            location: hazardData.location,
            latitude: hazardData.latitude,
            longitude: hazardData.longitude,
            severity: hazardData.severity,
            description: hazardData.description,
            reporter_name: hazardData.reporterName,
            reporter_contact: hazardData.reporterContact,
            reported_at: new Date().toISOString(),
            status: 'pending',
          }
        ])
        .select();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Hazard report submission error:', error);
      return { success: false, error: error.message };
    }
  }

  // Get hazards
  static async getHazards(filters = {}) {
    try {
      let query = supabase
        .from('hazard_reports')
        .select('*')
        .order('reported_at', { ascending: false });

      // Apply filters
      if (filters.severity) {
        query = query.eq('severity', filters.severity);
      }
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      const { data, error } = await query;
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get hazards error:', error);
      return { success: false, error: error.message };
    }
  }

  // Get dashboard statistics
  static async getDashboardStats() {
    try {
      // Get total hazards count
      const { count: totalHazards, error: hazardsError } = await supabase
        .from('hazard_reports')
        .select('*', { count: 'exact', head: true });

      if (hazardsError) throw hazardsError;

      // Get active hazards count
      const { count: activeHazards, error: activeError } = await supabase
        .from('hazard_reports')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      if (activeError) throw activeError;

      // Get resolved hazards count
      const { count: resolvedHazards, error: resolvedError } = await supabase
        .from('hazard_reports')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'resolved');

      if (resolvedError) throw resolvedError;

      return {
        success: true,
        data: {
          totalHazards: totalHazards || 0,
          activeHazards: activeHazards || 0,
          resolvedHazards: resolvedHazards || 0,
        }
      };
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      return { success: false, error: error.message };
    }
  }

  // User profile operations
  static async createUserProfile(userId, profileData) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .insert([
          {
            user_id: userId,
            full_name: profileData.fullName,
            phone: profileData.phone,
            location: profileData.location,
            organization: profileData.organization,
            created_at: new Date().toISOString(),
          }
        ])
        .select();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Create user profile error:', error);
      return { success: false, error: error.message };
    }
  }

  static async getUserProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get user profile error:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateUserProfile(userId, updates) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('user_id', userId)
        .select();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Update user profile error:', error);
      return { success: false, error: error.message };
    }
  }

  // Real-time subscriptions
  static subscribeToHazards(callback) {
    return supabase
      .channel('hazard_reports')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'hazard_reports' }, 
        callback
      )
      .subscribe();
  }

  static unsubscribe(subscription) {
    return supabase.removeChannel(subscription);
  }
}
