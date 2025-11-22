import { supabase } from '../config/supabase';
import simpleNotifications from './simpleNotifications';

class ReportStatusService {
  constructor() {
    this.statusSubscriptions = new Map();
    this.userReports = new Map();
  }

  // Submit a new hazard report
  async submitReport(reportData) {
    try {
      const report = {
        id: `report_${Date.now()}`,
        ...reportData,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
        status_history: [
          {
            status: 'submitted',
            timestamp: new Date().toISOString(),
            message: 'Report submitted successfully'
          }
        ]
      };

      // Save to database
      const { data, error } = await supabase
        .from('hazard_reports')
        .insert([{
          title: report.title,
          description: report.description,
          hazard_type: report.hazard_type,
          severity: report.severity,
          location_name: report.location,
          latitude: report.latitude,
          longitude: report.longitude,
          status: report.status,
          submitted_by: report.submitted_by,
          metadata: {
            contact_info: report.contact_info,
            images: report.images || [],
            status_history: report.status_history
          }
        }]);

      if (error) throw error;

      // Store locally for tracking
      this.userReports.set(report.id, report);

      // Send confirmation notification
      await simpleNotifications.showAlert(
        '✅ Report Submitted',
        `Your ${report.hazard_type.replace('_', ' ')} report has been submitted successfully. You'll receive updates on its verification status.`
      );

      // Start status tracking
      this.trackReportStatus(report.id);

      return report;
    } catch (error) {
      console.error('Error submitting report:', error);
      throw error;
    }
  }

  // Track report status changes
  async trackReportStatus(reportId) {
    try {
      // Subscribe to real-time updates
      const subscription = supabase
        .channel(`report_${reportId}`)
        .on('postgres_changes', 
          { 
            event: 'UPDATE', 
            schema: 'public', 
            table: 'hazard_reports',
            filter: `id=eq.${reportId}`
          },
          (payload) => {
            this.handleStatusUpdate(reportId, payload.new);
          }
        )
        .subscribe();

      this.statusSubscriptions.set(reportId, subscription);

      // Simulate status updates for demo
      this.simulateStatusUpdates(reportId);
    } catch (error) {
      console.error('Error tracking report status:', error);
    }
  }

  // Simulate realistic status updates
  async simulateStatusUpdates(reportId) {
    const report = this.userReports.get(reportId);
    if (!report) return;

    // Simulate status progression
    const statusFlow = [
      {
        status: 'received',
        delay: 30000, // 30 seconds
        message: 'Report received and assigned to verification team'
      },
      {
        status: 'under_review',
        delay: 120000, // 2 minutes
        message: 'Report is being reviewed by marine safety experts'
      },
      {
        status: 'field_verification',
        delay: 300000, // 5 minutes
        message: 'Field team dispatched for on-site verification'
      },
      {
        status: 'verified',
        delay: 480000, // 8 minutes
        message: 'Report verified and published to hazard map'
      }
    ];

    for (const statusUpdate of statusFlow) {
      setTimeout(async () => {
        await this.updateReportStatus(reportId, statusUpdate.status, statusUpdate.message);
      }, statusUpdate.delay);
    }
  }

  // Update report status
  async updateReportStatus(reportId, newStatus, message) {
    try {
      const report = this.userReports.get(reportId);
      if (!report) return;

      const statusUpdate = {
        status: newStatus,
        timestamp: new Date().toISOString(),
        message: message
      };

      // Update local report
      report.status = newStatus;
      report.status_history.push(statusUpdate);
      report.updated_at = new Date().toISOString();

      this.userReports.set(reportId, report);

      // Update database
      await supabase
        .from('hazard_reports')
        .update({
          status: newStatus,
          metadata: {
            ...report.metadata,
            status_history: report.status_history
          }
        })
        .eq('id', reportId);

      // Send status notification
      await this.sendStatusNotification(report, statusUpdate);

      console.log(`📊 Report ${reportId} status updated to: ${newStatus}`);
    } catch (error) {
      console.error('Error updating report status:', error);
    }
  }

