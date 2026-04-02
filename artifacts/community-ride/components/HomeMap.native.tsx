import { Ride } from "@/context/RideContext";
import React, { useEffect, useState } from "react";
import MapView, { Circle, Marker, UrlTile } from "react-native-maps";
import { StyleSheet } from "react-native";

const DEFAULT = { latitude: 51.505, longitude: -0.09 };

const SCATTER: { lat: number; lng: number }[] = [
  { lat: 0.003, lng: 0.002 }, { lat: -0.002, lng: 0.004 },
  { lat: 0.005, lng: -0.003 }, { lat: -0.004, lng: -0.001 },
  { lat: 0.001, lng: -0.005 }, { lat: 0.006, lng: 0.003 },
];

export default function HomeMap({ rides }: { rides: Ride[]; rideCount: number }) {
  const [region, setRegion] = useState({
    latitude: DEFAULT.latitude, longitude: DEFAULT.longitude,
    latitudeDelta: 0.01, longitudeDelta: 0.01,
  });

  useEffect(() => {
    const { Geolocation } = require("react-native");
    Geolocation.getCurrentPosition(
      (pos: any) => setRegion({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        latitudeDelta: 0.01, longitudeDelta: 0.01,
      }),
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  return (
    <MapView style={StyleSheet.absoluteFill} region={region} showsUserLocation>
      <UrlTile
        urlTemplate="https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"
        maximumZ={19}
        flipY={false}
      />
      {rides.slice(0, SCATTER.length).map((ride, i) => (
        <Marker
          key={ride.id}
          coordinate={{
            latitude: region.latitude + SCATTER[i].lat,
            longitude: region.longitude + SCATTER[i].lng,
          }}
          title={`${ride.type === "offer" ? "🚗" : "🙋"} ${ride.from} → ${ride.to}`}
          pinColor={ride.type === "offer" ? "#11D430" : "#665BFF"}
        />
      ))}
    </MapView>
  );
}
