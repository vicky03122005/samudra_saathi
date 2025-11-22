/**
 * Offline Sync Service
 * Manages data synchronization between local database and backend API
 * Handles online/offline transitions
 */

import NetInfo from '@react-native-community/netinfo';
import offlineDatabase from './offlineDatabase';
import { supabase } from '../config/supabase';

class OfflineSyncService {
  constructor() {
    this.isOnline = true;
    this.isSyncing = false;
    this.syncInterval = null;
    this.listeners = [];
    this.lastSyncTime = null;
    this.syncStats = {
      lastSync: null,
      totalSynced: 0,
      failedSyncs: 0,
      pendingItems: 0
    };
  }

  /**
   * Initialize sync service
   */
  async initialize() {
    try {
      console.log('🔄 Initializing offline sync service...');

      // Initialize database
      await offlineDatabase.initialize();

      // Check initial network status
      const networkState = await NetInfo.fetch();
      this.isOnline = networkState.isConnected && networkState.isInternetReachable;

      // Set up network monitoring
      this.setupNetworkMonitoring();

      // Start periodic sync (every 5 minutes when online)
      this.startPeriodicSync();

      // Perform initial sync if online
      if (this.isOnline) {
        await this.syncAll();
      }

      console.log('✅ Offline sync service initialized');
      return true;
    } catch (error) {
      console.error('❌ Error initializing sync service:', error);
      return false;
    }
  }

  /**
   * Set up network monitoring
   */
  setupNetworkMonitoring() {
    NetInfo.addEventListener((state) => {
      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected && state.isInternetReachable;

      console.log(`📡 Network status changed: ${this.isOnline ? 'ONLINE' : 'OFFLINE'}`);

      // Notify listeners
      this.notifyListeners('networkStatusChanged', { 
        isOnline: this.isOnline,
        wasOnline 
      });

      // If just came online, trigger sync
      if (!wasOnline && this.isOnline) {
        console.log('🔄 Connection restored, triggering sync...');
        this.syncAll();
      }

      // If went offline, ensure we have recent cached data
      if (wasOnline && !this.isOnline) {
        console.log('📱 Switched to offline mode');
        this.prepareOfflineMode();
      }
    });
  }

  /**
   * Start periodic sync
   */
  startPeriodicSync() {
    // Sync every 5 minutes when online
    this.syncInterval = setInterval(async () => {
      if (this.isOnline && !this.isSyncing) {
        console.log('⏰ Periodic sync triggered');
        await this.syncAll();
      }
    }, 5 * 60 * 1000); // 5 minutes

    console.log('✓ Periodic sync started (every 5 minutes)');
  }

