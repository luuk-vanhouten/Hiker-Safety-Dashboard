import { useEffect, useRef } from "react";
import { MapPin } from "lucide-react";
import type { TrackerData, DeviceWithData } from "../lib/api";

interface MapViewProps {
    trackerPoints: TrackerData[];
    allDevices: DeviceWithData[];
    selectedDeviceId: string | null;
}

// Color palette for different devices
const DEVICE_COLORS = [
    "#dc2626", // darker red
    "#2563eb", // darker blue
    "#059669", // darker green
    "#d97706", // darker amber
    "#7c3aed", // darker violet
    "#db2777", // darker pink
    "#0d9488", // darker teal
    "#ea580c", // darker orange
];

// Generate consistent color for a device based on its ID
function getDeviceColor(deviceId: string): string {
    // Simple hash function for consistent colors
    let hash = 0;
    for (let i = 0; i < deviceId.length; i++) {
        hash = deviceId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % DEVICE_COLORS.length;
    return DEVICE_COLORS[index];
}

export function MapView({
    trackerPoints,
    allDevices,
    selectedDeviceId,
}: MapViewProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const markersRef = useRef<any[]>([]);
    const hasInitializedMapPosition = useRef(false);
    const lastSelectedDeviceId = useRef<string | null>(null);

    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        const L = (window as any).L;
        if (!L) return;

        const defaultCenter: [number, number] = [
            52.254134075736864, 6.168121385226242,
        ];
        const defaultZoom = 13;

        mapInstanceRef.current = L.map(mapRef.current).setView(
            defaultCenter,
            defaultZoom
        );

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
        }).addTo(mapInstanceRef.current);

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!mapInstanceRef.current) return;

        const L = (window as any).L;
        if (!L) return;

        markersRef.current.forEach((marker) => marker.remove());
        markersRef.current = [];

        if (trackerPoints.length === 0) return;

        const latestPoint = trackerPoints[0];
        const allCoordinates: [number, number][] = trackerPoints.map(
            (point) => [Number(point.latitude), Number(point.longitude)]
        );

        // Get consistent color for selected device
        const deviceColor = selectedDeviceId
            ? getDeviceColor(selectedDeviceId)
            : DEVICE_COLORS[0];

        trackerPoints.forEach((point, index) => {
            const isLatest = index === 0;
            const markerIcon = L.divIcon({
                html: `<div style="background-color: ${
                    isLatest ? deviceColor : "#94a3b8"
                }; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.4); cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.2)'" onmouseout="this.style.transform='scale(1)'"></div>`,
                className: "",
                iconSize: [18, 18],
                iconAnchor: [9, 9],
            });

            const marker = L.marker(
                [Number(point.latitude), Number(point.longitude)],
                {
                    icon: markerIcon,
                }
            ).addTo(mapInstanceRef.current);

            const timeStr = new Date(point.timestamp).toLocaleTimeString();
            const dateStr = new Date(point.timestamp).toLocaleDateString();

            marker.bindPopup(
                `
        <div style="font-family: system-ui; padding: 4px;">
          <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px; color: ${
              isLatest ? deviceColor : "#64748b"
          };">
            ${isLatest ? "📍 Current Position" : "📌 Previous Position"}
          </div>
          <div style="font-size: 13px; line-height: 1.6;">
            <div style="margin-bottom: 4px;">
              <span style="color: #64748b;">❤️ Heart Rate:</span>
              <strong style="color: #1e293b;">${point.heart_rate} bpm</strong>
            </div>
            <div style="margin-bottom: 4px;">
              <span style="color: #64748b;">⛰️ Altitude:</span>
              <strong style="color: #1e293b;">${Math.round(
                  Number(point.altitude)
              )}m</strong>
            </div>
            <div style="margin-bottom: 4px;">
              <span style="color: #64748b;">🔋 Battery:</span>
              <strong style="color: #1e293b;">${point.battery}%</strong>
            </div>
            <div style="color: #64748b; font-size: 12px; margin-top: 6px; padding-top: 6px; border-top: 1px solid #e2e8f0;">
              🕐 ${timeStr}<br/>📅 ${dateStr}
            </div>
          </div>
        </div>
      `,
                {
                    maxWidth: 250,
                    className: "custom-popup",
                }
            );

            markersRef.current.push(marker);
        });

        // Draw path for selected device
        if (allCoordinates.length > 1) {
            const polyline = L.polyline(allCoordinates, {
                color: deviceColor,
                weight: 3,
                opacity: 0.6,
            }).addTo(mapInstanceRef.current);
            markersRef.current.push(polyline);
        }

        // Show all active devices on the map
        allDevices.forEach((device) => {
            if (device.device_id === selectedDeviceId) return; // Skip selected device as it's already shown

            const color = getDeviceColor(device.device_id);
            const markerIcon = L.divIcon({
                html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3); opacity: 0.7;"></div>`,
                className: "",
                iconSize: [14, 14],
                iconAnchor: [7, 7],
            });

            const marker = L.marker(
                [Number(device.latitude), Number(device.longitude)],
                {
                    icon: markerIcon,
                }
            ).addTo(mapInstanceRef.current);

            const timeStr = new Date(device.timestamp).toLocaleTimeString();
            const deviceName = device.device_name || device.device_id;

            marker.bindPopup(
                `
        <div style="font-family: system-ui; padding: 4px;">
          <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px; color: ${color};">
            📍 ${deviceName}
          </div>
          <div style="font-size: 13px; line-height: 1.6;">
            <div style="margin-bottom: 4px;">
              <span style="color: #64748b;">❤️ Heart Rate:</span>
              <strong style="color: #1e293b;">${device.heart_rate} bpm</strong>
            </div>
            <div style="margin-bottom: 4px;">
              <span style="color: #64748b;">🔋 Battery:</span>
              <strong style="color: #1e293b;">${device.battery}%</strong>
            </div>
            <div style="color: #64748b; font-size: 12px; margin-top: 6px;">
              Last update: ${timeStr}
            </div>
          </div>
        </div>
      `,
                {
                    maxWidth: 250,
                }
            );

            markersRef.current.push(marker);
        });

        // Only center the map on initial load or when device selection changes
        const deviceChanged = lastSelectedDeviceId.current !== selectedDeviceId;
        if (!hasInitializedMapPosition.current || deviceChanged) {
            mapInstanceRef.current.setView(
                [Number(latestPoint.latitude), Number(latestPoint.longitude)],
                13
            );
            hasInitializedMapPosition.current = true;
            lastSelectedDeviceId.current = selectedDeviceId;
        }
    }, [trackerPoints, allDevices, selectedDeviceId]);

    return (
        <div className="relative w-full h-full">
            <div ref={mapRef} className="w-full h-full rounded-lg" />
            {trackerPoints.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-100 rounded-lg">
                    <div className="text-center text-slate-500">
                        <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No tracking data available</p>
                    </div>
                </div>
            )}
        </div>
    );
}
