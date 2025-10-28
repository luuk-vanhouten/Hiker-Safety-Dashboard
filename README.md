# Hiker Safety Dashboard

A real-time GPS tracking dashboard for multiple hikers with health monitoring capabilities. This application receives data from The Things Network (TTN) via webhooks and displays location, heart rate, altitude, and battery status for multiple trackers simultaneously.

## Features

-   📍 **Multi-Tracker Support**: Monitor multiple hikers at once with distinct colors for each device
-   🗺️ **Interactive Map**: Real-time location tracking with path history using OpenStreetMap
-   ❤️ **Health Monitoring**: Heart rate tracking with status indicators (Resting, Normal, Elevated, High)
-   🔋 **Battery Monitoring**: Real-time battery status for each tracker
-   🌐 **TTN Webhook Integration**: Receives push data from The Things Network
-   💾 **SQLite Database**: Local database storage for historical data
-   🎨 **Modern UI**: Clean, responsive interface built with React and Tailwind CSS

## Architecture

### Frontend

-   **React + TypeScript**: Modern, type-safe UI development
-   **Vite**: Fast development and build tool
-   **Tailwind CSS**: Utility-first styling
-   **Leaflet**: Interactive map rendering
-   **Lucide Icons**: Beautiful, consistent icons

### Backend

-   **Express.js**: RESTful API server
-   **SQLite (better-sqlite3)**: Fast, embedded database
-   **CORS**: Cross-origin resource sharing support

## Data Flow

1. IoT devices send data to The Things Network
2. TTN forwards data via webhook to the Express backend (`POST /api/webhook/ttn`)
3. Backend saves data to SQLite database
4. Frontend polls backend API every 10 seconds for updates
5. Dashboard displays real-time data for all active trackers

## Expected Payload Format

The application expects TTN to send data in the following format:

```json
{
    "end_device_ids": {
        "device_id": "tracker-001"
    },
    "received_at": "2025-10-13T10:30:00.000Z",
    "uplink_message": {
        "decoded_payload": {
            "latitude": 46.8182,
            "longitude": 8.2275,
            "altitude": 1650.5,
            "heartRate": 85,
            "battery": 78
        }
    }
}
```

### Payload Fields

-   `latitude` (float32): GPS latitude coordinate
-   `longitude` (float32): GPS longitude coordinate
-   `altitude` (float32): Elevation in meters
-   `heartRate` (integer): Heart rate in beats per minute
-   `battery` (integer): Battery percentage (0-100)
-   `received_at` (ISO timestamp): Data capture timestamp from TTN

## Installation

1. **Clone the repository**

    ```bash
    git clone <repository-url>
    cd "Hiker Safety Dashboard"
    ```

2. **Install dependencies**

    ```bash
    npm install
    ```

3. **Create environment file**

    ```bash
    copy .env.example .env
    ```

4. **Configure environment variables** (optional)
    - Edit `.env` to customize API URL and port if needed
    - Default: Backend runs on port 3001, frontend on port 5173

## Running the Application

### Option 1: Run Everything Together (Recommended)

```bash
npm run dev:full
```

This starts both the backend server (port 3001) and frontend dev server (port 5173) concurrently.

### Option 2: Run Separately

**Terminal 1 - Backend Server:**

```bash
npm run server
```

**Terminal 2 - Frontend:**

```bash
npm run dev
```

## API Endpoints

### Webhook Endpoint

-   `POST /api/webhook/ttn` - Receives uplink messages from The Things Network

### Data Endpoints

-   `GET /api/tracker-data?limit=100` - Get all tracker data
-   `GET /api/tracker-data/:deviceId?limit=50` - Get data for specific device
-   `GET /api/devices` - Get all active devices
-   `GET /api/devices/with-data` - Get all devices with their latest data point
-   `PUT /api/devices/:deviceId/name` - Update device display name
-   `GET /api/health` - Health check endpoint

## Configuring The Things Network Webhook

1. Go to your TTN application console
2. Navigate to **Integrations** > **Webhooks**
3. Click **+ Add webhook** > **Custom webhook**
4. Configure:
    - **Webhook ID**: `hiker-dashboard`
    - **Webhook format**: `JSON`
    - **Base URL**: `http://your-server-address:3001/api/webhook/ttn`
    - **Uplink message**: ✓ Enabled
5. Save the webhook

### For Local Testing

Use a tool like [ngrok](https://ngrok.com/) to expose your local server:

```bash
ngrok http 3001
```

Then use the ngrok URL in your TTN webhook configuration.

## Database

The SQLite database (`tracker_data.db`) is automatically created in the `server/` directory on first run.

### Schema

**tracker_data table:**

-   `id`: Auto-incrementing primary key
-   `device_id`: Unique identifier for each tracker
-   `latitude`: GPS latitude
-   `longitude`: GPS longitude
-   `altitude`: Elevation in meters
-   `heart_rate`: Heart rate in BPM
-   `battery`: Battery percentage
-   `timestamp`: Data capture timestamp from TTN
-   `created_at`: Record creation timestamp

**devices table:**

-   `device_id`: Primary key
-   `device_name`: Optional friendly name
-   `last_seen`: Last data received timestamp
-   `is_active`: Active status flag

## Project Structure

```
.
├── server/                 # Backend Express server
│   ├── index.js           # Main server file with API routes
│   ├── db.js              # SQLite database utilities
│   └── tracker_data.db    # SQLite database (auto-created)
├── src/                   # Frontend source
│   ├── components/        # React components
│   │   ├── MapView.tsx   # Interactive map component
│   │   └── HealthMetrics.tsx  # Health metrics panel
│   ├── lib/
│   │   └── api.ts   # API client
│   ├── App.tsx           # Main app component
│   └── main.tsx          # App entry point
├── package.json          # Dependencies and scripts
└── README.md            # This file
```
