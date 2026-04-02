import { Ride } from "@/context/RideContext";
import L from "leaflet";
import React, { useEffect, useRef, useState } from "react";
import { MapContainer, Marker, TileLayer, Circle, useMap } from "react-leaflet";
import { StyleSheet, View } from "react-native";

if (typeof document !== "undefined") {
  const id = "leaflet-css";
  if (!document.getElementById(id)) {
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
  }
}

const DEFAULT_LAT = 51.505;
const DEFAULT_LNG = -0.09;
const DEFAULT_ZOOM = 15;

function makeIcon(color: string, emoji: string) {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        background:white;border:2.5px solid ${color};border-radius:50%;
        width:40px;height:40px;display:flex;align-items:center;justify-content:center;
        font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,0.18);cursor:pointer;
      ">${emoji}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
}

const userIcon = L.divIcon({
  className: "",
  html: `
    <div style="position:relative;width:24px;height:24px;">
      <div style="
        position:absolute;inset:0;border-radius:50%;
        background:rgba(74,158,255,0.25);animation:pulse 2s infinite;
      "></div>
      <div style="
        position:absolute;inset:4px;border-radius:50%;
        background:#4a9eff;border:3px solid white;
        box-shadow:0 2px 8px rgba(74,158,255,0.5);
      "></div>
    </div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const SCATTER: [number, number][] = [
  [0.003, 0.002], [-0.002, 0.004], [0.005, -0.003],
  [-0.004, -0.001], [0.001, -0.005], [0.006, 0.003],
  [-0.005, 0.002], [0.002, 0.006],
];

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng], DEFAULT_ZOOM); }, [lat, lng]);
  return null;
}

export default function HomeMap({ rides }: { rides: Ride[]; rideCount: number }) {
  const [userPos, setUserPos] = useState<[number, number]>([DEFAULT_LAT, DEFAULT_LNG]);
  const [located, setLocated] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setLocated(true);
      },
      () => {},
      { timeout: 8000 }
    );
  }, []);

  return (
    <View style={styles.container}>
      <MapContainer
        center={userPos}
        zoom={DEFAULT_ZOOM}
        style={{ width: "100%", height: "100%" }}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
        />
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png"
          attribution=''
        />

        <RecenterMap lat={userPos[0]} lng={userPos[1]} />

        {/* User location */}
        <Circle
          center={userPos}
          radius={120}
          pathOptions={{ color: "#4a9eff", fillColor: "#4a9eff", fillOpacity: 0.12, weight: 1 }}
        />
        <Marker position={userPos} icon={userIcon} />

        {/* Ride markers */}
        {rides.slice(0, SCATTER.length).map((ride, i) => {
          const [dlat, dlng] = SCATTER[i];
          return (
            <Marker
              key={ride.id}
              position={[userPos[0] + dlat, userPos[1] + dlng]}
              icon={makeIcon(
                ride.type === "offer" ? "#11D430" : "#665BFF",
                ride.type === "offer" ? "🚗" : "🙋"
              )}
            />
          );
        })}
      </MapContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject },
});
