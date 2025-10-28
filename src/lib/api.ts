const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export interface TrackerData {
    id: number;
    device_id: string;
    latitude: number;
    longitude: number;
    altitude: number;
    heart_rate: number;
    battery: number;
    timestamp: string;
    created_at: string;
}

export interface Device {
    device_id: string;
    device_name: string | null;
    last_seen: string;
    is_active: number;
}

export interface DeviceWithData extends Device {
    latitude: number;
    longitude: number;
    altitude: number;
    heart_rate: number;
    battery: number;
    timestamp: string;
}

// API functions
export const api = {
    /**
     * Get all tracker data
     */
    async getAllData(limit = 100): Promise<TrackerData[]> {
        const response = await fetch(
            `${API_BASE_URL}/tracker-data?limit=${limit}`
        );
        if (!response.ok) throw new Error("Failed to fetch tracker data");
        return response.json();
    },

    /**
     * Get tracker data for a specific device
     */
    async getDataByDevice(
        deviceId: string,
        limit = 50
    ): Promise<TrackerData[]> {
        const response = await fetch(
            `${API_BASE_URL}/tracker-data/${deviceId}?limit=${limit}`
        );
        if (!response.ok) throw new Error("Failed to fetch device data");
        return response.json();
    },

    /**
     * Get all active devices
     */
    async getAllDevices(): Promise<Device[]> {
        const response = await fetch(`${API_BASE_URL}/devices`);
        if (!response.ok) throw new Error("Failed to fetch devices");
        return response.json();
    },

    /**
     * Get all active devices with their latest data
     */
    async getDevicesWithData(): Promise<DeviceWithData[]> {
        const response = await fetch(`${API_BASE_URL}/devices/with-data`);
        if (!response.ok) throw new Error("Failed to fetch devices with data");
        return response.json();
    },

    /**
     * Update device name
     */
    async updateDeviceName(deviceId: string, name: string): Promise<void> {
        const response = await fetch(
            `${API_BASE_URL}/devices/${deviceId}/name`,
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            }
        );
        if (!response.ok) throw new Error("Failed to update device name");
    },
};
