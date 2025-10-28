import express from "express";
import cors from "cors";
import {
    insertData,
    getAllData,
    getDataByDevice,
    getAllDevices,
    getActiveDevicesWithLatestData,
    updateDeviceName,
} from "./db.js";

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

/**
 * TTN Webhook Endpoint
 * Receives uplink messages from The Things Network
 *
 * Expected TTN payload format:
 * {
 *   end_device_ids: { device_id: string },
 *   received_at: string (ISO timestamp),
 *   uplink_message: {
 *     decoded_payload: {
 *       latitude: number,
 *       longitude: number,
 *       altitude: number,
 *       heartRate: number,
 *       battery: number
 *     }
 *   }
 * }
 */
app.post("/api/webhook/ttn", (req, res) => {
    try {
        console.log("Received TTN webhook:", JSON.stringify(req.body, null, 2));

        const { end_device_ids, received_at, uplink_message } = req.body;

        if (
            !end_device_ids ||
            !uplink_message ||
            !uplink_message.decoded_payload
        ) {
            return res.status(400).json({
                error: "Invalid payload structure",
                message: "Expected TTN uplink message format",
            });
        }

        const deviceId = end_device_ids.device_id;
        const timestamp = received_at || new Date().toISOString();
        const payload = uplink_message.decoded_payload;

        // Validate required fields
        const { latitude, longitude, altitude, heartRate, battery } = payload;

        if (
            latitude === undefined ||
            longitude === undefined ||
            altitude === undefined ||
            heartRate === undefined ||
            battery === undefined
        ) {
            return res.status(400).json({
                error: "Missing required fields in decoded_payload",
                required: [
                    "latitude",
                    "longitude",
                    "altitude",
                    "heartRate",
                    "battery",
                ],
            });
        }

        // Insert data into database
        insertData(
            deviceId,
            latitude,
            longitude,
            altitude,
            heartRate,
            battery,
            timestamp
        );

        console.log(`✓ Data saved for device ${deviceId}`);

        res.status(200).json({
            success: true,
            message: "Data received and stored",
            deviceId,
            timestamp,
        });
    } catch (error) {
        console.error("Error processing TTN webhook:", error);
        res.status(500).json({
            error: "Internal server error",
            message: error.message,
        });
    }
});

/**
 * Get all tracker data (with optional limit)
 */
app.get("/api/tracker-data", (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const data = getAllData(limit);
        res.json(data);
    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Failed to fetch data" });
    }
});

/**
 * Get tracker data for a specific device
 */
app.get("/api/tracker-data/:deviceId", (req, res) => {
    try {
        const { deviceId } = req.params;
        const limit = parseInt(req.query.limit) || 50;
        const data = getDataByDevice(deviceId, limit);
        res.json(data);
    } catch (error) {
        console.error("Error fetching device data:", error);
        res.status(500).json({ error: "Failed to fetch device data" });
    }
});

/**
 * Get all active devices
 */
app.get("/api/devices", (req, res) => {
    try {
        const devices = getAllDevices();
        res.json(devices);
    } catch (error) {
        console.error("Error fetching devices:", error);
        res.status(500).json({ error: "Failed to fetch devices" });
    }
});

/**
 * Get all active devices with their latest data
 */
app.get("/api/devices/with-data", (req, res) => {
    try {
        const devices = getActiveDevicesWithLatestData();
        res.json(devices);
    } catch (error) {
        console.error("Error fetching devices with data:", error);
        res.status(500).json({ error: "Failed to fetch devices with data" });
    }
});

/**
 * Update device name
 */
app.put("/api/devices/:deviceId/name", (req, res) => {
    try {
        const { deviceId } = req.params;
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ error: "Device name is required" });
        }

        updateDeviceName(deviceId, name);
        res.json({ success: true, message: "Device name updated" });
    } catch (error) {
        console.error("Error updating device name:", error);
        res.status(500).json({ error: "Failed to update device name" });
    }
});

/**
 * Health check endpoint
 */
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        timestamp: new Date().toISOString(),
        service: "Hiker Safety Dashboard API",
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║  Hiker Safety Dashboard - Backend Server                 ║
╟───────────────────────────────────────────────────────────╢
║  Status: Running                                          ║
║  Port: ${PORT}                                          ║
║  TTN Webhook: http://localhost:${PORT}/api/webhook/ttn     ║
║  API Docs: http://localhost:${PORT}/api/health             ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

export default app;
