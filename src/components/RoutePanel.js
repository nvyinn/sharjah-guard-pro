import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import useStore from '../store';
import { Colors } from '../constants/Colors';

export default function RoutePanel() {
  const {
    nextInstruction, distanceToDestination, timeToDestination,
    waypoints, destination, fasterRouteAvailable, fasterRouteSavings,
    setShowStopPanel, showStopPanel, setNavigation, removeWaypoint,
  } = useStore();

  return (
    <View style={styles.container}>
      {/* Next instruction */}
      {nextInstruction && (
        <View style={styles.instructionRow}>
          <Text style={styles.instrIcon}>{nextInstruction.icon || '➡️'}</Text>
          <View style={styles.instrText}>
            <Text style={styles.instrMain}>{nextInstruction.instruction}</Text>
            <Text style={styles.instrDist}>{nextInstruction.distance}</Text>
          </View>
          <View style={styles.etaBox}>
            <Text style={styles.etaTime}>{timeToDestination}</Text>
            <Text style={styles.etaDist}>{distanceToDestination}</Text>
          </View>
        </View>
      )}

      {/* Faster route available */}
      {fasterRouteAvailable && (
        <TouchableOpacity style={styles.fasterRoute} onPress={() => {
          // Accept faster route
          useStore.getState().setFasterRoute(false, 0);
        }}>
          <Text style={styles.fasterIcon}>⚡</Text>
          <Text style={styles.fasterText}>Faster route — saves {fasterRouteSavings} min</Text>
          <Text style={styles.fasterAction}>Take it</Text>
        </TouchableOpacity>
      )}

      {/* Stop list toggle */}
      <TouchableOpacity style={styles.stopToggle} onPress={() => setShowStopPanel(!showStopPanel)}>
        <Text style={styles.stopToggleText}>
          {waypoints.length > 0 ? `${waypoints.length} stops` : 'Add stop'}
        </Text>
        <Text style={styles.stopToggleIcon}>{showStopPanel ? '▼' : '▲'}</Text>
      </TouchableOpacity>

      {/* Stop list panel */}
      {showStopPanel && (
        <View style={styles.stopList}>
          <View style={styles.stopItem}>
            <View style={[styles.stopDot, { backgroundColor: Colors.safe }]} />
            <Text style={styles.stopName}>Current location</Text>
          </View>
          {waypoints.map((wp, i) => (
            <View key={wp.id} style={styles.stopItem}>
              <View style={[styles.stopDot, { backgroundColor: Colors.accent }]} />
              <Text style={styles.stopName}>{wp.name}</Text>
              <TouchableOpacity onPress={() => removeWaypoint(wp.id)}>
                <Text style={styles.removeStop}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
          {destination && (
            <View style={styles.stopItem}>
              <View style={[styles.stopDot, { backgroundColor: Colors.danger }]} />
              <Text style={styles.stopName}>{destination.name}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(17,19,24,0.97)',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 20,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  instrIcon: { fontSize: 32 },
  instrText: { flex: 1 },
  instrMain: { fontSize: 16, fontWeight: '800', color: Colors.text },
  instrDist: { fontSize: 12, color: Colors.accent, marginTop: 2 },
  etaBox: { alignItems: 'flex-end' },
  etaTime: { fontSize: 16, fontWeight: '800', color: Colors.text },
  etaDist: { fontSize: 11, color: Colors.muted },
  fasterRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginTop: 8,
    backgroundColor: 'rgba(0,180,216,0.1)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  fasterIcon: { fontSize: 18 },
  fasterText: { flex: 1, color: Colors.accent, fontWeight: '600', fontSize: 13 },
  fasterAction: { color: Colors.accent, fontWeight: '800', fontSize: 13 },
  stopToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  stopToggleText: { color: Colors.muted, fontSize: 13, fontWeight: '600' },
  stopToggleIcon: { color: Colors.muted, fontSize: 12 },
  stopList: {
    paddingHorizontal: 14,
    gap: 8,
  },
  stopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stopDot: { width: 10, height: 10, borderRadius: 5 },
  stopName: { flex: 1, color: Colors.text, fontSize: 13, fontWeight: '600' },
  removeStop: { color: Colors.muted, fontSize: 16, padding: 4 },
});
