import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize SQLite database
const dbPath = path.join(__dirname, "tracker_data.db");
const db = new Database(dbPath);

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS tracker_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    altitude REAL NOT NULL,
    heart_rate INTEGER NOT NULL,
    battery INTEGER NOT NULL,
    timestamp TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_device_id ON tracker_data(device_id);
  CREATE INDEX IF NOT EXISTS idx_timestamp ON tracker_data(timestamp DESC);
  CREATE INDEX IF NOT EXISTS idx_created_at ON tracker_data(created_at DESC);

  CREATE TABLE IF NOT EXISTS devices (
    device_id TEXT PRIMARY KEY,
    device_name TEXT,
    last_seen TEXT,
    is_active INTEGER DEFAULT 1
  );
`);

// Prepared statements for better performance
const insertTrackerData = db.prepare(`
  INSERT INTO tracker_data (device_id, latitude, longitude, altitude, heart_rate, battery, timestamp)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const updateDevice = db.prepare(`
  INSERT INTO devices (device_id, last_seen, is_active)
  VALUES (?, ?, 1)
  ON CONFLICT(device_id) DO UPDATE SET
    last_seen = excluded.last_seen,
    is_active = 1
`);

const getAllDataStmt = db.prepare(`
  SELECT * FROM tracker_data
  ORDER BY created_at DESC
  LIMIT ?
`);

const getDataByDeviceStmt = db.prepare(`
  SELECT * FROM tracker_data
  WHERE device_id = ?
  ORDER BY created_at DESC
  LIMIT ?
`);

const getLatestByDeviceStmt = db.prepare(`
  SELECT * FROM tracker_data
  WHERE device_id = ?
  ORDER BY created_at DESC
  LIMIT 1
`);

const getAllDevicesStmt = db.prepare(`
  SELECT * FROM devices
  WHERE is_active = 1
  ORDER BY last_seen DESC
`);

const getActiveDevicesWithLatestDataStmt = db.prepare(`
  SELECT 
    d.device_id,
    d.device_name,
    d.last_seen,
    t.latitude,
    t.longitude,
    t.altitude,
    t.heart_rate,
    t.battery,
    t.timestamp
  FROM devices d
  LEFT JOIN tracker_data t ON d.device_id = t.device_id
  WHERE d.is_active = 1
    AND t.id = (
      SELECT id FROM tracker_data
      WHERE device_id = d.device_id
      ORDER BY created_at DESC
      LIMIT 1
    )
    ORDER BY d.last_seen DESC
`);

// Export database functions
export { db };

/**
 * Insert tracker data from TTN webhook
 */
export function insertData(
    deviceId,
    latitude,
    longitude,
    altitude,
    heartRate,
    battery,
    timestamp
) {
    const transaction = db.transaction(() => {
        insertTrackerData.run(
            deviceId,
            latitude,
            longitude,
            altitude,
            heartRate,
            battery,
            timestamp
        );
        updateDevice.run(deviceId, timestamp);
    });
    transaction();
}

/**
 * Get all tracker data with optional limit
 */
export function getAllData(limit = 100) {
    return getAllDataStmt.all(limit);
}

/**
 * Get tracker data for a specific device
 */
export function getDataByDevice(deviceId, limit = 50) {
    return getDataByDeviceStmt.all(deviceId, limit);
}

/**
 * Get latest data point for a specific device
 */
export function getLatestByDevice(deviceId) {
    return getLatestByDeviceStmt.get(deviceId);
}

/**
 * Get all active devices
 */
export function getAllDevices() {
    return getAllDevicesStmt.all();
}

/**
 * Get all active devices with their latest data
 */
export function getActiveDevicesWithLatestData() {
    return getActiveDevicesWithLatestDataStmt.all();
}

/**
 * Update device name
 */
export function updateDeviceName(deviceId, deviceName) {
    const stmt = db.prepare(`
      UPDATE devices 
      SET device_name = ? 
      WHERE device_id = ?
    `);
    stmt.run(deviceName, deviceId);
}
