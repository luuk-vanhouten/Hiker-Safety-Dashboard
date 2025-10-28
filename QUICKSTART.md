# Quick Start Guide

## 1. Setup

```bash
# Install dependencies
npm install

# Create environment file
copy .env.example .env
```

## 2. Start the Application

```bash
# Start both frontend and backend together
npm run dev:full
```

The application will be available at:

-   **Frontend**: http://localhost:5173
-   **Backend API**: http://localhost:3001

## 3. Test with Simulated Data

In a new terminal:

```bash
# Run the test script to simulate TTN webhook data
node server/test-webhook.js
```

This will create 3 simulated hikers (John, Sarah, Mike) sending data every 5 seconds.

## 4. Configure The Things Network

To receive real data from TTN:

1. Go to your TTN application console
2. Navigate to **Integrations** > **Webhooks**
3. Add a new webhook with:
    - **Base URL**: `http://your-server:3001/api/webhook/ttn`
    - **Format**: JSON
    - Enable **Uplink message**

### For Local Testing with TTN

Use ngrok to expose your local server:

```bash
# Install ngrok: https://ngrok.com/download
ngrok http 3001

# Use the ngrok URL in your TTN webhook
# Example: https://abc123.ngrok.io/api/webhook/ttn
```

## 5. Understanding the Dashboard

### Header

-   **Device Selector**: Switch between different trackers
-   **Tracker Count**: Shows total number of active devices

### Map View (Left)

-   **Large Colored Dot**: Current position of selected tracker
-   **Small Colored Dots**: Other active trackers
-   **Path Line**: Historical movement of selected tracker
-   **Click Markers**: View detailed information in popup

### Health Metrics Panel (Right)

-   **Heart Rate**: Real-time BPM with status (Resting/Normal/Elevated/High)
-   **Battery**: Current battery percentage with color coding
-   **Altitude**: Current elevation above sea level
-   **Session Statistics**: Average, min, max values for heart rate and altitude
-   **Last Updated**: Timestamp of most recent data

## 6. API Endpoints for Testing

Test the API manually:

```bash
# Check server health
curl http://localhost:3001/api/health

# Get all tracker data
curl http://localhost:3001/api/tracker-data

# Get devices with latest data
curl http://localhost:3001/api/devices/with-data

# Send test data
curl -X POST http://localhost:3001/api/webhook/ttn \
  -H "Content-Type: application/json" \
  -d '{
    "end_device_ids": {"device_id": "test-tracker"},
    "received_at": "2025-10-13T12:00:00Z",
    "uplink_message": {
      "decoded_payload": {
        "latitude": 46.8182,
        "longitude": 8.2275,
        "altitude": 1650,
        "heartRate": 85,
        "battery": 75
      }
    }
  }'
```
