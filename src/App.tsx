import { useState, useEffect } from "react";
import { MapView } from "./components/MapView";
import { HealthMetrics } from "./components/HealthMetrics";
import { api, type TrackerData, type DeviceWithData } from "./lib/api";
import { Satellite, Users } from "lucide-react";

function App() {
    const [devices, setDevices] = useState<DeviceWithData[]>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(
        null
    );
    const [trackerData, setTrackerData] = useState<TrackerData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();

        // Poll for new data every 10 seconds
        const interval = setInterval(fetchData, 10000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (selectedDeviceId) {
            fetchDeviceData(selectedDeviceId);

            // Poll for device-specific data every 10 seconds
            const interval = setInterval(() => {
                fetchDeviceData(selectedDeviceId);
            }, 10000);

            return () => clearInterval(interval);
        }
    }, [selectedDeviceId]);

    const fetchData = async () => {
        try {
            const devicesData = await api.getDevicesWithData();
            setDevices(devicesData);

            // Auto-select first device if none selected
            if (!selectedDeviceId && devicesData.length > 0) {
                setSelectedDeviceId(devicesData[0].device_id);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDeviceData = async (deviceId: string) => {
        try {
            const data = await api.getDataByDevice(deviceId, 50);
            setTrackerData(data);
        } catch (error) {
            console.error("Error fetching device data:", error);
        }
    };

    const currentData = trackerData.length > 0 ? trackerData[0] : null;
    const selectedDevice = devices.find(
        (d) => d.device_id === selectedDeviceId
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <header className="bg-white border-b border-slate-200 shadow-sm">
                <div className="px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2.5 rounded-xl shadow-md">
                                <Satellite className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-800">
                                    Hiker GPS Tracker
                                </h1>
                                <p className="text-sm text-slate-500">
                                    Real-time location and health monitoring
                                </p>
                            </div>
                        </div>

                        {/* Device Selector */}
                        {devices.length > 0 && (
                            <div className="flex items-center gap-3">
                                <Users className="w-5 h-5 text-slate-500" />
                                <select
                                    value={selectedDeviceId || ""}
                                    onChange={(e) =>
                                        setSelectedDeviceId(e.target.value)
                                    }
                                    className="px-4 py-2 bg-white border-2 border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-none focus:border-blue-500 transition-colors"
                                >
                                    {devices.map((device) => (
                                        <option
                                            key={device.device_id}
                                            value={device.device_id}
                                        >
                                            {device.device_name ||
                                                device.device_id}
                                        </option>
                                    ))}
                                </select>
                                <div className="px-3 py-2 bg-blue-50 rounded-lg">
                                    <span className="text-sm font-semibold text-blue-600">
                                        {devices.length}{" "}
                                        {devices.length === 1
                                            ? "Tracker"
                                            : "Trackers"}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="p-6">
                {loading ? (
                    <div className="flex items-center justify-center h-[calc(100vh-140px)]">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                            <p className="text-slate-600">
                                Loading tracker data...
                            </p>
                        </div>
                    </div>
                ) : devices.length === 0 ? (
                    <div className="flex items-center justify-center h-[calc(100vh-140px)]">
                        <div className="text-center">
                            <Satellite className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                            <h2 className="text-xl font-semibold text-slate-700 mb-2">
                                No Active Trackers
                            </h2>
                            <p className="text-slate-500">
                                Waiting for data from The Things Network...
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
                        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-slate-200 p-4">
                            <MapView
                                trackerPoints={trackerData}
                                allDevices={devices}
                                selectedDeviceId={selectedDeviceId}
                            />
                        </div>

                        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-y-auto">
                            <HealthMetrics
                                currentData={currentData}
                                historicalData={trackerData}
                                deviceName={
                                    selectedDevice?.device_name ||
                                    selectedDeviceId ||
                                    ""
                                }
                            />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
