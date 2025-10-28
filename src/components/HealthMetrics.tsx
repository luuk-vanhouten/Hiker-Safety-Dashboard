import {
    Heart,
    Mountain,
    Activity,
    Battery,
    BatteryLow,
    BatteryWarning,
} from "lucide-react";
import type { TrackerData } from "../lib/api";

interface HealthMetricsProps {
    currentData: TrackerData | null;
    historicalData: TrackerData[];
    deviceName: string;
}

export function HealthMetrics({
    currentData,
    historicalData,
    deviceName,
}: HealthMetricsProps) {
    const getHeartRateStatus = (hr: number) => {
        if (hr < 60)
            return {
                color: "text-blue-600",
                bg: "bg-blue-50",
                label: "Resting",
            };
        if (hr < 100)
            return {
                color: "text-green-600",
                bg: "bg-green-50",
                label: "Normal",
            };
        if (hr < 150)
            return {
                color: "text-orange-600",
                bg: "bg-orange-50",
                label: "Elevated",
            };
        return { color: "text-red-600", bg: "bg-red-50", label: "High" };
    };

    const getBatteryStatus = (battery: number) => {
        if (battery > 60)
            return {
                color: "text-green-600",
                bg: "bg-green-50",
                icon: Battery,
                label: "Good",
            };
        if (battery > 20)
            return {
                color: "text-orange-600",
                bg: "bg-orange-50",
                icon: BatteryWarning,
                label: "Low",
            };
        return {
            color: "text-red-600",
            bg: "bg-red-50",
            icon: BatteryLow,
            label: "Critical",
        };
    };

    const calculateStats = () => {
        if (historicalData.length === 0) return null;

        const heartRates = historicalData
            .map((d) => d.heart_rate)
            .filter((hr) => hr > 0);
        const altitudes = historicalData.map((d) => Number(d.altitude));

        return {
            avgHeartRate:
                heartRates.length > 0
                    ? Math.round(
                          heartRates.reduce((a, b) => a + b, 0) /
                              heartRates.length
                      )
                    : 0,
            maxHeartRate: heartRates.length > 0 ? Math.max(...heartRates) : 0,
            minHeartRate:
                heartRates.length > 0
                    ? Math.min(...heartRates.filter((hr) => hr > 0))
                    : 0,
            maxAltitude: Math.max(...altitudes),
            minAltitude: Math.min(...altitudes),
        };
    };

    const stats = calculateStats();
    const hrStatus = currentData
        ? getHeartRateStatus(currentData.heart_rate)
        : null;
    const batteryStatus = currentData
        ? getBatteryStatus(currentData.battery)
        : null;
    const BatteryIcon = batteryStatus?.icon;

    return (
        <div className="h-full flex flex-col space-y-4 p-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">
                    Health Metrics
                </h2>
                <p className="text-sm text-slate-500">{deviceName}</p>
            </div>

            {currentData ? (
                <>
                    <div
                        className={`${hrStatus?.bg} rounded-xl p-6 border-2 border-slate-200`}
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div>
                                <p className="text-sm font-medium text-slate-600 mb-1">
                                    Heart Rate
                                </p>
                                <div className="flex items-baseline gap-2">
                                    <span
                                        className={`text-5xl font-bold ${hrStatus?.color}`}
                                    >
                                        {currentData.heart_rate}
                                    </span>
                                    <span className="text-xl text-slate-600">
                                        bpm
                                    </span>
                                </div>
                            </div>
                            <div
                                className={`${hrStatus?.bg} p-3 rounded-full border-2 border-white`}
                            >
                                <Heart
                                    className={`w-8 h-8 ${hrStatus?.color}`}
                                    fill="currentColor"
                                />
                            </div>
                        </div>
                        <div
                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${hrStatus?.color} bg-white`}
                        >
                            {hrStatus?.label}
                        </div>
                    </div>

                    {/* Battery Status Card */}
                    <div
                        className={`${batteryStatus?.bg} rounded-xl p-6 border-2 border-slate-200`}
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div>
                                <p className="text-sm font-medium text-slate-600 mb-1">
                                    Battery
                                </p>
                                <div className="flex items-baseline gap-2">
                                    <span
                                        className={`text-5xl font-bold ${batteryStatus?.color}`}
                                    >
                                        {currentData.battery}
                                    </span>
                                    <span className="text-xl text-slate-600">
                                        %
                                    </span>
                                </div>
                            </div>
                            <div
                                className={`${batteryStatus?.bg} p-3 rounded-full border-2 border-white`}
                            >
                                {BatteryIcon && (
                                    <BatteryIcon
                                        className={`w-8 h-8 ${batteryStatus?.color}`}
                                    />
                                )}
                            </div>
                        </div>
                        <div
                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${batteryStatus?.color} bg-white`}
                        >
                            {batteryStatus?.label}
                        </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-6 border-2 border-slate-200">
                        <div className="flex items-start justify-between mb-3">
                            <div>
                                <p className="text-sm font-medium text-slate-600 mb-1">
                                    Altitude
                                </p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-5xl font-bold text-slate-800">
                                        {Math.round(
                                            Number(currentData.altitude)
                                        )}
                                    </span>
                                    <span className="text-xl text-slate-600">
                                        m
                                    </span>
                                </div>
                            </div>
                            <div className="bg-white p-3 rounded-full border-2 border-slate-200">
                                <Mountain className="w-8 h-8 text-slate-600" />
                            </div>
                        </div>
                        <p className="text-sm text-slate-500">
                            Current elevation above sea level
                        </p>
                    </div>

                    {stats && (
                        <div className="bg-white rounded-xl p-6 border-2 border-slate-200 flex-1">
                            <div className="flex items-center gap-2 mb-4">
                                <Activity className="w-5 h-5 text-slate-600" />
                                <h3 className="text-lg font-semibold text-slate-800">
                                    Session Statistics
                                </h3>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                                        Heart Rate Range
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Average
                                            </p>
                                            <p className="text-2xl font-bold text-slate-800">
                                                {stats.avgHeartRate}{" "}
                                                <span className="text-sm font-normal text-slate-500">
                                                    bpm
                                                </span>
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-slate-500">
                                                Min / Max
                                            </p>
                                            <p className="text-lg font-semibold text-slate-600">
                                                {stats.minHeartRate} /{" "}
                                                {stats.maxHeartRate}{" "}
                                                <span className="text-xs font-normal">
                                                    bpm
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-200">
                                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                                        Elevation Range
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Current
                                            </p>
                                            <p className="text-2xl font-bold text-slate-800">
                                                {Math.round(
                                                    Number(currentData.altitude)
                                                )}{" "}
                                                <span className="text-sm font-normal text-slate-500">
                                                    m
                                                </span>
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-slate-500">
                                                Min / Max
                                            </p>
                                            <p className="text-lg font-semibold text-slate-600">
                                                {Math.round(stats.minAltitude)}{" "}
                                                /{" "}
                                                {Math.round(stats.maxAltitude)}{" "}
                                                <span className="text-xs font-normal">
                                                    m
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-200">
                                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                                        Data Points
                                    </p>
                                    <p className="text-2xl font-bold text-slate-800">
                                        {historicalData.length}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <p className="text-xs text-slate-500 mb-1">
                            Last Updated
                        </p>
                        <p className="text-sm font-medium text-slate-700">
                            {new Date(currentData.timestamp).toLocaleString()}
                        </p>
                    </div>
                </>
            ) : (
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center text-slate-400">
                        <Activity className="w-16 h-16 mx-auto mb-3 opacity-50" />
                        <p className="text-lg font-medium">No data available</p>
                        <p className="text-sm">Waiting for tracker data...</p>
                    </div>
                </div>
            )}
        </div>
    );
}