  /**
   * Stop periodic sync
   */
  stopPeriodicSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
      console.log('✓ Periodic sync stopped');
    }
  }

  /**
   * Sync all data
   */
  async syncAll() {
    if (this.isSyncing) {
      console.log('⏳ Sync already in progress');
      return { success: false, message: 'Sync already in progress' };
    }

    if (!this.isOnline) {
      console.log('📱 Offline - skipping sync');
      return { success: false, message: 'Device is offline' };
    }

    try {
      this.isSyncing = true;
      console.log('🔄 Starting full sync...');

      const syncResults = {
        alerts: { pushed: 0, pulled: 0, failed: 0 },
        queue: { synced: 0, failed: 0 },
        total: { success: 0, failed: 0 }
      };

      // 1. Push local unsynced alerts to backend
      const pushResult = await this.pushUnsyncedAlerts();
      syncResults.alerts.pushed = pushResult.synced;
      syncResults.alerts.failed += pushResult.failed;

      // 2. Process sync queue
      const queueResult = await this.processSyncQueue();
      syncResults.queue.synced = queueResult.synced;
      syncResults.queue.failed = queueResult.failed;

      // 3. Pull new alerts from backend
      const pullResult = await this.pullNewAlerts();
      syncResults.alerts.pulled = pullResult.fetched;
      syncResults.alerts.failed += pullResult.failed;

      // 4. Sync device token if needed
      await this.syncDeviceToken();

      // Calculate totals
      syncResults.total.success = syncResults.alerts.pushed + 
                                   syncResults.alerts.pulled + 
                                   syncResults.queue.synced;
      syncResults.total.failed = syncResults.alerts.failed + 
                                  syncResults.queue.failed;

      // Update stats
      this.lastSyncTime = Date.now();
      this.syncStats.lastSync = this.lastSyncTime;
      this.syncStats.totalSynced += syncResults.total.success;
      this.syncStats.failedSyncs += syncResults.total.failed;

      // Update pending items count
      const dbStats = await offlineDatabase.getStats();
      this.syncStats.pendingItems = dbStats.unsyncedAlerts + dbStats.pendingSyncItems;

      console.log('✅ Sync completed:', syncResults);
      
      // Notify listeners
      this.notifyListeners('syncCompleted', syncResults);

      return { success: true, results: syncResults };
    } catch (error) {
      console.error('❌ Sync error:', error);
      this.syncStats.failedSyncs++;
      
      this.notifyListeners('syncFailed', { error: error.message });
      
      return { success: false, error: error.message };
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Push unsynced alerts to backend
   */
  async pushUnsyncedAlerts() {
    try {
      console.log('⬆️ Pushing unsynced alerts to backend...');

      const unsyncedAlerts = await offlineDatabase.getUnsyncedAlerts();
      
      if (unsyncedAlerts.length === 0) {
        console.log('✓ No unsynced alerts to push');
        return { synced: 0, failed: 0 };
      }

      console.log(`📤 Found ${unsyncedAlerts.length} unsynced alerts`);

      let synced = 0;
      let failed = 0;

      for (const alert of unsyncedAlerts) {
        try {
          // Prepare alert data for backend
          const alertData = {
            id: alert.id,
            type: alert.type,
            severity: alert.severity,
            title: alert.title,
            description: alert.description,
            location: alert.latitude && alert.longitude ? {
              name: alert.location_name,
              latitude: alert.latitude,
              longitude: alert.longitude
            } : null,
            confidence: alert.confidence,
            is_verified: alert.is_verified === 1,
            source: alert.source,
            created_at: new Date(alert.created_at).toISOString(),
            expires_at: new Date(alert.expires_at).toISOString(),
            metadata: alert.metadata
          };

          // Send to Supabase
          const { error } = await supabase
            .from('hazard_alerts')
            .upsert(alertData, { onConflict: 'id' });

          if (error) throw error;

          // Mark as synced in local database
          await offlineDatabase.markAlertSynced(alert.id);
          synced++;

          console.log(`✓ Alert synced: ${alert.id}`);
        } catch (error) {
          console.error(`Failed to sync alert ${alert.id}:`, error.message);
          failed++;

          // Increment sync attempts
          await offlineDatabase.db?.transaction((tx) => {
            tx.executeSql(
              `UPDATE hazard_alerts SET sync_attempts = sync_attempts + 1 WHERE id = ?`,
              [alert.id]
            );
          });
        }
      }

      console.log(`✅ Pushed ${synced} alerts, ${failed} failed`);
      return { synced, failed };
    } catch (error) {
      console.error('Error pushing alerts:', error);
      return { synced: 0, failed: 0 };
    }
  }

  /**
   * Pull new alerts from backend
   */
  async pullNewAlerts() {
    try {
      console.log('⬇️ Pulling new alerts from backend...');

      // Get last sync time from local storage
      const lastSync = this.lastSyncTime || Date.now() - (24 * 60 * 60 * 1000); // 24h ago

      // Fetch alerts from Supabase
      const { data: alerts, error } = await supabase
        .from('hazard_alerts')
        .select('*')
        .gte('created_at', new Date(lastSync).toISOString())
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      if (!alerts || alerts.length === 0) {
        console.log('✓ No new alerts to pull');
        return { fetched: 0, failed: 0 };
      }

      console.log(`📥 Fetched ${alerts.length} new alerts`);

      let saved = 0;
      let failed = 0;

      for (const alert of alerts) {
        try {
          // Convert backend format to local format
          const localAlert = {
            id: alert.id,
            type: alert.type,
            severity: alert.severity,
            title: alert.title,
            description: alert.description,
            location: alert.location,
            confidence: alert.confidence,
            is_verified: alert.is_verified,
            source: alert.source || 'backend',
            created_at: new Date(alert.created_at).getTime(),
            expires_at: alert.expires_at ? new Date(alert.expires_at).getTime() : null,
            metadata: alert.metadata
          };

          // Save to local database
          await offlineDatabase.saveHazardAlert(localAlert);
          
          // Mark as already synced
          await offlineDatabase.markAlertSynced(alert.id);
          
          saved++;
        } catch (error) {
          console.error(`Failed to save alert ${alert.id}:`, error.message);
          failed++;
        }
      }

      console.log(`✅ Saved ${saved} new alerts, ${failed} failed`);
      return { fetched: saved, failed };
    } catch (error) {
      console.error('Error pulling alerts:', error);
      return { fetched: 0, failed: 0 };
    }
  }

  /**
   * Process sync queue
   */
  async processSyncQueue() {
    try {
      console.log('⚙️ Processing sync queue...');

      const queueItems = await offlineDatabase.getPendingSyncItems();

      if (queueItems.length === 0) {
        console.log('✓ Sync queue is empty');
        return { synced: 0, failed: 0 };
      }

      console.log(`📋 Found ${queueItems.length} items in sync queue`);

      let synced = 0;
      let failed = 0;

      for (const item of queueItems) {
        try {
          await this.processSyncItem(item);
          await offlineDatabase.removeSyncItem(item.id);
          synced++;
          console.log(`✓ Synced: ${item.entity_type}/${item.action}`);
        } catch (error) {
          console.error(`Failed to sync item ${item.id}:`, error.message);
          await offlineDatabase.incrementSyncAttempts(item.id, error);
          failed++;
        }
      }

      console.log(`✅ Processed ${synced} items, ${failed} failed`);
      return { synced, failed };
    } catch (error) {
      console.error('Error processing sync queue:', error);
      return { synced: 0, failed: 0 };
    }
  }

  /**
   * Process individual sync item
   */
  async processSyncItem(item) {
    const { entity_type, entity_id, action, payload } = item;

    switch (entity_type) {
      case 'device_token':
        await this.syncDeviceTokenToBackend(payload);
        break;

      case 'user_action':
        await this.syncUserAction(payload);
        break;

      case 'hazard_report':
        await this.syncHazardReport(payload);
        break;

      case 'validation':
        await this.syncValidation(payload);
        break;

      default:
        console.warn(`Unknown entity type: ${entity_type}`);
    }
  }

  /**
   * Sync device token to backend
   */
  async syncDeviceTokenToBackend(payload) {
    const { token, platform } = payload;

    // Send to your backend API
    const { error } = await supabase
      .from('device_tokens')
      .upsert({
        token,
        platform,
        updated_at: new Date().toISOString()
      }, { onConflict: 'token' });

    if (error) throw error;
  }

  /**
   * Sync user action to backend
   */
  async syncUserAction(payload) {
    const { error } = await supabase
      .from('user_actions')
      .insert(payload);

    if (error) throw error;
  }

  /**
   * Sync hazard report to backend
   */
  async syncHazardReport(payload) {
    const { error } = await supabase
      .from('hazard_reports')
      .insert(payload);

    if (error) throw error;
  }

  /**
   * Sync validation to backend
   */
  async syncValidation(payload) {
    const { error } = await supabase
      .from('validations')
      .insert(payload);

    if (error) throw error;
  }

  /**
   * Sync device token
   */
  async syncDeviceToken() {
    try {
      // Get device token from database
      const result = await new Promise((resolve, reject) => {
        offlineDatabase.db?.transaction((tx) => {
          tx.executeSql(
            `SELECT value FROM app_settings WHERE key = 'expo_push_token'`,
            [],
            (_, { rows }) => {
              if (rows.length > 0) {
                resolve(rows.item(0).value);
              } else {
                resolve(null);
              }
            },
            (_, error) => reject(error)
          );
        });
      });

      if (result) {
        await offlineDatabase.addToSyncQueue(
          'device_token',
          result,
          'register',
          { token: result, platform: 'mobile' }
        );
      }
    } catch (error) {
      console.error('Error syncing device token:', error);
    }
  }

  /**
   * Prepare offline mode
   */
  async prepareOfflineMode() {
    try {
      console.log('📱 Preparing offline mode...');

      // Ensure we have recent cached data
      const stats = await offlineDatabase.getStats();
      
      console.log('Offline cache status:', {
        activeAlerts: stats.activeAlerts,
        pendingNotifications: stats.pendingNotifications,
        pendingSyncItems: stats.pendingSyncItems
      });

      // Notify listeners
      this.notifyListeners('offlineModeActivated', stats);
    } catch (error) {
      console.error('Error preparing offline mode:', error);
    }
  }

  /**
   * Force sync now
   */
  async forceSyncNow() {
    if (!this.isOnline) {
      return { 
        success: false, 
        message: 'Cannot sync while offline' 
      };
    }

    return await this.syncAll();
  }

  /**
   * Get sync status
   */
  getSyncStatus() {
    return {
      isOnline: this.isOnline,
      isSyncing: this.isSyncing,
      lastSyncTime: this.lastSyncTime,
      stats: this.syncStats
    };
  }

  /**
   * Add sync listener
   */
  addListener(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  /**
   * Notify listeners
   */
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Error in sync listener:', error);
      }
    });
  }

  /**
   * Cleanup
   */
  cleanup() {
    this.stopPeriodicSync();
    this.listeners = [];
    console.log('✓ Sync service cleaned up');
  }
}

export default new OfflineSyncService();
