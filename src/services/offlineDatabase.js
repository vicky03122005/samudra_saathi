/**
 * Offline Database Service
 * Uses Expo SQLite for local data storage
 * Stores hazard alerts, notifications, and sync queue
 */

import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';

class OfflineDatabaseService {
  constructor() {
    this.db = null;
    this.isInitialized = false;
  }

  /**
   * Initialize database and create tables
   */
  async initialize() {
    try {
      console.log('📦 Initializing offline database...');
      
      // Open database
      this.db = SQLite.openDatabase('samudra_saathi_offline.db');
      
      // Create tables
      await this.createTables();
      
      // Clean up old data
      await this.cleanupOldData();
      
      this.isInitialized = true;
      console.log('✅ Offline database initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Error initializing offline database:', error);
      return false;
    }
  }

  /**
   * Create all required tables
   */
  async createTables() {
    return new Promise((resolve, reject) => {
      this.db.transaction(
        (tx) => {
          // Hazard Alerts Table
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS hazard_alerts (
              id TEXT PRIMARY KEY,
              type TEXT NOT NULL,
              severity TEXT NOT NULL,
              title TEXT NOT NULL,
              description TEXT,
              location_name TEXT,
              latitude REAL,
              longitude REAL,
              confidence REAL,
              is_verified INTEGER DEFAULT 0,
              source TEXT,
              created_at INTEGER NOT NULL,
              expires_at INTEGER,
              synced INTEGER DEFAULT 0,
              sync_attempts INTEGER DEFAULT 0,
              metadata TEXT
            )`,
            [],
            () => console.log('✓ hazard_alerts table created')
          );

          // Notifications Queue Table
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS notification_queue (
              id TEXT PRIMARY KEY,
              alert_id TEXT,
              title TEXT NOT NULL,
              body TEXT NOT NULL,
              data TEXT,
              priority TEXT DEFAULT 'default',
              scheduled_time INTEGER,
              delivered INTEGER DEFAULT 0,
              delivered_at INTEGER,
              failed_attempts INTEGER DEFAULT 0,
              created_at INTEGER NOT NULL,
              FOREIGN KEY (alert_id) REFERENCES hazard_alerts(id)
            )`,
            [],
            () => console.log('✓ notification_queue table created')
          );

          // Sync Queue Table
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS sync_queue (
              id TEXT PRIMARY KEY,
              entity_type TEXT NOT NULL,
              entity_id TEXT NOT NULL,
              action TEXT NOT NULL,
              payload TEXT NOT NULL,
              created_at INTEGER NOT NULL,
              sync_attempts INTEGER DEFAULT 0,
              last_error TEXT
            )`,
            [],
            () => console.log('✓ sync_queue table created')
          );

          // User Actions Table (for offline tracking)
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS user_actions (
              id TEXT PRIMARY KEY,
              action_type TEXT NOT NULL,
              entity_id TEXT,
              data TEXT,
              created_at INTEGER NOT NULL,
              synced INTEGER DEFAULT 0
            )`,
            [],
            () => console.log('✓ user_actions table created')
          );

          // Settings Table
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS app_settings (
              key TEXT PRIMARY KEY,
              value TEXT NOT NULL,
              updated_at INTEGER NOT NULL
            )`,
            [],
            () => console.log('✓ app_settings table created')
          );

          // Create indexes for better query performance
          tx.executeSql(
            `CREATE INDEX IF NOT EXISTS idx_alerts_severity 
             ON hazard_alerts(severity)`,
            []
          );

          tx.executeSql(
            `CREATE INDEX IF NOT EXISTS idx_alerts_created 
             ON hazard_alerts(created_at DESC)`,
            []
          );

          tx.executeSql(
            `CREATE INDEX IF NOT EXISTS idx_notifications_delivered 
             ON notification_queue(delivered, scheduled_time)`,
            []
          );

          tx.executeSql(
            `CREATE INDEX IF NOT EXISTS idx_sync_queue_attempts 
             ON sync_queue(sync_attempts)`,
            []
          );
        },
        (error) => {
          console.error('Transaction error:', error);
          reject(error);
        },
        () => {
          console.log('✅ All tables created successfully');
          resolve();
        }
      );
    });
  }

  /**
   * Save hazard alert to local database
   */
  async saveHazardAlert(alert) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      const alertId = alert.id || `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const now = Date.now();

      this.db.transaction(
        (tx) => {
          tx.executeSql(
            `INSERT OR REPLACE INTO hazard_alerts 
            (id, type, severity, title, description, location_name, latitude, longitude, 
             confidence, is_verified, source, created_at, expires_at, metadata)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              alertId,
              alert.type,
              alert.severity,
              alert.title,
              alert.description || '',
              alert.location?.name || '',
              alert.location?.latitude || null,
              alert.location?.longitude || null,
              alert.confidence || 0,
              alert.is_verified ? 1 : 0,
              alert.source || 'local',
              now,
              alert.expires_at || now + (24 * 60 * 60 * 1000), // 24 hours default
              JSON.stringify(alert.metadata || {})
            ],
            (_, result) => {
              console.log(`✓ Alert saved to offline DB: ${alertId}`);
              resolve({ success: true, id: alertId, insertId: result.insertId });
            },
            (_, error) => {
              console.error('Error saving alert:', error);
              reject(error);
            }
          );
        }
      );
    });
  }

  /**
   * Get all unsynced hazard alerts
   */
  async getUnsyncedAlerts() {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          `SELECT * FROM hazard_alerts 
           WHERE synced = 0 AND sync_attempts < 5
           ORDER BY created_at DESC`,
          [],
          (_, { rows }) => {
            const alerts = [];
            for (let i = 0; i < rows.length; i++) {
              const row = rows.item(i);
              alerts.push({
                ...row,
                is_verified: row.is_verified === 1,
                metadata: JSON.parse(row.metadata || '{}')
              });
            }
            resolve(alerts);
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Get active hazard alerts (not expired)
   */
  async getActiveAlerts(filters = {}) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      const now = Date.now();
      let query = `SELECT * FROM hazard_alerts WHERE expires_at > ?`;
      const params = [now];

      if (filters.severity) {
        query += ` AND severity = ?`;
        params.push(filters.severity);
      }

      if (filters.type) {
        query += ` AND type = ?`;
        params.push(filters.type);
      }

      query += ` ORDER BY created_at DESC LIMIT 100`;

      this.db.transaction((tx) => {
        tx.executeSql(
          query,
          params,
          (_, { rows }) => {
            const alerts = [];
            for (let i = 0; i < rows.length; i++) {
              const row = rows.item(i);
              alerts.push({
                ...row,
                is_verified: row.is_verified === 1,
                metadata: JSON.parse(row.metadata || '{}'),
                location: row.latitude && row.longitude ? {
                  name: row.location_name,
                  latitude: row.latitude,
                  longitude: row.longitude
                } : null
              });
            }
            console.log(`✓ Retrieved ${alerts.length} active alerts from offline DB`);
            resolve(alerts);
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Queue notification for delivery
   */
  async queueNotification(notification) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      const notifId = notification.id || `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const now = Date.now();

      this.db.transaction((tx) => {
        tx.executeSql(
          `INSERT INTO notification_queue 
          (id, alert_id, title, body, data, priority, scheduled_time, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            notifId,
            notification.alert_id || null,
            notification.title,
            notification.body,
            JSON.stringify(notification.data || {}),
            notification.priority || 'default',
            notification.scheduled_time || now,
            now
          ],
          (_, result) => {
            console.log(`✓ Notification queued: ${notifId}`);
            resolve({ success: true, id: notifId });
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Get pending notifications (not delivered yet)
   */
  async getPendingNotifications() {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      const now = Date.now();

      this.db.transaction((tx) => {
        tx.executeSql(
          `SELECT * FROM notification_queue 
           WHERE delivered = 0 
           AND scheduled_time <= ?
           AND failed_attempts < 3
           ORDER BY scheduled_time ASC
           LIMIT 50`,
          [now],
          (_, { rows }) => {
            const notifications = [];
            for (let i = 0; i < rows.length; i++) {
              const row = rows.item(i);
              notifications.push({
                ...row,
                data: JSON.parse(row.data || '{}')
              });
            }
            resolve(notifications);
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Mark notification as delivered
   */
  async markNotificationDelivered(notificationId) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          `UPDATE notification_queue 
           SET delivered = 1, delivered_at = ?
           WHERE id = ?`,
          [Date.now(), notificationId],
          () => {
            console.log(`✓ Notification marked as delivered: ${notificationId}`);
            resolve({ success: true });
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Increment notification failed attempts
   */
  async incrementNotificationFailedAttempts(notificationId) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          `UPDATE notification_queue 
           SET failed_attempts = failed_attempts + 1
           WHERE id = ?`,
          [notificationId],
          () => resolve({ success: true }),
          (_, error) => reject(error)
        );
      });
    });
  }

  /**
   * Add item to sync queue
   */
  async addToSyncQueue(entityType, entityId, action, payload) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      const syncId = `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      this.db.transaction((tx) => {
        tx.executeSql(
          `INSERT INTO sync_queue (id, entity_type, entity_id, action, payload, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [syncId, entityType, entityId, action, JSON.stringify(payload), Date.now()],
          () => {
            console.log(`✓ Added to sync queue: ${entityType}/${action}`);
            resolve({ success: true, id: syncId });
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Get pending sync items
   */
  async getPendingSyncItems() {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          `SELECT * FROM sync_queue 
           WHERE sync_attempts < 5
           ORDER BY created_at ASC
           LIMIT 50`,
          [],
          (_, { rows }) => {
            const items = [];
            for (let i = 0; i < rows.length; i++) {
              const row = rows.item(i);
              items.push({
                ...row,
                payload: JSON.parse(row.payload)
              });
            }
            resolve(items);
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Remove item from sync queue
   */
  async removeSyncItem(syncId) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          `DELETE FROM sync_queue WHERE id = ?`,
          [syncId],
          () => {
            console.log(`✓ Removed from sync queue: ${syncId}`);
            resolve({ success: true });
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Increment sync attempts and log error
   */
  async incrementSyncAttempts(syncId, error) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          `UPDATE sync_queue 
           SET sync_attempts = sync_attempts + 1, last_error = ?
           WHERE id = ?`,
          [error?.message || error?.toString() || 'Unknown error', syncId],
          () => resolve({ success: true }),
          (_, err) => reject(err)
        );
      });
    });
  }

  /**
   * Mark alert as synced
   */
  async markAlertSynced(alertId) {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          `UPDATE hazard_alerts SET synced = 1 WHERE id = ?`,
          [alertId],
          () => {
            console.log(`✓ Alert marked as synced: ${alertId}`);
            resolve({ success: true });
          },
          (_, error) => {
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Clean up old data (older than 7 days)
   */
  async cleanupOldData() {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);

      this.db.transaction((tx) => {
        // Delete old expired alerts
        tx.executeSql(
          `DELETE FROM hazard_alerts WHERE expires_at < ?`,
          [sevenDaysAgo],
          (_, result) => {
            console.log(`✓ Cleaned up ${result.rowsAffected} old alerts`);
          }
        );

        // Delete old delivered notifications
        tx.executeSql(
          `DELETE FROM notification_queue 
           WHERE delivered = 1 AND delivered_at < ?`,
          [sevenDaysAgo],
          (_, result) => {
            console.log(`✓ Cleaned up ${result.rowsAffected} old notifications`);
          }
        );

        // Delete synced user actions
        tx.executeSql(
          `DELETE FROM user_actions 
           WHERE synced = 1 AND created_at < ?`,
          [sevenDaysAgo],
          (_, result) => {
            console.log(`✓ Cleaned up ${result.rowsAffected} old user actions`);
          }
        );

        // Delete failed sync items (too many attempts)
        tx.executeSql(
          `DELETE FROM sync_queue WHERE sync_attempts >= 5`,
          [],
          (_, result) => {
            console.log(`✓ Cleaned up ${result.rowsAffected} failed sync items`);
          }
        );
      }, 
      (error) => {
        console.error('Cleanup error:', error);
        reject(error);
      },
      () => {
        console.log('✅ Database cleanup completed');
        resolve();
      });
    });
  }

  /**
   * Get database statistics
   */
  async getStats() {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      const stats = {
        activeAlerts: 0,
        pendingNotifications: 0,
        pendingSyncItems: 0,
        unsyncedAlerts: 0
      };

      this.db.transaction((tx) => {
        tx.executeSql(
          `SELECT COUNT(*) as count FROM hazard_alerts WHERE expires_at > ?`,
          [Date.now()],
          (_, { rows }) => {
            stats.activeAlerts = rows.item(0).count;
          }
        );

        tx.executeSql(
          `SELECT COUNT(*) as count FROM notification_queue WHERE delivered = 0`,
          [],
          (_, { rows }) => {
            stats.pendingNotifications = rows.item(0).count;
          }
        );

        tx.executeSql(
          `SELECT COUNT(*) as count FROM sync_queue WHERE sync_attempts < 5`,
          [],
          (_, { rows }) => {
            stats.pendingSyncItems = rows.item(0).count;
          }
        );

        tx.executeSql(
          `SELECT COUNT(*) as count FROM hazard_alerts WHERE synced = 0`,
          [],
          (_, { rows }) => {
            stats.unsyncedAlerts = rows.item(0).count;
          }
        );
      },
      (error) => {
        reject(error);
      },
      () => {
        resolve(stats);
      });
    });
  }

  /**
   * Clear all data (for testing)
   */
  async clearAllData() {
    if (!this.isInitialized) await this.initialize();

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(`DELETE FROM hazard_alerts`);
        tx.executeSql(`DELETE FROM notification_queue`);
        tx.executeSql(`DELETE FROM sync_queue`);
        tx.executeSql(`DELETE FROM user_actions`);
      },
      (error) => {
        console.error('Error clearing data:', error);
        reject(error);
      },
      () => {
        console.log('✅ All data cleared');
        resolve();
      });
    });
  }
}

export default new OfflineDatabaseService();
