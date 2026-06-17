import React, { useEffect, useRef, useCallback } from 'react';
import {
  View, StyleSheet, TouchableOpacity, Text,
  StatusBar, Dimensions, Platform,
} from 'react-native';
import MapView, { Marker, Polyline, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import useStore from '../store';
import AlertEngine from '../services/AlertEngine';
import HEREService from '../services/HEREService';
import SupabaseService from '../services/SupabaseService';
import VoiceService from '../services/VoiceService';
import SpeedHUD from '../components/SpeedHUD';
import LaneHUD from '../components/LaneHUD';
import CameraMarker from '../components/CameraMarker';
import AlertBanner from '../components/AlertBanner';
import ReportModal from '../components/ReportModal';
import FuelWidget from '../components/FuelWidget';
import RoutePanel from '../components/RoutePanel';
import { SHARJAH_CAMERAS, SALIK_GATES, GAS_STATIONS, SUV_DEFAULTS } from '../constants';
import { Colors } from '../constants/Colors';

const { width, height } = Dimensions.get('window');
const TICK_INTERVAL = 2000;
const SPEED_LIMIT_INTERVAL = 10000;

export default function MapScreen() {
  const mapRef = useRef(null);
  const tickRef = useRef(null);
  const speedLimitRef = useRef(null);
  const locationSub = useRef(null);
  const realtimeSub = useRef(null);

  const {
    location, speed, isTracking, currentSpeedLimit,
    nearbyCameras, nearestCamera, nearbySalik,
    isNavigating, currentRoute, destination, waypoints,
    fuelPercent, rangeKm, nearbyStations,
    showReportModal, isHUDMode, isFogMode,
    communityReports, isPremium, avoidSalik,
    setLocation, setSpeed, setHeading, setIsTracking,
    setSpeedLimit, setNearbyStations, setCommunityReports,
    setShowReportModal, resetTrip,
  } = useStore();

  // ── Location tracking ──────────────────────────────────
  const startTracking = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    resetTrip();
    setIsTracking(true);

    locationSub.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 1000,
        distanceInterval: 5,
      },
      (loc) => {
        setLocation(loc);
        const speedKmh = Math.max(0, Math.round((loc.coords.speed || 0) * 3.6));
        setSpeed(speedKmh);
        setHeading(loc.coords.heading || 0);

        // Follow on map
        if (mapRef.current && !isNavigating) {
          mapRef.current.animateCamera({
            center: { latitude: loc.coords.latitude, longitude: loc.coords.longitude },
            heading: loc.coords.heading || 0,
            pitch: isNavigating ? 45 : 0,
            zoom: 17,
          }, { duration: 800 });
        }
      }
    );

    // Start alert engine tick
    tickRef.current = setInterval(() => {
      const loc = useStore.getState().location;
      if (loc) AlertEngine.tick(loc);
    }, TICK_INTERVAL);

    // Fetch speed limits periodically
    speedLimitRef.current = setInterval(async () => {
      const loc = useStore.getState().location;
      if (!loc) return;
      const { latitude, longitude } = loc.coords;
      const result = await HEREService.getSpeedLimit(latitude, longitude);
      if (result?.limit) setSpeedLimit(result.limit, 'here');
    }, SPEED_LIMIT_INTERVAL);

    // Subscribe to community reports
    const loc = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = loc.coords;
    const reports = await SupabaseService.getNearbyReports(latitude, longitude);
    setCommunityReports(reports);

    realtimeSub.current = SupabaseService.subscribeToReports(latitude, longitude, (report) => {
      setCommunityReports([report, ...useStore.getState().communityReports]);
    });

    // Find nearby gas stations
    updateNearbyStations(latitude, longitude);
  }, []);

  const stopTracking = useCallback(() => {
    locationSub.current?.remove();
    if (tickRef.current) clearInterval(tickRef.current);
    if (speedLimitRef.current) clearInterval(speedLimitRef.current);
    realtimeSub.current?.unsubscribe();
    AlertEngine.destroy();
    VoiceService.stop();
    setIsTracking(false);
  }, []);

  const updateNearbyStations = async (lat, lng) => {
    const stations = GAS_STATIONS
      .map(s => ({ ...s, distM: Math.round(haversineM(lat, lng, s.lat, s.lng)) }))
      .filter(s => s.distM < 5000)
      .sort((a, b) => a.distM - b.distM);
    setNearbyStations(stations);
  };

  const haversineM = (lat1, lng1, lat2, lng2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  useEffect(() => {
    startTracking();
    return () => stopTracking();
  }, []);

  const recenterMap = () => {
    if (!location || !mapRef.current) return;
    mapRef.current.animateCamera({
      center: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      },
      zoom: 17,
    }, { duration: 500 });
  };

  const initialRegion = {
    latitude: 25.3463,
    longitude: 55.4209,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* MAP */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        initialRegion={initialRegion}
        customMapStyle={darkMapStyle}
        showsUserLocation
        showsMyLocationButton={false}
        showsTraffic={isPremium}
        showsCompass={false}
        rotateEnabled
        pitchEnabled
        userInterfaceStyle="dark"
      >
        {/* Camera markers */}
        {nearbyCameras.map(cam => (
          <CameraMarker key={cam.id} camera={cam} />
        ))}

        {/* Salik gates */}
        {SALIK_GATES.map(gate => (
          <Marker
            key={gate.id}
            coordinate={{ latitude: gate.lat, longitude: gate.lng }}
            title={gate.name}
            description={`AED ${gate.toll} toll`}
          >
            <View style={styles.salikMarker}>
              <Text style={styles.salikIcon}>🛣️</Text>
              <Text style={styles.salikText}>AED {gate.toll}</Text>
            </View>
          </Marker>
        ))}

        {/* Gas stations when fuel low */}
        {fuelPercent !== null && fuelPercent < 25 && nearbyStations.map(s => (
          <Marker
            key={s.id}
            coordinate={{ latitude: s.lat, longitude: s.lng }}
            title={s.name}
          >
            <View style={styles.stationMarker}>
              <Text style={styles.stationIcon}>⛽</Text>
            </View>
          </Marker>
        ))}

        {/* Fuel range circle */}
        {location && rangeKm && (
          <Circle
            center={{ latitude: location.coords.latitude, longitude: location.coords.longitude }}
            radius={rangeKm * 1000}
            strokeColor="rgba(0, 180, 216, 0.3)"
            fillColor="rgba(0, 180, 216, 0.04)"
            strokeWidth={1}
          />
        )}

        {/* Community reports */}
        {communityReports.map(r => (
          <Marker
            key={r.id}
            coordinate={{ latitude: r.lat, longitude: r.lng }}
            title={r.description}
          >
            <View style={styles.reportMarker}>
              <Text style={styles.reportIcon}>{r.reportMeta?.icon || '⚠️'}</Text>
            </View>
          </Marker>
        ))}

        {/* Route polyline */}
        {currentRoute?.polyline && (
          <Polyline
            coordinates={decodePolyline(currentRoute.polyline)}
            strokeColor={Colors.accent}
            strokeWidth={4}
          />
        )}

        {/* Destination marker */}
        {destination && (
          <Marker coordinate={{ latitude: destination.lat, longitude: destination.lng }}>
            <View style={styles.destMarker}>
              <Text style={styles.destIcon}>📍</Text>
            </View>
          </Marker>
        )}
      </MapView>

      {/* Fog overlay */}
      {isFogMode && <View style={styles.fogOverlay} pointerEvents="none" />}

      {/* Top HUD */}
      <SpeedHUD />

      {/* Alert banners */}
      <AlertBanner />

      {/* Lane HUD — bottom */}
      <LaneHUD />

      {/* Fuel widget */}
      <FuelWidget />

      {/* Route panel */}
      {isNavigating && <RoutePanel />}

      {/* Bottom controls */}
      <View style={styles.bottomControls}>
        <TouchableOpacity style={styles.controlBtn} onPress={recenterMap}>
          <Ionicons name="navigate" size={22} color={Colors.accent} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, styles.reportBtn]}
          onPress={() => setShowReportModal(true)}
        >
          <Ionicons name="warning" size={22} color={Colors.warn} />
          <Text style={styles.reportBtnText}>Report</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => useStore.getState().setHUDMode(!useStore.getState().isHUDMode)}
        >
          <Ionicons name="phone-landscape" size={22} color={Colors.text} />
        </TouchableOpacity>
      </View>

      {/* Report modal */}
      {showReportModal && <ReportModal />}
    </View>
  );
}

