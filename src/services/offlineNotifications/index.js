/**
 * Offline Notifications - Main Entry Point
 * Import this file to use the offline notification system
 * 
 * Usage:
 * import { offlineAlertDelivery, offlineDatabase, offlineSync } from './services/offlineNotifications';
 */

// Import all services
import offlineDatabase from '../offlineDatabase';
import offlineNotificationService from '../offlineNotificationService';
import offlineSyncService from '../offlineSyncService';
import backgroundTaskService from '../backgroundTaskService';
import offlineAlertDeliveryService from '../offlineAlertDeliveryService';

// Export individual services
export {
  offlineDatabase,
  offlineNotificationService,
  offlineSyncService,
  backgroundTaskService,
  offlineAlertDeliveryService
};

// Export main service as default
export default offlineAlertDeliveryService;

// Export convenience aliases
export const offlineAlertDelivery = offlineAlertDeliveryService;
export const offlineDB = offlineDatabase;
export const offlineSync = offlineSyncService;
export const backgroundTasks = backgroundTaskService;
export const offlineNotifications = offlineNotificationService;
