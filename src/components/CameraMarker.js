// CameraMarker.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';

const TYPE_CONFIG = {
  speed:    { icon: '📷', color: '#ff9100', label: 'SPD' },
  redlight: { icon: '🚦', color: '#ff1744', label: 'RED' },
  mobile:   { icon: '📡', color: '#ff9100', label: 'MOB' },
  average:  { icon: '⏱️', color: '#9c27b0', label: 'AVG' },
};

export function CameraMarker({ camera }) {
  const cfg = TYPE_CONFIG[camera.type] || TYPE_CONFIG.speed;
  return (
    <Marker coordinate={{ latitude: camera.lat, longitude: camera.lng }} title={camera.name}>
      <View style={[styles.marker, { borderColor: cfg.color }]}>
        <Text style={styles.icon}>{cfg.icon}</Text>
        <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
        <Text style={styles.fine}>AED {camera.fine}</Text>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  marker: {
    backgroundColor: 'rgba(17,19,24,0.95)',
    borderRadius: 8,
    borderWidth: 1.5,
    padding: 4,
    alignItems: 'center',
    minWidth: 48,
  },
  icon: { fontSize: 16 },
  label: { fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  fine: { fontSize: 8, color: '#5a5f72', fontWeight: '600' },
});

export default CameraMarker;