// Simple polyline decoder (HERE uses FlexiblePolyline — simplified here)
function decodePolyline(encoded) {
  // Placeholder — in production use HERE's flexiblePolyline decoder
  return [];
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0a0c10' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8a8fa8' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0a0c10' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a1d24' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#242836' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2d3347' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0d1117' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0c10' },
  salikMarker: {
    backgroundColor: '#1a2a1a',
    borderRadius: 8,
    padding: 4,
    borderWidth: 1,
    borderColor: '#00e676',
    alignItems: 'center',
  },
  salikIcon: { fontSize: 16 },
  salikText: { fontSize: 9, color: '#00e676', fontWeight: '700' },
  stationMarker: {
    backgroundColor: '#1a1a2a',
    borderRadius: 20,
    padding: 6,
    borderWidth: 1.5,
    borderColor: '#00b4d8',
  },
  stationIcon: { fontSize: 20 },
  reportMarker: {
    backgroundColor: '#2a1a1a',
    borderRadius: 20,
    padding: 6,
    borderWidth: 1.5,
    borderColor: '#ff9100',
  },
  reportIcon: { fontSize: 18 },
  destMarker: {
    backgroundColor: '#1a1a2a',
    borderRadius: 20,
    padding: 6,
  },
  destIcon: { fontSize: 24 },
  fogOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(200, 210, 220, 0.25)',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 200,
    right: 16,
    gap: 12,
    alignItems: 'center',
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(17, 19, 24, 0.92)',
    borderWidth: 1,
    borderColor: '#2a2f3d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderColor: '#ff9100',
    gap: 2,
  },
  reportBtnText: {
    fontSize: 9,
    color: '#ff9100',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