  // Send status update notifications
  async sendStatusNotification(report, statusUpdate) {
    const statusEmojis = {
      submitted: '📝',
      received: '✅',
      under_review: '🔍',
      field_verification: '🚁',
      verified: '✅',
      rejected: '❌',
      resolved: '🎉'
    };

    const statusTitles = {
      submitted: 'Report Submitted',
      received: 'Report Received',
      under_review: 'Under Review',
      field_verification: 'Field Verification',
      verified: 'Report Verified',
      rejected: 'Report Rejected',
      resolved: 'Hazard Resolved'
    };

    const emoji = statusEmojis[statusUpdate.status] || '📋';
    const title = `${emoji} ${statusTitles[statusUpdate.status]}`;
    
    await simpleNotifications.showAlert(
      title,
      `${report.title}\n\n${statusUpdate.message}`
    );
  }

  // Handle real-time status updates
  handleStatusUpdate(reportId, updatedData) {
    const report = this.userReports.get(reportId);
    if (!report) return;

    // Update local data
    const updatedReport = {
      ...report,
      ...updatedData,
      updated_at: new Date().toISOString()
    };

    this.userReports.set(reportId, updatedReport);

    // Notify UI components about the update
    this.notifyStatusChange(reportId, updatedReport);
  }

  // Get user's reports with status
  getUserReports(userId) {
    return Array.from(this.userReports.values())
      .filter(report => report.submitted_by === userId)
      .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at));
  }

  // Get report by ID
  getReport(reportId) {
    return this.userReports.get(reportId);
  }

  // Get reports by status
  getReportsByStatus(status) {
    return Array.from(this.userReports.values())
      .filter(report => report.status === status);
  }

  // Subscribe to status changes
  onStatusChange(callback) {
    this.statusChangeCallback = callback;
  }

  // Notify about status changes
  notifyStatusChange(reportId, report) {
    if (this.statusChangeCallback) {
      this.statusChangeCallback(reportId, report);
    }
  }

  // Get status statistics
  getStatusStatistics() {
    const reports = Array.from(this.userReports.values());
    const stats = {
      total: reports.length,
      submitted: 0,
      received: 0,
      under_review: 0,
      field_verification: 0,
      verified: 0,
      rejected: 0,
      resolved: 0
    };

    reports.forEach(report => {
      if (stats.hasOwnProperty(report.status)) {
        stats[report.status]++;
      }
    });

    return stats;
  }

  // Cleanup subscriptions
  cleanup() {
    this.statusSubscriptions.forEach(subscription => {
      subscription.unsubscribe();
    });
    this.statusSubscriptions.clear();
    this.userReports.clear();
  }

  // Mock data for demonstration
  async loadMockReports() {
    const mockReports = [
      {
        id: 'report_1',
        title: 'Oil Spill at Mumbai Harbor',
        description: 'Large oil spill observed near shipping lane',
        hazard_type: 'oil_spill',
        severity: 'critical',
        location: 'Mumbai Harbor',
        latitude: 19.0760,
        longitude: 72.8777,
        status: 'verified',
        submitted_by: 'user_123',
        submitted_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        status_history: [
          {
            status: 'submitted',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            message: 'Report submitted successfully'
          },
          {
            status: 'received',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 30000).toISOString(),
            message: 'Report received and assigned to verification team'
          },
          {
            status: 'verified',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            message: 'Report verified and published to hazard map'
          }
        ]
      },
      {
        id: 'report_2',
        title: 'High Waves at Marina Beach',
        description: 'Dangerous wave conditions observed',
        hazard_type: 'high_waves',
        severity: 'high',
        location: 'Marina Beach, Chennai',
        latitude: 13.0827,
        longitude: 80.2707,
        status: 'under_review',
        submitted_by: 'user_123',
        submitted_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        status_history: [
          {
            status: 'submitted',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
            message: 'Report submitted successfully'
          },
          {
            status: 'received',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000 + 30000).toISOString(),
            message: 'Report received and assigned to verification team'
          },
          {
            status: 'under_review',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            message: 'Report is being reviewed by marine safety experts'
          }
        ]
      }
    ];

    mockReports.forEach(report => {
      this.userReports.set(report.id, report);
    });

    console.log('📊 Mock reports loaded for demonstration');
  }
}

export default new ReportStatusService();
