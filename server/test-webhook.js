// Test script to simulate TTN webhook data
// Run with: node server/test-webhook.js

const testDevices = [
    { id: "hiker-001", name: "John", lat: 52.266, lon: 6.1707, baseAlt: 50 },
    { id: "hiker-002", name: "Sarah", lat: 52.25, lon: 6.115, baseAlt: 50 },
    { id: "hiker-003", name: "Mike", lat: 52.27, lon: 6.139, baseAlt: 50 },
];

async function sendTestData(deviceIndex = 0) {
    const device = testDevices[deviceIndex % testDevices.length];

    // Simulate slight movement and changing values
    const lat = device.lat + (Math.random() - 0.5) * 0.001;
    const lon = device.lon + (Math.random() - 0.5) * 0.001;
    const altitude = device.baseAlt + (Math.random() - 0.5) * 50;
    const heartRate = 60 + Math.floor(Math.random() * 90);
    const battery = 100 - Math.floor(Math.random() * 40);

    const payload = {
        end_device_ids: {
            device_id: device.id,
            device_name: device.name,
        },
        received_at: new Date().toISOString(),
        uplink_message: {
            decoded_payload: {
                latitude: lat,
                longitude: lon,
                altitude: altitude,
                heartRate: heartRate,
                battery: battery,
            },
        },
    };

    try {
        const response = await fetch("http://localhost:3001/api/webhook/ttn", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (response.ok) {
            console.log(`✓ Data sent for ${device.id} (${device.name}):`, {
                heartRate,
                battery: `${battery}%`,
                altitude: `${Math.round(altitude)}m`,
            });
        } else {
            console.error(`✗ Failed for ${device.id}:`, result);
        }
    } catch (error) {
        console.error(`✗ Error sending data for ${device.id}:`, error.message);
    }
}

async function runSimulation() {
    console.log("Starting TTN Webhook Simulation...\n");
    console.log("Simulating 3 hikers with random data every 5 seconds");
    console.log("Press Ctrl+C to stop\n");

    let counter = 0;

    // Send initial data for all devices
    for (let i = 0; i < testDevices.length; i++) {
        await sendTestData(i);
        await new Promise((resolve) => setTimeout(resolve, 500));
    }

    // Continue sending data periodically
    setInterval(async () => {
        const deviceIndex = counter % testDevices.length;
        await sendTestData(deviceIndex);
        counter++;
    }, 5000);
}

// Check if server is running
fetch("http://localhost:3001/api/health")
    .then((response) => {
        if (response.ok) {
            console.log("✓ Backend server is running\n");
            runSimulation();
        } else {
            console.error("✗ Backend server returned error");
            process.exit(1);
        }
    })
    .catch((error) => {
        console.error(
            "✗ Cannot connect to backend server at http://localhost:3001"
        );
        console.error("  Make sure the server is running with: npm run server");
        process.exit(1);
    });
